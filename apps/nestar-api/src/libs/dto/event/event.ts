import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { EventStatus } from '../../enums/event.enum';
import { Member, TotalCounter } from '../member/member';

@ObjectType()
export class Event {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	eventTitle: string;

	@Field(() => String)
	eventDesc: string;

	@Field(() => EventStatus)
	eventStatus: EventStatus;

	@Field(() => String)
	eventImage: string;

	@Field(() => String)
	fromLocation: string;

	@Field(() => String)
	toLocation: string;

	@Field(() => Float)
	distance: number;

	@Field(() => Date)
	eventDate: Date;

	@Field(() => Int)
	maxParticipants: number;

	@Field(() => Int)
	currentParticipants: number;

	@Field(() => [String], { nullable: true })
	eventParticipants: ObjectId[];

	@Field(() => Float)
	rating: number;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	@Field(() => Member, { nullable: true })
	memberData?: Member;
}

@ObjectType()
export class Events {
	@Field(() => [Event])
	list: Event[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
