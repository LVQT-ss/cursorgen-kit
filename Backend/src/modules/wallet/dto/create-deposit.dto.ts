import { IsNumber, IsEnum, Min, Max, IsOptional, IsString } from 'class-validator';

export class CreateDepositDto {
    @IsNumber()
    @Min(10000, { message: 'Minimum deposit is 10,000 VND' })
    @Max(50000000, { message: 'Maximum deposit is 50,000,000 VND' })
    amount: number;

    @IsEnum(['PAYOS', 'PAYPAL'])
    paymentMethod: 'PAYOS' | 'PAYPAL';

    @IsString()
    @IsOptional()
    returnUrl?: string;

    @IsString()
    @IsOptional()
    cancelUrl?: string;
}
