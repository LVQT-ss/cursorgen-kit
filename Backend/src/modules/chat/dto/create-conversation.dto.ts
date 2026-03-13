import { IsString, IsOptional, IsIn } from "class-validator";

export class CreateConversationDto {
  @IsOptional()
  @IsString()
  @IsIn(["GENERAL", "ORDER", "PRODUCT"])
  type?: string;

  @IsOptional()
  @IsString()
  domainTypeId?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  productId?: string;

  @IsOptional()
  @IsString()
  orderId?: string;

  @IsOptional()
  contextData?: any;
}
