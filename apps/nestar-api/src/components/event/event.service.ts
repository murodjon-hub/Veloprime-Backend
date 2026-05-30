import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Event, Events } from '../../libs/dto/event/event';
import { EventInput, EventInquiry, EventUpdate } from '../../libs/dto/event/event.input';
import { lookupMember, shapeIntoMongoObjectId } from '../../libs/config';
import { Message } from '../../libs/enums/common.enum';

@Injectable()
export class EventService {
	constructor(@InjectModel('Event') private readonly eventModel: Model<Event>) {}

	public async createEvent(memberId: ObjectId, input: EventInput): Promise<Event> {
		input.memberId = memberId;
		try {
			return await this.eventModel.create(input);
		} catch (err: any) {
			throw new InternalServerErrorException(Message.CREATE_FAILED);
		}
	}

	public async getEvent(eventId: ObjectId): Promise<Event> {
		const result = await this.eventModel
			.aggregate([
				{ $match: { _id: eventId } },
				lookupMember,
				{ $unwind: { path: '$memberData', preserveNullAndEmptyArrays: true } },
			])
			.exec();

		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0];
	}

	public async updateEvent(memberId: ObjectId, input: EventUpdate): Promise<Event> {
		const { _id, ...data } = input;
		const eventId = shapeIntoMongoObjectId(_id);

		const event = await this.eventModel.findById(eventId).exec();
		if (!event) throw new BadRequestException(Message.NO_DATA_FOUND);
		if (event.memberId.toString() !== memberId.toString()) {
			throw new BadRequestException(Message.ONLY_SPECIFIC_USER_CAN_ACCESS_IT);
		}

		return await this.eventModel.findByIdAndUpdate(eventId, data, { new: true }).exec();
	}

	public async removeEvent(memberId: ObjectId, eventId: ObjectId): Promise<Event> {
		const event = await this.eventModel.findById(eventId).exec();
		if (!event) throw new BadRequestException(Message.NO_DATA_FOUND);
		if (event.memberId.toString() !== memberId.toString()) {
			throw new BadRequestException(Message.ONLY_SPECIFIC_USER_CAN_ACCESS_IT);
		}

		return await this.eventModel.findByIdAndDelete(eventId).exec();
	}

	public async getEvents(input: EventInquiry): Promise<Events> {
		const { page, limit, eventStatus, search } = input;
		const match: any = {};

		if (eventStatus) match.eventStatus = eventStatus;

		if (search) {
			if (search.memberId) match.memberId = shapeIntoMongoObjectId(search.memberId);
			if (search.text) {
				match.$or = [
					{ eventTitle: { $regex: new RegExp(search.text, 'i') } },
					{ eventDesc: { $regex: new RegExp(search.text, 'i') } },
					{ fromLocation: { $regex: new RegExp(search.text, 'i') } },
					{ toLocation: { $regex: new RegExp(search.text, 'i') } },
				];
			}
			if (search.eventDateStart || search.eventDateEnd) {
				match.eventDate = {};
				if (search.eventDateStart) match.eventDate.$gte = new Date(search.eventDateStart);
				if (search.eventDateEnd) match.eventDate.$lte = new Date(search.eventDateEnd);
			}
		}

		const result = await this.eventModel
			.aggregate([
				{ $match: match },
				{ $sort: { eventDate: 1 } },
				{
					$facet: {
						list: [
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							lookupMember,
							{ $unwind: { path: '$memberData', preserveNullAndEmptyArrays: true } },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0] as Events;
	}

	public async getMyEvents(memberId: ObjectId, input: EventInquiry): Promise<Events> {
		const { page, limit, eventStatus } = input;
		const match: any = { memberId };
		if (eventStatus) match.eventStatus = eventStatus;

		const result = await this.eventModel
			.aggregate([
				{ $match: match },
				{ $sort: { createdAt: -1 } },
				{
					$facet: {
						list: [
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							lookupMember,
							{ $unwind: { path: '$memberData', preserveNullAndEmptyArrays: true } },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0] as Events;
	}

	public async joinEvent(memberId: ObjectId, eventId: ObjectId): Promise<Event> {
		const event = await this.eventModel.findById(eventId).exec();
		if (!event) throw new BadRequestException(Message.NO_DATA_FOUND);

		if (event.currentParticipants >= event.maxParticipants) {
			throw new BadRequestException(Message.EVENT_IS_FULL);
		}

		const alreadyJoined = (event.eventParticipants ?? []).some(
			(pid: any) => pid.toString() === memberId.toString(),
		);
		if (alreadyJoined) throw new BadRequestException(Message.ALREADY_JOINED_EVENT);

		return await this.eventModel
			.findByIdAndUpdate(
				eventId,
				{
					$addToSet: { eventParticipants: memberId },
					$inc: { currentParticipants: 1 },
				},
				{ new: true },
			)
			.exec();
	}

	public async leaveEvent(memberId: ObjectId, eventId: ObjectId): Promise<Event> {
		const event = await this.eventModel.findById(eventId).exec();
		if (!event) throw new BadRequestException(Message.NO_DATA_FOUND);

		const isParticipant = (event.eventParticipants ?? []).some(
			(pid: any) => pid.toString() === memberId.toString(),
		);
		if (!isParticipant) throw new BadRequestException(Message.NOT_JOINED_EVENT);

		return await this.eventModel
			.findByIdAndUpdate(
				eventId,
				{
					$pull: { eventParticipants: memberId },
					$inc: { currentParticipants: -1 },
				},
				{ new: true },
			)
			.exec();
	}

	/** ADMIN **/
	public async getAllEventsByAdmin(input: EventInquiry): Promise<Events> {
		const { page, limit, eventStatus, search } = input;
		const match: any = {};
		if (eventStatus) match.eventStatus = eventStatus;
		if (search?.memberId) match.memberId = shapeIntoMongoObjectId(search.memberId);
		if (search?.text) {
			match.$or = [
				{ eventTitle: { $regex: new RegExp(search.text, 'i') } },
				{ eventDesc: { $regex: new RegExp(search.text, 'i') } },
			];
		}

		const result = await this.eventModel
			.aggregate([
				{ $match: match },
				{ $sort: { createdAt: -1 } },
				{
					$facet: {
						list: [
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							lookupMember,
							{ $unwind: { path: '$memberData', preserveNullAndEmptyArrays: true } },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0] as Events;
	}

	public async updateEventByAdmin(input: EventUpdate): Promise<Event> {
		const { _id, ...data } = input;
		const result = await this.eventModel
			.findByIdAndUpdate(shapeIntoMongoObjectId(_id), data, { new: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);
		return result;
	}

	public async removeEventByAdmin(eventId: ObjectId): Promise<Event> {
		const result = await this.eventModel.findByIdAndDelete(eventId).exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);
		return result;
	}
}
