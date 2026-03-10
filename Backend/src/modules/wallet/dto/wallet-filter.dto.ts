import { IsOptional, IsEnum, IsDateString } from "class-validator";
import { Type } from "class-transformer";
import { WalletTransactionType } from "@prisma/client";
import { PaginationDto } from "../../../common/dto/pagination.dto";

export class WalletFilterDto extends PaginationDto {
  @IsOptional()
  @IsEnum(WalletTransactionType)
  type?: WalletTransactionType;

  @IsOptional()
  @Type(() => Date)
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsEnum(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc";
}
