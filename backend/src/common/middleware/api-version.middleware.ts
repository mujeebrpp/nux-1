import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

/**
 * API version compatibility middleware.
 *
 * Rewrites legacy /api/<path> requests to /api/v1/<path> so existing clients
 * (and the Angular frontend) keep working while /api/v1 is the canonical prefix.
 * Requests already under /api/v1/ pass through unchanged.
 */
@Injectable()
export class ApiVersionMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const url = req.url ?? '';
    // Only rewrite /api/... that is not already /api/v1/...
    if (url.startsWith('/api/') && !url.startsWith('/api/v1/')) {
      req.url = url.replace(/^\/api\//, '/api/v1/');
    }
    next();
  }
}
