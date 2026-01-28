import { IsNotEmpty, IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateTopupDto {
    @IsString()
    @IsNotEmpty()
    serviceId: string;

    @IsString()
    @IsOptional()
    gameUsername?: string;

    @IsString()
    @IsOptional()
    gamePassword?: string;

    @IsString()
    @IsOptional()
    gameServer?: string;

    // --- New Fields ---
    @IsString()
    @IsOptional()
    facebookLink?: string;

    @IsString()
    @IsOptional()
    userNote?: string;

    @IsString()
    @IsOptional()
    targetUid?: string;

    @IsNumber()
    @Min(1)
    topupAmount: number;

    @IsNumber()
    @Min(0)
    price: number;
}
