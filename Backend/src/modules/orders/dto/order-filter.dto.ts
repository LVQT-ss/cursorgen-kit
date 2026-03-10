import { IsOptional, IsString, IsEnum, IsDateString } from "class-validator";
import { Type } from "class-transformer";
import { OrderStatus } from "@prisma/client";
import { PaginationDto } from "../../../common/dto/pagination.dto";

export class OrderFilterDto extends PaginationDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @IsOptional()
  @Type(() => Date)
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  sortBy?: string = "createdAt";

  @IsOptional()
  @IsString()
  sortOrder?: "asc" | "desc" = "desc";
}
