import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class CreateProjectMessageDto {
    @IsString()
    @IsNotEmpty()
    content: string;

    @IsString()
    @IsOptional()
    contentType?: string; // TEXT, FILE, IMAGE

    @IsArray()
    @IsOptional()
    attachments?: { name: string; url: string; size: number; type: string }[];
}
