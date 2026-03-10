import {
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MaxLength,
} from "class-validator";
import { Type } from "class-transformer";

export class ApproveRefundDto {
  @IsNumber()
  @Min(1, { message: "Số tiền hoàn phải lớn hơn 0" })
  @Type(() => Number)
  refundAmount: number;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: "Ghi chú tối đa 500 ký tự" })
  adminNote?: string;
}
