import { Field, Float, InputType, Int } from '@nestjs/graphql';
import {
	IsEnum,
	IsInt,
	IsOptional,
	Length,
	Max,
	Min,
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

@InputType()
export class UpdateProductInput {
	@Field(() => String)
	_id: string;

	@IsOptional()
	@IsEnum(ProductType)
	@Field(() => ProductType, { nullable: true })
	productType?: ProductType;

	@IsOptional()
	@IsEnum(ProductStatus)
	@Field(() => ProductStatus, { nullable: true })
	productStatus?: ProductStatus;

	@IsOptional()
	@IsEnum(ProductCondition)
	@Field(() => ProductCondition, { nullable: true })
	productCondition?: ProductCondition;

	@IsOptional()
	@IsEnum(ProductAgeCategory)
	@Field(() => ProductAgeCategory, { nullable: true })
	productAgeCategory?: ProductAgeCategory;

	@IsOptional()
	@IsEnum(ProductColor)
	@Field(() => ProductColor, { nullable: true })
	productColor?: ProductColor;

	@IsOptional()
	@IsEnum(ProductSize)
	@Field(() => ProductSize, { nullable: true })
	productSize?: ProductSize;

	@IsOptional()
	@Length(2, 100)
	@Field(() => String, { nullable: true })
	productName?: string;

	@IsOptional()
	@Length(2, 60)
	@Field(() => String, { nullable: true })
	productBrand?: string;

	@IsOptional()
	@Length(10, 1000)
	@Field(() => String, { nullable: true })
	productDesc?: string;

	@IsOptional()
	@Min(0)
	@Field(() => Float, { nullable: true })
	productPrice?: number;

	@IsOptional()
	@Field(() => [String], { nullable: true })
	productImages?: string[];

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

	soldAt?: Date;
	deletedAt?: Date;
}
