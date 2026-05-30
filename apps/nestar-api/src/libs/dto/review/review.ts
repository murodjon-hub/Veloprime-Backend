import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { ReviewGroup, ReviewStatus } from '../../enums/review.enum';
import { Member, TotalCounter } from '../member/member';

@ObjectType()
export class Review {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => ReviewStatus)
	reviewStatus: ReviewStatus;

	@Field(() => ReviewGroup)
	reviewGroup: ReviewGroup;

	@Field(() => String)
	reviewContent: string;

	@Field(() => Float)
	reviewRating: number;

	@Field(() => String)
	reviewRefId: ObjectId;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date, { nullable: true })
	deletedAt?: Date;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	// Aggregation
	@Field(() => Member, { nullable: true })
	memberData?: Member;
}

@ObjectType()
export class Reviews {
	@Field(() => [Review])
	list: Review[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
