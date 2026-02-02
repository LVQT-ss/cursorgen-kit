import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class CreateDomainTypeDto {
    @IsString()
    code: string;

    @IsString()
    slugVi: string;

    @IsString()
    slugEn: string;

    @IsString()
    nameVi: string;

    @IsString()
    nameEn: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    icon?: string;

    @IsOptional()
    @IsNumber()
    sortOrder?: number;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
