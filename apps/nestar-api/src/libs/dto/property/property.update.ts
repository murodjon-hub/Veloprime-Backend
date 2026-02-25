import { Field, Float, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional, Length, Min } from 'class-validator';
import { ProductAgeCategory, ProductColor, ProductSize, ProductStatus } from '../../enums/product.enum';


@InputType()
export class UpdateProductInput {
  @Field(() => String)
  _id: string;

  @IsOptional()
  @IsEnum(ProductAgeCategory)
  @Field(() => ProductAgeCategory, { nullable: true })
  productAgeCategory?: ProductAgeCategory;

  @IsOptional()
  @IsEnum(ProductStatus)
  @Field(() => ProductStatus, { nullable: true })
  productStatus?: ProductStatus;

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
  @Length(10, 1000)
  @Field(() => String, { nullable: true })
  productDesc?: string;

  @IsOptional()
  @Min(0)
  @Field(() => Float, { nullable: true })
  
  productPrice?: number;

  soldAt?: Date; deletedAt?: Date;
}
