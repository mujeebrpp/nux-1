// Default environment for tests (overridden by real env vars if set).
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.POSTGRES_USER = process.env.POSTGRES_USER || 'devuser';
process.env.POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD || 'change_this_dev_password';
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://devuser:change_this_dev_password@localhost:5432/devdb?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_0123456789abcdef0123456789abcdef';
process.env.JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
