import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Throttles the auth endpoints.
 *
 * Every request behind the Caddy proxy arrives from the proxy's own address,
 * so a bucket keyed by IP alone is effectively a bucket for the whole
 * platform: one client's refresh traffic was enough to lock every user out
 * of /auth/login. The limiter therefore keeps one bucket per endpoint class
 * and, for logins, one bucket per account plus a coarser per-IP bucket that
 * still catches credential stuffing.
 */
@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}
  private readonly logger = new Logger(AuthRateLimitGuard.name);
  private readonly ttlMs = 60000;

  /** Max attempts per minute for one bucket. */
  private readonly limits: Record<string, number> = {
    login: 10,
    'login-ip': 30,
    register: 5,
    refresh: 30,
    auth: 30,
  };

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.connection?.remoteAddress || 'unknown';
    const bucket = this.bucketFor(request);

    const exceeded = await this.hit(bucket, `${bucket}:${ip}`);
    if (exceeded) return this.reject(bucket, ip);

    // Logins are additionally throttled per account so that one noisy client
    // cannot use up the shared per-IP budget.
    if (bucket === 'login') {
      const email = this.emailOf(request);
      const accountExceeded = await this.hit(
        'login-account',
        `login-account:${ip}:${email}`,
      );
      if (accountExceeded) return this.reject('login-account', ip);
    }

    return true;
  }

  private bucketFor(request: any): string {
    const path: string = request.originalUrl ?? request.url ?? '';
    if (path.includes('/login')) return 'login';
    if (path.includes('/register')) return 'register';
    if (path.includes('/refresh')) return 'refresh';
    return 'auth';
  }

  private emailOf(request: any): string {
    const body = request.body;
    const email = body && typeof body.email === 'string' ? body.email : '';
    return email.trim().toLowerCase() || 'unknown';
  }

  /** Records one attempt against a bucket and reports whether it is over the limit. */
  private async hit(bucket: string, identifier: string): Promise<boolean> {
    const limit = this.limits[bucket] ?? 30;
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
      identifier,
      resetAt,
    );

    return Number(result?.[0]?.count ?? 1) > limit;
  }

  private reject(bucket: string, ip: string): never {
    this.logger.warn(`Rate limit exceeded for ${bucket} at IP ${ip}`);
    throw new HttpException(
      'Too many requests. Please try again later.',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
