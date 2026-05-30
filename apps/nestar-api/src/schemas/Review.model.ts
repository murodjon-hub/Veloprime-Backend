import { Schema } from 'mongoose';
import { ReviewGroup, ReviewStatus } from '../libs/enums/review.enum';

const ReviewSchema = new Schema(
	{
		reviewStatus: {
			type: String,
			enum: Object.values(ReviewStatus),
			default: ReviewStatus.ACTIVE,
		},

		reviewGroup: {
			type: String,
			enum: Object.values(ReviewGroup),
			required: true,
		},

		reviewContent: {
			type: String,
			required: true,
			trim: true,
		},

		reviewRating: {
			type: Number,
			required: true,
			min: 1,
			max: 5,
		},

		reviewRefId: {
			type: Schema.Types.ObjectId,
			required: true,
		},

		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},

		deletedAt: Date,
	},
	{ timestamps: true, collection: 'reviews' },
);

ReviewSchema.index({ reviewRefId: 1, reviewStatus: 1 });
ReviewSchema.index({ memberId: 1 });
ReviewSchema.index({ reviewGroup: 1 });

export default ReviewSchema;
