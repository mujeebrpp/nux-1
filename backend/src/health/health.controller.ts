import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Liveness probe for the API service' })
  @ApiOkResponse({
    description: 'The API process is running and able to serve requests.',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        service: { type: 'string', example: 'nestjs-backend' },
        status: { type: 'string', example: 'healthy' },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  getHealth() {
    return {
      success: true,
      service: 'nestjs-backend',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('live')
  @ApiOperation({ summary: 'Liveness probe (alias)' })
  @ApiOkResponse({ description: 'The API process is running.' })
  getLive() {
    return this.getHealth();
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe that verifies real PostgreSQL connectivity' })
  @ApiOkResponse({ description: 'The database accepted a live query.' })
  getReady() {
    return this.getDatabaseHealth();
  }

  @Get('database')
  @ApiOperation({
    summary: 'Readiness probe that verifies real PostgreSQL connectivity',
  })
  @ApiOkResponse({
    description: 'The database accepted a live query.',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        application: { type: 'string', example: 'nestjs-backend' },
        database: { type: 'string', example: 'postgresql' },
        status: { type: 'string', example: 'healthy' },
        databaseStatus: { type: 'string', example: 'up' },
        responseTimeMs: { type: 'number', example: 3 },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'The database is not reachable from the API container.',
  })
  async getDatabaseHealth() {
    const startedAt = process.hrtime.bigint();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      const responseTimeMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      return {
        success: true,
        application: 'nestjs-backend',
        database: 'postgresql',
        status: 'healthy',
        databaseStatus: 'up',
        responseTimeMs: Number(responseTimeMs.toFixed(3)),
        timestamp: new Date().toISOString(),
      };
    } catch {
      // Never leak connection strings, credentials or driver internals.
      throw new ServiceUnavailableException('Database connectivity check failed');
    }
  }
}
