import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ObjectId } from 'mongoose';
import { ReviewService } from './review.service';
import { Review, Reviews } from '../../libs/dto/review/review';
import { ReviewInput, ReviewInquiry } from '../../libs/dto/review/review.input';
import { AuthGuard } from '../auth/guards/auth.guard';
import { WithoutGuard } from '../auth/guards/without.guard';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class ReviewResolver {
	constructor(private readonly reviewService: ReviewService) {}

	@UseGuards(AuthGuard)
	@Mutation(() => Review)
	public async createReview(
		@Args('input') input: ReviewInput,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Review> {
		console.log('Mutation: createReview');
		return await this.reviewService.createReview(memberId, input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Reviews)
	public async getReviews(
		@Args('input') input: ReviewInquiry,
	): Promise<Reviews> {
		console.log('Query: getReviews');
		return await this.reviewService.getReviews(input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Review)
	public async deleteReview(
		@Args('reviewId') reviewId: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Review> {
		console.log('Mutation: deleteReview');
		return await this.reviewService.deleteReview(memberId, shapeIntoMongoObjectId(reviewId));
	}
}
