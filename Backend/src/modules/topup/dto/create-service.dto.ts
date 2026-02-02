
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export type ServiceInputType = 'UID_ONLY' | 'CREDENTIALS' | 'LINK_ONLY';

export class CreateServiceDto {
    @IsString()
    @IsNotEmpty()
    nameVi: string;

    @IsString()
    @IsNotEmpty()
    nameEn: string;

    @IsString()
    @IsNotEmpty()
    slugVi: string;

    @IsString()
    @IsNotEmpty()
    slugEn: string;

    @IsString()
    @IsOptional()
    inputType?: ServiceInputType;

    @IsString()
    @IsNotEmpty()
    gameCode: string; // e.g., 'LOL', 'FB'

    @IsString()
    @IsOptional()
    image?: string;

    @IsString()
    @IsOptional()
    categoryId?: string; // Link to Category

    @IsNumber()
    @IsOptional()
    sortOrder?: number;

    @IsArray()
    @IsOptional()
    pricingOptions?: any[]; // Should be validated better but keeping flexible for now
}

