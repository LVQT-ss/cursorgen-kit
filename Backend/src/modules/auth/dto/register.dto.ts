import {
  IsEmail,
  IsString,
  IsOptional,
  IsPhoneNumber,
  MinLength,
  IsEnum,
} from "class-validator";
import { Language } from "@prisma/client";

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @MinLength(2)
  fullName: string;

  @IsOptional()
  @IsPhoneNumber("VN")
  phone?: string;

  @IsOptional()
  @IsEnum(Language)
  preferredLanguage?: Language;
}
