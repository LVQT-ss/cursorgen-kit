import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  IsEnum,
  MinLength,
  MaxLength,
  Min,
  IsObject,
} from "class-validator";
import { ProductType, ProductStatus } from "@prisma/client";

export class CreateProductDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  nameVi: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  nameEn: string;

  @IsOptional()
  @IsString()
  descriptionVi?: string;

  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  originalPrice?: number;

  @IsString()
  @IsOptional()
  currency?: string = "VND";

  @IsString()
  categoryId: string;

  @IsEnum(ProductType)
  @IsOptional()
  type?: ProductType = ProductType.GAME_ACCOUNT;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsObject()
  gameInfo?: any;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stockCount?: number = 0;

  @IsOptional()
  @IsString()
  metaTitleVi?: string;

  @IsOptional()
  @IsString()
  metaTitleEn?: string;

  @IsOptional()
  @IsString()
  metaDescVi?: string;

  @IsOptional()
  @IsString()
  metaDescEn?: string;

  @IsOptional()
  @IsString()
  planType?: string;

  @IsOptional()
  @IsString()
  planNameVi?: string;

  @IsOptional()
  @IsString()
  planNameEn?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  planPrice?: number;

  @IsOptional()
  @IsString()
  parentProductId?: string;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;
}
