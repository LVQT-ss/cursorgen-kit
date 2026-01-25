import { IsNumber, IsEnum, Min, IsOptional, IsString } from 'class-validator';

export class CreateDepositDto {
    @IsNumber()
    @Min(10000, { message: 'Minimum deposit is 10,000 VND' })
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
