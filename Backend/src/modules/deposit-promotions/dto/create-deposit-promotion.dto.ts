import { IsString, IsOptional, IsNumber, IsDateString, IsBoolean, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDepositPromotionDto {
    @ApiProperty({ example: 'Khuyến mãi nạp tiền tháng 2' })
    @IsString()
    nameVi: string;

    @ApiProperty({ example: 'February Deposit Promotion' })
    @IsString()
    nameEn: string;

    @ApiPropertyOptional({ example: 'Nạp tiền nhận thưởng 20%' })
    @IsOptional()
    @IsString()
    descriptionVi?: string;

    @ApiPropertyOptional({ example: 'Deposit and get 20% bonus' })
    @IsOptional()
    @IsString()
    descriptionEn?: string;

    @ApiProperty({ example: 20, description: 'Discount percentage (0-100)' })
    @IsNumber()
    @Min(0)
    @Max(100)
    discountPercent: number;

    @ApiPropertyOptional({ example: 100000, description: 'Minimum deposit amount in VND' })
    @IsOptional()
    @IsNumber()
    @Min(0)
    minAmount?: number;

    @ApiPropertyOptional({ example: 1000000, description: 'Maximum bonus amount in VND' })
    @IsOptional()
    @IsNumber()
    @Min(0)
    maxBonus?: number;

    @ApiProperty({ example: '2026-02-01T00:00:00Z' })
    @IsDateString()
    startDate: string;

    @ApiPropertyOptional({ example: '2026-02-28T23:59:59Z' })
    @IsOptional()
    @IsDateString()
    endDate?: string;

    @ApiPropertyOptional({ example: true })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
