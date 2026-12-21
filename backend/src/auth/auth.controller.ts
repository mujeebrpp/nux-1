import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshDto } from './dto/refresh.dto';
import { LogoutDto } from './dto/logout.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthRateLimitGuard } from './rate-limit.guard';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface AuthRequest extends Request {
  user?: { sub: string; email: string; role: string };
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @UseGuards(AuthRateLimitGuard)
  @ApiOperation({ summary: 'Authenticate and receive access + refresh tokens' })
  @ApiBody({ type: LoginDto })
  @ApiCreatedResponse({ description: 'Tokens issued successfully', type: Object })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  async login(@Body() dto: LoginDto): Promise<TokenPair> {
    return this.authService.login(dto);
  }

  @Post('register')
  @UseGuards(AuthRateLimitGuard)
  @ApiOperation({ summary: 'Public user registration' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({ description: 'User registered', type: Object })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('refresh')
  @UseGuards(AuthRateLimitGuard)
  @ApiOperation({ summary: 'Rotate refresh token and issue new access token' })
  @ApiBody({ type: RefreshDto })
  @ApiCreatedResponse({ description: 'New tokens issued', type: Object })
  @ApiUnauthorizedResponse({ description: 'Invalid or revoked refresh token' })
  async refresh(@Body() dto: RefreshDto): Promise<TokenPair> {
    return this.authService.refresh(dto);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Revoke refresh token(s) and log out' })
  @ApiBody({ type: LogoutDto })
  async logout(
    @Body() dto: LogoutDto,
    @Request() req: AuthRequest,
  ): Promise<void> {
    await this.authService.logout(dto.refreshToken, req.user?.sub);
  }
}
