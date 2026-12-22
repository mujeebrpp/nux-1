import { Controller, Get } from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';

/**
 * Serves the API root, which is what https://api.nux.localdev shows.
 * The global /api prefix does not apply to this route.
 */
@Controller()
export class AppController {
  @Get()
  @ApiExcludeEndpoint()
  info() {
    return {
      success: true,
      service: 'nestjs-backend',
      status: 'healthy',
      api: 'https://api.nux.localdev/api/v1',
      docs: 'https://api.nux.localdev/docs',
      health: 'https://api.nux.localdev/api/v1/health',
      databaseHealth: 'https://api.nux.localdev/api/v1/health/database',
    };
  }
}
