import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { EventService } from './event.service';
import { Event, Events } from '../../libs/dto/event/event';
import { EventInput, EventInquiry, EventUpdate } from '../../libs/dto/event/event.input';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { WithoutGuard } from '../auth/guards/without.guard';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { MemberType } from '../../libs/enums/member.enum';
import { shapeIntoMongoObjectId } from '../../libs/config';
import { ObjectId } from 'mongoose';

@Resolver()
export class EventResolver {
	constructor(private readonly eventService: EventService) {}

	@UseGuards(AuthGuard)
	@Mutation(() => Event)
	public async createEvent(
		@Args('input') input: EventInput,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Event> {
		return await this.eventService.createEvent(memberId, input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Event)
	public async getEvent(@Args('eventId') eventId: string): Promise<Event> {
		const id = shapeIntoMongoObjectId(eventId);
		return await this.eventService.getEvent(id);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Event)
	public async updateEvent(
		@Args('input') input: EventUpdate,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Event> {
		return await this.eventService.updateEvent(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Event)
	public async removeEvent(
		@Args('eventId') eventId: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Event> {
		const id = shapeIntoMongoObjectId(eventId);
		return await this.eventService.removeEvent(memberId, id);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Events)
	public async getEvents(@Args('input') input: EventInquiry): Promise<Events> {
		return await this.eventService.getEvents(input);
	}

	@UseGuards(AuthGuard)
	@Query(() => Events)
	public async getMyEvents(
		@Args('input') input: EventInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Events> {
		return await this.eventService.getMyEvents(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Event)
	public async joinEvent(
		@Args('eventId') eventId: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Event> {
		const id = shapeIntoMongoObjectId(eventId);
		return await this.eventService.joinEvent(memberId, id);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Event)
	public async leaveEvent(
		@Args('eventId') eventId: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Event> {
		const id = shapeIntoMongoObjectId(eventId);
		return await this.eventService.leaveEvent(memberId, id);
	}

	/** ADMIN **/
	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Query(() => Events)
	public async getAllEventsByAdmin(@Args('input') input: EventInquiry): Promise<Events> {
		console.log('Query: getAllEventsByAdmin');
		return await this.eventService.getAllEventsByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Event)
	public async updateEventByAdmin(@Args('input') input: EventUpdate): Promise<Event> {
		console.log('Mutation: updateEventByAdmin');
		return await this.eventService.updateEventByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Event)
	public async removeEventByAdmin(@Args('eventId') eventId: string): Promise<Event> {
		console.log('Mutation: removeEventByAdmin');
		const id = shapeIntoMongoObjectId(eventId);
		return await this.eventService.removeEventByAdmin(id);
	}
}
