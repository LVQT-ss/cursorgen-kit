import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleLoginDto {
      @IsString()
      @IsNotEmpty()
      credential: string; // Google id_token from client-side Sign-In
}
