import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly logger = new Logger(AuthRateLimitGuard.name);
  private readonly store = new Map<string, RateLimitEntry>();
  private readonly limit = 10;
  private readonly ttlMs = 60000;

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.connection?.remoteAddress || 'unknown';
    const now = Date.now();

    const entry = this.store.get(ip);
    if (!entry || now > entry.resetTime) {
      this.store.set(ip, { count: 1, resetTime: now + this.ttlMs });
      return true;
    }

    if (entry.count >= this.limit) {
      this.logger.warn(`Rate limit exceeded for IP ${ip}`);
      return false;
    }

    entry.count++;
    return true;
  }
}
