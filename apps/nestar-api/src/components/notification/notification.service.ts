import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Notification, Notifications } from '../../libs/dto/notification/notification';
import { NotificationInput, NotificationsInquiry } from '../../libs/dto/notification/notification.input';
import { NotificationStatus, NotificationType } from '../../libs/enums/notification.enum';
import { SocketGateway } from '../../socket/socket.gateway';
import { Message } from '../../libs/enums/common.enum';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Injectable()
export class NotificationService {
	constructor(
		@InjectModel('Notification') private readonly notificationModel: Model<Notification>,
		private readonly socketGateway: SocketGateway,
	) {}

	/** Called internally by other services — NOT exposed via GraphQL directly **/
	public async createNotification(input: NotificationInput): Promise<Notification> {
		try {
			// Admin-triggered types always reach the seller even when authorId === receiverId
			const isAdminType = [
				NotificationType.PRODUCT_APPROVED,
				NotificationType.PRODUCT_REJECTED,
				NotificationType.SYSTEM,
			].includes(input.notificationType as NotificationType);

			if (!isAdminType && input.authorId.toString() === input.receiverId.toString()) return null;

			const notification = await this.notificationModel.create(input);

			// Push live event to the receiver over WebSocket
			this.socketGateway.sendToUser(input.receiverId.toString(), 'notification', {
				_id:               notification._id,
				notificationType:  notification.notificationType,
				notificationGroup: notification.notificationGroup,
				notificationTitle: notification.notificationTitle,
				notificationDesc:  notification.notificationDesc,
				authorId:          notification.authorId,
				createdAt:         notification.createdAt,
			});

			return notification;
		} catch (err: any) {
			console.log('createNotification error:', err.message);
			// Notifications are non-critical — swallow errors so the main action isn't blocked
			return null;
		}
	}

	/** GraphQL: paginated list of the caller's notifications with author info **/
	public async getMyNotifications(
		memberId: ObjectId,
		input: NotificationsInquiry,
	): Promise<Notifications> {
		const { page, limit } = input;
		const match = { receiverId: shapeIntoMongoObjectId(memberId) };

		const result = await this.notificationModel
			.aggregate([
				{ $match: match },
				{ $sort: { createdAt: -1 } },
				{
					$facet: {
						list: [
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							{
								$lookup: {
									from: 'members',
									localField: 'authorId',
									foreignField: '_id',
									as: 'authorData',
								},
							},
							{ $unwind: { path: '$authorData', preserveNullAndEmptyArrays: true } },
						],
						totalCounter: [{ $count: 'total' }],
						unreadCounter: [
							{ $match: { notificationStatus: NotificationStatus.WAIT } },
							{ $count: 'unread' },
						],
					},
				},
			])
			.exec();

		if (!result?.length) return { list: [], totalCount: 0, unreadCount: 0 };

		const { list, totalCounter, unreadCounter } = result[0];
		return {
			list,
			totalCount:  totalCounter?.[0]?.total  ?? 0,
			unreadCount: unreadCounter?.[0]?.unread ?? 0,
		};
	}

	/** GraphQL: count of unread notifications **/
	public async getUnreadCount(memberId: ObjectId): Promise<number> {
		return this.notificationModel.countDocuments({
			receiverId:           shapeIntoMongoObjectId(memberId),
			notificationStatus:   NotificationStatus.WAIT,
		});
	}

	/** GraphQL: mark one notification as read **/
	public async markNotificationRead(memberId: ObjectId, notificationId: ObjectId): Promise<Notification> {
		const result = await this.notificationModel
			.findOneAndUpdate(
				{ _id: notificationId, receiverId: shapeIntoMongoObjectId(memberId) },
				{ notificationStatus: NotificationStatus.READ },
				{ new: true },
			)
			.exec();

		if (!result) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result;
	}

	/** GraphQL: mark ALL caller's notifications as read — returns updated unread count (0) **/
	public async markAllNotificationsRead(memberId: ObjectId): Promise<number> {
		await this.notificationModel
			.updateMany(
				{
					receiverId:         shapeIntoMongoObjectId(memberId),
					notificationStatus: NotificationStatus.WAIT,
				},
				{ notificationStatus: NotificationStatus.READ },
			)
			.exec();
		return 0;
	}

	/** GraphQL: delete a notification that belongs to the caller **/
	public async removeNotification(memberId: ObjectId, notificationId: ObjectId): Promise<Notification> {
		const result = await this.notificationModel
			.findOneAndDelete({
				_id:        notificationId,
				receiverId: shapeIntoMongoObjectId(memberId),
			})
			.exec();

		if (!result) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result;
	}
}
