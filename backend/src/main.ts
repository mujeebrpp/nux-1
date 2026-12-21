import { NestFactory } from '@nestjs/core';
import { Logger, RequestMethod, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { validateEnvironment } from './config/env.validation';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

const PORT = 3060;
const HOST = '0.0.0.0';

// hot reload probe

async function bootstrap(): Promise<void> {
  // Fail fast with an explicit message when the environment is incomplete.
  await validateEnvironment(process.env);

  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Every API route lives under /api. The bare root is excluded so that
  // https://api.nux.localdev answers with a short service description.
  app.setGlobalPrefix('api', {
    exclude: [{ path: '/', method: RequestMethod.GET }],
  });

  // Explicit origin configuration. A wildcard is never combined with
  // credentials, because browsers reject that combination.
  const allowedOrigin = process.env.FRONTEND_URL || 'https://app.nux.localdev';
  app.enableCors({
    origin: [allowedOrigin],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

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

  const config = new DocumentBuilder()
    .setTitle('Nux Platform API')
    .setDescription('REST API for the Nux development platform')
    .setVersion('1.0')
    .addTag('Health', 'Liveness and readiness probes')
    .addTag('Users', 'User management foundation')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(PORT, HOST);
  logger.log(`NestJS API listening on http://${HOST}:${PORT}`);
  logger.log(`Swagger UI available at http://${HOST}:${PORT}/docs`);
}

bootstrap().catch((error) => {
  console.error('Bootstrap failed:', error);
  process.exit(1);
});
// reload probe

// in-container probe
