import { IsNotEmpty, IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateTopupDto {
    @IsNotEmpty()
    @IsString()
    serviceId: string;

    @IsNotEmpty()
    @IsString()
    gameUsername: string;

    @IsNotEmpty()
    @IsString()
    gamePassword: string;

    @IsOptional()
    @IsString()
    gameServer?: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    topupAmount: number;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price: number;
}
