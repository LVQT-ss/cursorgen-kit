import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateTradeDto {
    @IsNotEmpty()
    @IsString()
    skinId: string;

    @IsNotEmpty()
    @IsString()
    @Matches(/^https:\/\/steamcommunity\.com\/tradeoffer\/new\/\?partner=\d+&token=.+$/, {
        message: 'Invalid Steam Trade Link format',
    })
    steamTradeLink: string;
}
