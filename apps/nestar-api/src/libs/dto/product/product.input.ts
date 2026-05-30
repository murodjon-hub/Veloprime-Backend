import { Field, InputType, Int, Float } from '@nestjs/graphql';
import {
	IsEnum,
	IsIn,
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	Length,
	Max,
	Min,
	ValidateNested,
} from 'class-validator';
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
import { Direction } from '../../enums/common.enum';
import { Type } from 'class-transformer';
import { availableProductSorts } from '../../config';
import { ObjectId } from 'mongoose';

@InputType()
export class ProductInput {
	@IsEnum(ProductType)
	@Field(() => ProductType)
	productType: ProductType;

	@IsOptional()
	@IsEnum(ProductCondition)
	@Field(() => ProductCondition, { nullable: true })
	productCondition?: ProductCondition;

	@IsEnum(ProductAgeCategory)
	@Field(() => ProductAgeCategory)
	productAgeCategory: ProductAgeCategory;

	@IsEnum(ProductColor)
	@Field(() => ProductColor)
	productColor: ProductColor;

	@IsEnum(ProductSize)
	@Field(() => ProductSize)
	productSize: ProductSize;

	@IsNotEmpty()
	@Length(2, 100)
	@Field(() => String)
	productName: string;

	@IsOptional()
	@Length(2, 60)
	@Field(() => String, { nullable: true })
	productBrand?: string;

	@IsOptional()
	@Length(5, 1000)
	@Field(() => String, { nullable: true })
	productDesc?: string;

	@IsNotEmpty()
	@Min(0)
	@Field(() => Int)
	productPrice: number;

	@IsOptional()
	@Field(() => ProductStatus, { nullable: true, defaultValue: ProductStatus.ACTIVE })
	productStatus?: ProductStatus;

	@IsOptional()
	@Field(() => [String], { nullable: true })
	productImages?: string[];

	// Bicycle specs
	@IsOptional()
	@IsEnum(BrakeType)
	@Field(() => BrakeType, { nullable: true })
	productBrakeType?: BrakeType;

	@IsOptional()
	@IsEnum(SuspensionType)
	@Field(() => SuspensionType, { nullable: true })
	productSuspension?: SuspensionType;

	@IsOptional()
	@IsInt()
	@Min(1)
	@Max(33)
	@Field(() => Int, { nullable: true })
	productGearCount?: number;

	@IsOptional()
	@Field(() => Float, { nullable: true })
	productWheelSize?: number;

	@IsOptional()
	@Field(() => Float, { nullable: true })
	productFrameSize?: number;

	@IsOptional()
	@Field(() => Float, { nullable: true })
	productWeight?: number;

	@IsOptional()
	@Min(0)
	@Field(() => Int, { nullable: true })
	productMileage?: number;

	@IsOptional()
	@Min(1900)
	@Field(() => Int, { nullable: true })
	productYear?: number;

	memberId?: ObjectId;
}

@InputType()
export class PriceRange {
	@IsNumber()
	@Min(0)
	@Field(() => Float)
	start: number;

	@IsNumber()
	@Min(0)
	@Field(() => Float)
	end: number;
}

@InputType()
class ProductSearch {
	@IsOptional()
	@Field(() => String, { nullable: true })
	memberId?: string;

	@IsOptional()
	@Field(() => [ProductType], { nullable: true })
	productTypeList?: ProductType[];

	@IsOptional()
	@Field(() => [ProductCondition], { nullable: true })
	productConditionList?: ProductCondition[];

	@IsOptional()
	@Field(() => [ProductAgeCategory], { nullable: true })
	productAgeCategoryList?: ProductAgeCategory[];

	@IsOptional()
	@Field(() => [ProductColor], { nullable: true })
	productColorList?: ProductColor[];

	@IsOptional()
	@Field(() => [ProductSize], { nullable: true })
	productSizeList?: ProductSize[];

	@IsOptional()
	@Field(() => [BrakeType], { nullable: true })
	brakeTypeList?: BrakeType[];

	@IsOptional()
	@Field(() => [SuspensionType], { nullable: true })
	suspensionList?: SuspensionType[];

	@IsOptional()
	@ValidateNested()
	@Type(() => PriceRange)
	@Field(() => PriceRange, { nullable: true })
	priceRange?: PriceRange;

	@IsOptional()
	@Field(() => String, { nullable: true })
	productBrand?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	text?: string;
}

@InputType()
export class ProductInquiry {
	@Min(1)
	@Field(() => Int)
	page: number;

	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availableProductSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@ValidateNested()
	@Type(() => ProductSearch)
	@Field(() => ProductSearch)
	search: ProductSearch;
}

@InputType()
class AllProductSearch {
	@IsOptional()
	@Field(() => ProductStatus, { nullable: true })
	productStatus?: ProductStatus;

	@IsOptional()
	@Field(() => ProductType, { nullable: true })
	productType?: ProductType;
}

@InputType()
export class AllProductInquiry {
	@Min(1)
	@Field(() => Int)
	page: number;

	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availableProductSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@ValidateNested()
	@Type(() => AllProductSearch)
	@Field(() => AllProductSearch)
	search: AllProductSearch;
}

@InputType()
export class OrdinaryInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;
}
