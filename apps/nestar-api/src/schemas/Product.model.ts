import { Schema } from 'mongoose';
import {
	BrakeType,
	ProductAgeCategory,
	ProductColor,
	ProductCondition,
	ProductSize,
	ProductStatus,
	ProductType,
	SuspensionType,
} from '../libs/enums/product.enum';

const ProductSchema = new Schema(
	{
		productType: {
			type: String,
			enum: Object.values(ProductType),
			required: true,
		},

		productStatus: {
			type: String,
			enum: Object.values(ProductStatus),
			default: ProductStatus.ACTIVE,
		},

		productCondition: {
			type: String,
			enum: Object.values(ProductCondition),
			default: ProductCondition.GOOD,
		},

		productAgeCategory: {
			type: String,
			enum: Object.values(ProductAgeCategory),
			required: true,
		},

		productColor: {
			type: String,
			enum: Object.values(ProductColor),
			required: true,
		},

		productSize: {
			type: String,
			enum: Object.values(ProductSize),
			required: true,
		},

		productName: {
			type: String,
			required: true,
			trim: true,
		},

		productSlug: {
			type: String,
			index: { unique: true, sparse: true },
		},

		productBrand: {
			type: String,
			trim: true,
		},

		productPrice: {
			type: Number,
			required: true,
			min: 0,
		},

		productViews: {
			type: Number,
			default: 0,
		},

		productLikes: {
			type: Number,
			default: 0,
		},

		productComments: {
			type: Number,
			default: 0,
		},

		productReviews: {
			type: Number,
			default: 0,
		},

		productRating: {
			type: Number,
			default: 0,
			min: 0,
			max: 5,
		},

		productRank: {
			type: Number,
			default: 0,
		},

		productImages: {
			type: [String],
			default: [],
		},

		productDesc: {
			type: String,
		},

		// Bicycle-specific specs
		productBrakeType: {
			type: String,
			enum: Object.values(BrakeType),
		},

		productSuspension: {
			type: String,
			enum: Object.values(SuspensionType),
			default: SuspensionType.NONE,
		},

		productGearCount: {
			type: Number,
			min: 1,
			max: 33,
		},

		productWheelSize: {
			type: Number, // inches: 12, 16, 20, 24, 26, 27.5, 29, 700c
		},

		productFrameSize: {
			type: Number, // cm
		},

		productWeight: {
			type: Number, // kg
		},

		productMileage: {
			type: Number, // km
			default: 0,
		},

		productYear: {
			type: Number, // manufacture year
		},

		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},

		soldAt: Date,
		deletedAt: Date,
	},
	{
		timestamps: true,
		collection: 'products',
	},
);

ProductSchema.index({ productType: 1 });
ProductSchema.index({ productStatus: 1 });
ProductSchema.index({ productPrice: 1 });
ProductSchema.index({ memberId: 1 });
ProductSchema.index({ productBrand: 1 });
ProductSchema.index({ productRating: -1 });
ProductSchema.index({ productName: 'text', productBrand: 'text', productDesc: 'text' });

export default ProductSchema;
