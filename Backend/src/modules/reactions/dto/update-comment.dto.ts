import { IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class UpdateCommentDto {
    @IsOptional()
    @IsString()
    @MaxLength(1000)
    content?: string;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    rating?: number;
}

export class AdminUpdateCommentDto {
    @IsOptional()
    @IsBoolean()
    isApproved?: boolean;
}
