import { PartialType } from "@nestjs/swagger";
import { CreateDepositPromotionDto } from "./create-deposit-promotion.dto";

export class UpdateDepositPromotionDto extends PartialType(
  CreateDepositPromotionDto,
) {}
