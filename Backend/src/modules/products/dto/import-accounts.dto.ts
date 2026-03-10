import { IsArray, IsString, IsOptional, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

class AccountDto {
  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  extraInfo?: string;
}

export class ImportAccountsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccountDto)
  accounts: AccountDto[];
}
