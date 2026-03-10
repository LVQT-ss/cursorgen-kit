import {
  IsString,
  IsArray,
  IsEnum,
  IsOptional,
  ArrayMaxSize,
  MaxLength,
} from "class-validator";
import { RefundReason } from "@prisma/client";

export class CreateRefundReportDto {
  @IsString()
  orderId: string;

  @IsString()
  paymentId: string;

  @IsEnum(RefundReason, { message: "Lý do không hợp lệ" })
  reason: RefundReason;

  @IsString()
  @MaxLength(2000, { message: "Mô tả tối đa 2000 ký tự" })
  description: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5, { message: "Tối đa 5 ảnh bằng chứng" })
  evidenceUrls?: string[];
}
