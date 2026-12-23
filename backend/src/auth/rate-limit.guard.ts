import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}
  private readonly logger = new Logger(AuthRateLimitGuard.name);
  private readonly limit = 10;
  private readonly ttlMs = 60000;

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.connection?.remoteAddress || 'unknown';
    const resetAt = new Date(Date.now() + this.ttlMs);

    // Atomic upsert + increment shared across all API instances via PostgreSQL.
    const result = await this.prisma.$queryRawUnsafe<any[]>(
      `
      INSERT INTO "RateLimit" (identifier, count, "resetAt", "createdAt", "updatedAt")
      VALUES ($1, 1, $2, NOW(), NOW())
      ON CONFLICT (identifier) DO UPDATE
      SET count = CASE
        WHEN NOW() > "RateLimit"."resetAt" THEN 1
        ELSE "RateLimit"."count" + 1
      END,
      "resetAt" = CASE
        WHEN NOW() > "RateLimit"."resetAt" THEN $2
        ELSE "RateLimit"."resetAt"
      END,
      "updatedAt" = NOW()
      RETURNING "count", "resetAt"
      `,
      ip,
      resetAt,
    );

    const count = Number(result?.[0]?.count ?? 1);
    if (count > this.limit) {
      this.logger.warn(`Rate limit exceeded for IP ${ip}`);
      throw new HttpException(
        'Too many requests. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
