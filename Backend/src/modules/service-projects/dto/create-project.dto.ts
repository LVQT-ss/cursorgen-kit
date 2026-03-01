import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateProjectDto {
    @IsString()
    @IsNotEmpty()
    serviceType: string; // CODE_FIX, WEB_DEV, MOBILE_APP

    @IsObject()
    @IsNotEmpty()
    requirements: Record<string, any>;

    @IsString()
    @IsOptional()
    tierLabel?: string;
}
