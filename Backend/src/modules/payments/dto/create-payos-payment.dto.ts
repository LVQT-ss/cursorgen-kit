import { IsString, IsOptional } from "class-validator";

export class CreatePayOSPaymentDto {
  @IsString()
  orderId: string;

  @IsOptional()
  // @IsUrl()
  returnUrl?: string;

  @IsOptional()
  // @IsUrl()
  cancelUrl?: string;
}
