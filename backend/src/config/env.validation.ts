import { plainToInstance } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  IsEnum,
  validate,
} from 'class-validator';

export type NodeEnv = 'development' | 'test' | 'production';

export interface EnvironmentVariables {
  NODE_ENV: NodeEnv;
  POSTGRES_USER: string;
  POSTGRES_PASSWORD: string;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_ACCESS_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
}

const PLACEHOLDER_SECRETS = [
  'replace_with_secure_development_secret',
  'change_this_dev_password',
  'test_secret',
  'your-secret-here',
  'default',
  'secret',
  'changeme',
  'password',
];

export class EnvironmentVariablesClass {
  @IsString()
  @IsNotEmpty()
  @IsEnum(['development', 'test', 'production'])
  NODE_ENV: NodeEnv;

  @IsString()
  @IsNotEmpty()
  POSTGRES_USER: string;

  @IsString()
  @IsNotEmpty()
  POSTGRES_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^postgresql:\/\/[^\s:]+:[^\s@]+@[^\s:]+:\d+\/[^\s?]+(\?schema=[^\s]+)?$/, {
    message: 'DATABASE_URL must be a valid PostgreSQL connection string',
  })
  DATABASE_URL: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_EXPIRES_IN: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_EXPIRES_IN: string;
}

function isPlaceholderSecret(value: string): boolean {
  return PLACEHOLDER_SECRETS.some(
    (p) => value.toLowerCase() === p.toLowerCase(),
  );
}

function validateSecretStrength(secret: string): void {
  if (isPlaceholderSecret(secret)) {
    throw new Error(
      'JWT_SECRET must not be a placeholder value. Set a strong random secret.',
    );
  }
  if (secret.length < 32) {
    throw new Error(
      'JWT_SECRET must be at least 32 characters long',
    );
  }
}

export async function validateEnvironment(
  config: Record<string, string | undefined>,
): Promise<EnvironmentVariables> {
  const instance = plainToInstance(EnvironmentVariablesClass, config);
  const errors = await validate(instance);
  if (errors.length > 0) {
    const messages = errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .join('; ');
    throw new Error(`Environment validation failed: ${messages}`);
  }

  validateSecretStrength(config.JWT_SECRET ?? '');

  if (isPlaceholderSecret(config.POSTGRES_PASSWORD ?? '')) {
    throw new Error(
      'POSTGRES_PASSWORD must not be a placeholder value',
    );
  }

  return config as unknown as EnvironmentVariables;
}
