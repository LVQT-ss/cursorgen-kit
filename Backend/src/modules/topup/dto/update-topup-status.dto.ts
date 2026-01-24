import { IsEnum, IsOptional, IsString, IsNotEmpty } from 'class-validator';
import { TopupStatus } from '@prisma/client';

export class UpdateTopupStatusDto {
    @IsNotEmpty()
    @IsEnum(TopupStatus)
    status: TopupStatus;

    @IsOptional()
    @IsString()
    adminNote?: string;
}
