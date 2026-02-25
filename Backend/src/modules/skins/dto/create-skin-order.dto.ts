import { IsNotEmpty, IsString, IsBoolean, IsOptional, Matches } from 'class-validator';

export class CreateSkinOrderDto {
    @IsNotEmpty()
    @IsString()
    weapon: string;

    @IsNotEmpty()
    @IsString()
    skinType: string;

    @IsNotEmpty()
    @IsString()
    exterior: string;

    @IsOptional()
    @IsBoolean()
    statTrak?: boolean;

    @IsNotEmpty()
    @IsString()
    @Matches(/^https:\/\/steamcommunity\.com\/tradeoffer\/new\/\?partner=\d+&token=.+$/, {
        message: 'Invalid Steam Trade Link format',
    })
    steamTradeLink: string;
}
