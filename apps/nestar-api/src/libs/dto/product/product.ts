import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import {
	BrakeType,
	ProductAgeCategory,
	ProductColor,
	ProductCondition,
	ProductSize,
	ProductStatus,
	ProductType,
	SuspensionType,
} from '../../enums/product.enum';
import { Member, TotalCounter } from '../member/member';
import { MeLiked } from '../like/like';

@ObjectType()
export class Product {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => ProductType)
	productType: ProductType;

	@Field(() => ProductStatus)
	productStatus: ProductStatus;

	@Field(() => ProductCondition, { nullable: true })
	productCondition?: ProductCondition;

	@Field(() => ProductAgeCategory)
	productAgeCategory: ProductAgeCategory;

	@Field(() => ProductColor)
	productColor: ProductColor;

	@Field(() => ProductSize)
	productSize: ProductSize;

	@Field(() => String)
	productName: string;

	@Field(() => String, { nullable: true })
	productSlug?: string;

	@Field(() => String, { nullable: true })
	productBrand?: string;

	@Field(() => Int)
	productPrice: number;

	@Field(() => Int)
	productViews: number;

	@Field(() => Int)
	productLikes: number;

	@Field(() => Int)
	productComments: number;

	@Field(() => Int, { defaultValue: 0 })
	productReviews: number;

	@Field(() => Float, { defaultValue: 0 })
	productRating: number;

	@Field(() => Int)
	productRank: number;

	@Field(() => [String])
	productImages: string[];

	@Field(() => String, { nullable: true })
	productDesc?: string;

	// Bicycle specs
	@Field(() => BrakeType, { nullable: true })
	productBrakeType?: BrakeType;

	@Field(() => SuspensionType, { nullable: true })
	productSuspension?: SuspensionType;

	@Field(() => Int, { nullable: true })
	productGearCount?: number;

	@Field(() => Float, { nullable: true })
	productWheelSize?: number;

	@Field(() => Float, { nullable: true })
	productFrameSize?: number;

	@Field(() => Float, { nullable: true })
	productWeight?: number;

	@Field(() => Int, { nullable: true })
	productMileage?: number;

	@Field(() => Int, { nullable: true })
	productYear?: number;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date, { nullable: true })
	soldAt?: Date;

	@Field(() => Date, { nullable: true })
	deletedAt?: Date;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	// Aggregation fields
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];

	@Field(() => Member, { nullable: true })
	memberData?: Member;
}

@ObjectType()
export class Products {
	@Field(() => [Product])
	list: Product[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
