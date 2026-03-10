import { IsString, IsOptional, IsUrl } from "class-validator";

export class CreatePayPalPaymentDto {
  @IsString()
  orderId: string;

  @IsOptional()
  @IsUrl()
  returnUrl?: string;

  @IsOptional()
  @IsUrl()
  cancelUrl?: string;
}
