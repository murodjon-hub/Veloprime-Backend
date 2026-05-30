import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EventStatus } from '../../enums/event.enum';

@InputType()
export class EventInput {
	@IsNotEmpty()
	@Field(() => String)
	eventTitle: string;

	@IsNotEmpty()
	@Field(() => String)
	eventDesc: string;

	@IsNotEmpty()
	@Field(() => String)
	eventImage: string;

	@IsNotEmpty()
	@Field(() => String)
	fromLocation: string;

	@IsNotEmpty()
	@Field(() => String)
	toLocation: string;

	@IsNotEmpty()
	@IsNumber()
	@Field(() => Float)
	distance: number;

	@IsNotEmpty()
	@Field(() => Date)
	eventDate: Date;

	@IsOptional()
	@Field(() => Int, { nullable: true })
	maxParticipants?: number;

	@IsOptional()
	@IsEnum(EventStatus)
	@Field(() => EventStatus, { nullable: true })
	eventStatus?: EventStatus;

	memberId?: any;
}

@InputType()
export class EventUpdate {
	@IsNotEmpty()
	@IsString()
	@Field(() => String)
	_id: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	eventTitle?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	eventDesc?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	eventImage?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	fromLocation?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	toLocation?: string;

	@IsOptional()
	@IsNumber()
	@Field(() => Float, { nullable: true })
	distance?: number;

	@IsOptional()
	@Field(() => Date, { nullable: true })
	eventDate?: Date;

	@IsOptional()
	@Field(() => Int, { nullable: true })
	maxParticipants?: number;

	@IsOptional()
	@IsEnum(EventStatus)
	@Field(() => EventStatus, { nullable: true })
	eventStatus?: EventStatus;
}

@InputType()
export class EventSearch {
	@IsOptional()
	@IsString()
	@Field(() => String, { nullable: true })
	memberId?: string;

	@IsOptional()
	@IsString()
	@Field(() => String, { nullable: true })
	text?: string;

	@IsOptional()
	@Field(() => Date, { nullable: true })
	eventDateStart?: Date;

	@IsOptional()
	@Field(() => Date, { nullable: true })
	eventDateEnd?: Date;
}

@InputType()
export class EventInquiry {
	@Min(1)
	@Field(() => Int)
	page: number;

	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@Field(() => EventStatus, { nullable: true })
	eventStatus?: EventStatus;

	@IsOptional()
	@Type(() => EventSearch)
	@Field(() => EventSearch, { nullable: true })
	search?: EventSearch;
}
