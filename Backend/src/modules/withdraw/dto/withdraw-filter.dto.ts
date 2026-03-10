import { IsOptional, IsEnum } from "class-validator";
import { WithdrawStatus } from "@prisma/client";
import { PaginationDto } from "../../../common/dto/pagination.dto";

export class WithdrawFilterDto extends PaginationDto {
  @IsOptional()
  @IsEnum(WithdrawStatus)
  status?: WithdrawStatus;

  @IsOptional()
  @IsEnum(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc";
}
