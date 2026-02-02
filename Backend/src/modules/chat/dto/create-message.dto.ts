import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateMessageDto {
    @IsOptional()
    @IsString()
    conversationId?: string;

    @IsNotEmpty()
    @IsString()
    content: string;
}
