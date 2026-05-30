import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsIn, IsNotEmpty, IsOptional, Length, Max, Min, ValidateNested } from 'class-validator';
import { ReviewGroup, ReviewStatus } from '../../enums/review.enum';
import { Direction } from '../../enums/common.enum';
import { Type } from 'class-transformer';
import { ObjectId } from 'mongoose';

@InputType()
export class ReviewInput {
	@IsEnum(ReviewGroup)
	@Field(() => ReviewGroup)
	reviewGroup: ReviewGroup;

	@IsNotEmpty()
	@Length(5, 500)
	@Field(() => String)
	reviewContent: string;

	@Min(1)
	@Max(5)
	@Field(() => Float)
	reviewRating: number;

	@IsNotEmpty()
	@Field(() => String)
	reviewRefId: string;

	memberId?: ObjectId;
}

@InputType()
class ReviewSearch {
	@IsOptional()
	@Field(() => String, { nullable: true })
	reviewRefId?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberId?: string;

	@IsOptional()
	@Field(() => ReviewGroup, { nullable: true })
	reviewGroup?: ReviewGroup;
}

@InputType()
export class ReviewInquiry {
	@Min(1)
	@Field(() => Int)
	page: number;

	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(['createdAt', 'reviewRating'])
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@ValidateNested()
	@Type(() => ReviewSearch)
	@Field(() => ReviewSearch)
	search: ReviewSearch;
}
