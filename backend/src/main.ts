import { NestFactory } from '@nestjs/core';
import {
  Logger,
  RequestMethod,
  ValidationPipe,
  INestApplication,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { validateEnvironment } from './config/env.validation';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { apiVersionMiddleware } from './common/middleware/api-version.middleware';
import helmet from 'helmet';

const PORT = parseInt(process.env.PORT ?? '3060', 10);
const HOST = '0.0.0.0';

async function bootstrap(): Promise<void> {
  await validateEnvironment(process.env);

  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Canonical API prefix is /api/v1. Legacy /api/... is rewritten to /api/v1/...
  // by ApiVersionMiddleware for backward compatibility with existing clients.
  app.setGlobalPrefix('api/v1', {
    exclude: [{ path: '/', method: RequestMethod.GET }],
  });

  app.use(apiVersionMiddleware);

  const allowedOrigin = process.env.FRONTEND_URL || 'https://app.nux.localdev';
  app.enableCors({
    origin: [allowedOrigin],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.use(helmet());
  app.use(helmet.referrerPolicy({ policy: 'strict-origin-when-cross-origin' }));
  app.use(helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: ["'self'", process.env.FRONTEND_URL || 'https://app.nux.localdev'],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
    },
  }));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableShutdownHooks();

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle('Nux Platform API')
      .setDescription('REST API for the Nux development platform')
      .setVersion('1.0')
      .addTag('Health', 'Liveness and readiness probes')
      .addTag('Users', 'User management foundation')
      .addTag('Auth', 'Authentication endpoints')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  await app.listen(PORT, HOST);
  logger.log(`NestJS API listening on http://${HOST}:${PORT}`);
  if (!isProduction) {
    logger.log(`Swagger UI available at http://${HOST}:${PORT}/docs`);
  } else {
    logger.log('Swagger UI disabled in production');
  }
}

bootstrap().catch((error) => {
  console.error('Bootstrap failed:', error);
  process.exit(1);
});
