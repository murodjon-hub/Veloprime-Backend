import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Review, Reviews } from '../../libs/dto/review/review';
import { ReviewInput, ReviewInquiry } from '../../libs/dto/review/review.input';
import { ReviewGroup, ReviewStatus } from '../../libs/enums/review.enum';
import { Direction, Message } from '../../libs/enums/common.enum';
import { lookupMember, shapeIntoMongoObjectId } from '../../libs/config';
import { ProductService } from '../product/product.service';
import { MemberService } from '../member/member.service';
import { T } from '../../libs/types/common';

@Injectable()
export class ReviewService {
	constructor(
		@InjectModel('Review') private readonly reviewModel: Model<Review>,
		private readonly productService: ProductService,
		private readonly memberService: MemberService,
	) {}

	public async createReview(memberId: ObjectId, input: ReviewInput): Promise<Review> {
		input.memberId = memberId;
		const reviewRefId = shapeIntoMongoObjectId(input.reviewRefId);

		try {
			const review = await this.reviewModel.create({ ...input, reviewRefId });
			await this.updateReviewStats(input.reviewGroup, reviewRefId, 1);
			return review;
		} catch (err: any) {
			console.log('createReview error:', err.message);
			throw new InternalServerErrorException(Message.CREATE_FAILED);
		}
	}

	public async getReviews(input: ReviewInquiry): Promise<Reviews> {
		const match: T = { reviewStatus: ReviewStatus.ACTIVE };
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		if (input.search?.reviewRefId) match.reviewRefId = shapeIntoMongoObjectId(input.search.reviewRefId);
		if (input.search?.memberId) match.memberId = shapeIntoMongoObjectId(input.search.memberId);
		if (input.search?.reviewGroup) match.reviewGroup = input.search.reviewGroup;

		const result = await this.reviewModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupMember,
							{ $unwind: { path: '$memberData', preserveNullAndEmptyArrays: true } },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		if (!result || !result[0]) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0];
	}

	public async deleteReview(memberId: ObjectId, reviewId: ObjectId): Promise<Review> {
		const result = await this.reviewModel
			.findOneAndUpdate(
				{ _id: reviewId, memberId, reviewStatus: ReviewStatus.ACTIVE },
				{ reviewStatus: ReviewStatus.DELETED, deletedAt: new Date() },
				{ new: true },
			)
			.exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);

		await this.updateReviewStats(result.reviewGroup, result.reviewRefId, -1);
		return result;
	}

	private async updateReviewStats(group: ReviewGroup, refId: ObjectId, modifier: 1 | -1): Promise<void> {
		if (group === ReviewGroup.PRODUCT) {
			await this.productService.productStatsEditor({ _id: refId, targetKey: 'productReviews', modifier });

			// Recalculate and persist average rating
			const agg = await this.reviewModel
				.aggregate([
					{ $match: { reviewRefId: refId, reviewStatus: ReviewStatus.ACTIVE } },
					{ $group: { _id: null, avg: { $avg: '$reviewRating' } } },
				])
				.exec();
			const avg: number = agg[0]?.avg ?? 0;
			await this.productService.setProductRating(refId, avg);
		} else if (group === ReviewGroup.MEMBER) {
			await this.memberService.memberStatsEditor({ _id: refId, targetKey: 'memberComments', modifier });
		}
	}
}
