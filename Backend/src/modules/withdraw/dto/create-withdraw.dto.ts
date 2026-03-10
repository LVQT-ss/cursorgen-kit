import { IsNumber, IsString, Min, MaxLength } from "class-validator";

export class CreateWithdrawDto {
  @IsNumber()
  @Min(10000) // Minimum 10k VND
  amount: number;

  @IsString()
  @MaxLength(50)
  bankName: string;

  @IsString()
  @MaxLength(20)
  bankAccount: string;

  @IsString()
  @MaxLength(100)
  bankHolder: string;
}
