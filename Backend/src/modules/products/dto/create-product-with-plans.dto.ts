import {
  IsString,
  IsArray,
  IsObject,
  ValidateNested,
  IsOptional,
} from "class-validator";
import { Type } from "class-transformer";

class PlanDto {
  @IsString()
  type: string;

  @IsString()
  nameVi: string;

  @IsString()
  nameEn: string;

  @IsString()
  price: number;
}

export class CreateProductWithPlansDto {
  @IsString()
  sku: string;

  @IsString()
  slugVi: string;

  @IsString()
  slugEn: string;

  @IsString()
  nameVi: string;

  @IsString()
  nameEn: string;

  @IsString()
  categoryId: string;

  @IsString()
  type: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlanDto)
  plans?: PlanDto[];
}
