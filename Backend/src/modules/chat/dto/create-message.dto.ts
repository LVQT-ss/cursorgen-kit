import { IsString, IsOptional, IsNotEmpty, MaxLength } from "class-validator";

export class CreateMessageDto {
  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  content: string;
}
