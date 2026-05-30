import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { ObjectId } from 'mongoose';
import { shapeIntoMongoObjectId } from '../../libs/config';
import { NotificationService } from './notification.service';
import { Notification, Notifications } from '../../libs/dto/notification/notification';
import { NotificationsInquiry } from '../../libs/dto/notification/notification.input';

@Resolver()
export class NotificationResolver {
	constructor(private readonly notificationService: NotificationService) {}

	@UseGuards(AuthGuard)
	@Query(() => Notifications)
	public async getMyNotifications(
		@Args('input') input: NotificationsInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Notifications> {
		console.log('Query: getMyNotifications');
		return this.notificationService.getMyNotifications(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Query(() => Int)
	public async getUnreadNotificationCount(
		@AuthMember('_id') memberId: ObjectId,
	): Promise<number> {
		console.log('Query: getUnreadNotificationCount');
		return this.notificationService.getUnreadCount(memberId);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Notification)
	public async markNotificationRead(
		@Args('input') notificationId: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Notification> {
		console.log('Mutation: markNotificationRead');
		return this.notificationService.markNotificationRead(
			memberId,
			shapeIntoMongoObjectId(notificationId),
		);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Int)
	public async markAllNotificationsRead(
		@AuthMember('_id') memberId: ObjectId,
	): Promise<number> {
		console.log('Mutation: markAllNotificationsRead');
		return this.notificationService.markAllNotificationsRead(memberId);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Notification)
	public async removeNotification(
		@Args('input') notificationId: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Notification> {
		console.log('Mutation: removeNotification');
		return this.notificationService.removeNotification(
			memberId,
			shapeIntoMongoObjectId(notificationId),
		);
	}
}
