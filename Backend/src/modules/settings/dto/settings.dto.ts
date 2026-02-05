import { IsString, IsOptional, IsBoolean, IsIn } from 'class-validator';

export class UpdateSettingDto {
    @IsOptional()
    @IsString()
    value?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsBoolean()
    isPublic?: boolean;
}

export class CreateSettingDto {
    @IsString()
    key: string;

    @IsString()
    value: string;

    @IsOptional()
    @IsIn(['STRING', 'NUMBER', 'BOOLEAN', 'JSON'])
    type?: string;

    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsBoolean()
    isPublic?: boolean;
}

export class BulkUpdateSettingsDto {
    settings: { key: string; value: string }[];
}
