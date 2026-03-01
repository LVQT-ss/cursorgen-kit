import { IsString, IsOptional, IsNumber, IsInt, Min, Max, IsArray, IsNotEmpty } from 'class-validator';

export class SendQuoteDto {
    @IsNumber()
    quotedPrice: number;

    @IsInt()
    @IsOptional()
    estimatedDays?: number;

    @IsString()
    @IsOptional()
    adminNote?: string;
}

export class UpdateProgressDto {
    @IsInt()
    @Min(0)
    @Max(100)
    progressPercent: number;

    @IsString()
    @IsOptional()
    progressNote?: string;
}

export class UpdateDeliveryDto {
    @IsString()
    @IsOptional()
    deliveryUrl?: string;

    @IsArray()
    @IsOptional()
    deliveryFiles?: { name: string; url: string; size: number; uploadedAt: string }[];

    @IsString()
    @IsOptional()
    deliveryNote?: string;
}

export class UpdateStatusDto {
    @IsString()
    @IsNotEmpty()
    status: string;

    @IsString()
    @IsOptional()
    adminNote?: string;
}

export class CancelProjectDto {
    @IsString()
    @IsNotEmpty()
    cancelReason: string;

    @IsNumber()
    @IsOptional()
    refundAmount?: number;
}

export class CustomerRevisionDto {
    @IsString()
    @IsNotEmpty()
    revisionNote: string;
}
