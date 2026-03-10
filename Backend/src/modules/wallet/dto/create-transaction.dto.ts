import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { WalletTransactionType } from "@prisma/client";

export class CreateTransactionDto {
  @IsEnum(WalletTransactionType)
  type: WalletTransactionType;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsString()
  orderId?: string;

  @IsOptional()
  @IsString()
  withdrawId?: string;
}
