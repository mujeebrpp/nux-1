import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class LogoutDto {
  @ApiProperty({
    description: 'Refresh token to revoke. If omitted, all tokens for the user are revoked.',
    required: false,
  })
  @IsString()
  refreshToken?: string;
}
