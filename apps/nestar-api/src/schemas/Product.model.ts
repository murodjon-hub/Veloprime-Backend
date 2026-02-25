import { Schema } from 'mongoose';
import {
	ProductAgeCategory,
	ProductColor,
	ProductSize,
	ProductStatus,
	ProductType,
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
	}
);

ProductSchema.index({ productType: 1 });
ProductSchema.index({ productStatus: 1 });
ProductSchema.index({ productPrice: 1 });
ProductSchema.index({ memberId: 1 });

export default ProductSchema;