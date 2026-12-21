// Default environment for tests (overridden by real env vars if set).
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.POSTGRES_USER = process.env.POSTGRES_USER || 'devuser';
process.env.POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD || 'test_password_0123456789';
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://devuser:test_password_0123456789@localhost:5432/devdb?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_0123456789abcdef0123456789abcdef';
process.env.JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
