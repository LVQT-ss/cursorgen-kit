import { IsString, IsOptional, IsBoolean, IsArray, IsEnum, IsUUID } from 'class-validator';

export class CreateBlogPostDto {
    @IsString()
    titleVi: string;

    @IsString()
    titleEn: string;

    @IsString()
    slugVi: string;

    @IsString()
    slugEn: string;

    @IsString()
    contentVi: string;

    @IsString()
    contentEn: string;

    @IsOptional()
    @IsString()
    excerptVi?: string;

    @IsOptional()
    @IsString()
    excerptEn?: string;

    @IsOptional()
    @IsString()
    thumbnail?: string;

    @IsString()
    categoryId: string;

    @IsOptional()
    @IsEnum(['DRAFT', 'PUBLISHED', 'ARCHIVED'])
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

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
    @IsArray()
    @IsString({ each: true })
    tags?: string[];
}
