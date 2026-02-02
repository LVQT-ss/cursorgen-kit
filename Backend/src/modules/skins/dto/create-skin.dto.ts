import { IsNotEmpty, IsString, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateSkinDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsString()
    marketHashName: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price: number;

    @IsOptional()
    @IsNumber()
    originalPrice?: number;

    @IsNotEmpty()
    @IsString()
    weapon: string;

    @IsNotEmpty()
    @IsString()
    skinType: string;

    @IsNotEmpty()
    @IsString()
    exterior: string;

    @IsOptional()
    @IsBoolean()
    statTrak?: boolean;

    @IsOptional()
    @IsNumber()
    float?: number;

    @IsOptional()
    @IsString()
    image?: string;

    @IsOptional()
    @IsString()
    inspectLink?: string;

    @IsOptional()
    @IsString()
    categoryId?: string; // Link to Category
}
