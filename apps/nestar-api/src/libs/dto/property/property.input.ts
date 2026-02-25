import { Field, InputType, Int, Float } from '@nestjs/graphql';
import { IsIn, IsNotEmpty, IsOptional, Length, Min, ValidateNested, IsEnum } from 'class-validator';
import { ProductAgeCategory, ProductColor, ProductSize, ProductStatus, ProductType } from '../../enums/product.enum';
import { Direction } from '../../enums/common.enum';
import { Type } from 'class-transformer';
import { availableProductSorts } from '../../config';
import { ObjectId } from 'mongoose';


@InputType()
export class ProductInput {
	@IsEnum(ProductType)
	@Field(() => ProductType)
	productType: ProductType;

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

	@IsNotEmpty()
	@Length(10, 1000)
	@Field(() => String)
	productDesc: string;

	@Field(() => Int)
	productPrice: number;

	memberId?: ObjectId;
}

@InputType()
export class PriceRange {
	@Field(() => Float)
	start: number;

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
	@Field(() => [ProductAgeCategory], { nullable: true })
	productAgeCategoryList?: ProductAgeCategory[];

	@IsOptional()
	@Field(() => [ProductColor], { nullable: true })
	productColorList?: ProductColor[];

	@IsOptional()
	@Field(() => [ProductSize], { nullable: true })
	productSizeList?: ProductSize[];

	@IsOptional()
	@ValidateNested()
	@Type(() => PriceRange)
	@Field(() => PriceRange, { nullable: true })
	priceRange?: PriceRange;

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
