import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshDto } from './dto/refresh.dto';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/** The signed-in identity returned alongside the tokens. */
export interface AuthUserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  /** Permission codes granted to the user's role. */
  permissions: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult extends TokenPair {
  user: AuthUserProfile;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }
    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const { passwordHash, ...result } = user;
    return result;
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.validateUser(dto.email, dto.password);
    const tokens = await this.generateTokens(user);
    return { ...tokens, user: await this.toUserProfile(user) };
  }

  async register(dto: RegisterDto): Promise<AuthUserProfile> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('A user with that email already exists');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        role: Role.USER,
      },
    });
    return this.toUserProfile(user);
  }

  async refresh(dto: RefreshDto): Promise<AuthResult> {
    const hashedToken = this.hashToken(dto.refreshToken);

    const tokens = await this.prisma.$transaction(async (tx) => {
      const stored = await tx.refreshToken.findFirst({
        where: {
          hashedToken,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
        include: { user: true },
      });

      if (!stored) {
        // Token reuse detection: a revoked token with this hash was presented again.
        const revoked = await tx.refreshToken.findFirst({
          where: { hashedToken, revokedAt: { not: null } },
        });
        if (revoked && revoked.tokenFamily) {
          // Revoke the entire family — token reuse / theft suspected.
          await tx.refreshToken.updateMany({
            where: { tokenFamily: revoked.tokenFamily, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        }
        throw new UnauthorizedException('Invalid or revoked refresh token');
      }

      if (!stored.user.isActive) {
        throw new UnauthorizedException('Account is deactivated');
      }

      // Rotate the entire token family atomically.
      const familyId = stored.tokenFamily ?? crypto.randomUUID();
      await tx.refreshToken.updateMany({
        where: { tokenFamily: familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      // Issue a new access + refresh token under a new family.
      const newFamilyId = crypto.randomUUID();
      const rawRefreshToken = crypto.randomBytes(32).toString('hex');
      const hashedTokenNew = this.hashToken(rawRefreshToken);
      const expiresInMs = this.parseExpiresIn(
        this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
      );
      const expiresAt = new Date(Date.now() + expiresInMs);

      await tx.refreshToken.create({
        data: {
          userId: stored.user.id,
          hashedToken: hashedTokenNew,
          tokenFamily: newFamilyId,
          expiresAt,
        },
      });

      return {
        accessToken: this.signAccessToken(stored.user),
        refreshToken: rawRefreshToken,
        user: stored.user,
      };
    });

    // Resolved outside the transaction so the permission lookup does not hold
    // the write transaction open.
    return { ...tokens, user: await this.toUserProfile(tokens.user) };
  }

  /**
   * Resolves the permission codes granted to a role. Mirrors the resolution
   * performed by PermissionsGuard so the client can show exactly the actions
   * the server will allow.
   */
  async resolvePermissions(role: string): Promise<string[]> {
    const rolePermissions = await this.prisma.rolePermission.findMany({
      where: { role },
      select: { permission: { select: { code: true } } },
    });
    const codes = rolePermissions.map((rp) => rp.permission.code);

    // SUPERADMIN is implicitly granted every permission by PermissionsGuard.
    if (role === 'SUPERADMIN') {
      const all = await this.prisma.permission.findMany({ select: { code: true } });
      return all.map((p) => p.code);
    }

    return codes;
  }

  private async toUserProfile(user: {
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  }): Promise<AuthUserProfile> {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: await this.resolvePermissions(user.role),
      isActive: user.isActive,
      createdAt: user.createdAt?.toISOString() ?? '',
      updatedAt: user.updatedAt?.toISOString() ?? '',
    };
  }

  private signAccessToken(user: { id: string; email: string; role: string }): string {
    return this.jwtService.sign(
      { sub: user.id, email: user.email, role: user.role },
      {
        expiresIn:
          this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m',
      } as Parameters<JwtService['sign']>[1],
    );
  }

  private async generateTokens(user: any): Promise<TokenPair> {
    const familyId = crypto.randomUUID();
    const accessToken = this.signAccessToken(user);

    const rawRefreshToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = this.hashToken(rawRefreshToken);
    const expiresInMs = this.parseExpiresIn(
      this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
    );
    const expiresAt = new Date(Date.now() + expiresInMs);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        hashedToken,
        tokenFamily: familyId,
        expiresAt,
      },
    });

    return { accessToken, refreshToken: rawRefreshToken };
  }

  async logout(refreshToken?: string, userId?: string): Promise<void> {
    if (refreshToken) {
      const hashedToken = this.hashToken(refreshToken);
      await this.prisma.refreshToken.updateMany({
        where: { hashedToken, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    if (userId) {
      await this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }

  async revokeAll(userId: string): Promise<void> {
    await this.logout(undefined, userId);
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([mhd])$/);
    if (!match) return 7 * 24 * 60 * 60 * 1000;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers = { m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
    return value * (multipliers[unit] ?? 7 * 24 * 60 * 60 * 1000);
  }
}
