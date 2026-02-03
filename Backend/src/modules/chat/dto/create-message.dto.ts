import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateMessageDto {
    @IsOptional()
    @IsString()
    conversationId?: string;

    @IsNotEmpty()
    @IsString()
    content: string;

    @IsOptional()
    @IsString()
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
