import { IsOptional, IsString, MaxLength } from 'class-validator';

export class RejectRefundDto {
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Ghi chú tối đa 500 ký tự' })
  adminNote?: string;
}
