-- Migration: 20261222000002_rate_limit
-- Adds RateLimit table for database-backed, shared rate limiting across API instances.

-- Enable pgcrypto extension for gen_random_uuid().
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE "RateLimit" (
  id        TEXT    NOT NULL DEFAULT gen_random_uuid(),
  identifier TEXT   NOT NULL,
  count     INTEGER NOT NULL DEFAULT 0,
  resetAt   TIMESTAMP(3) NOT NULL,
  createdAt TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RateLimit_identifier_key" ON "RateLimit"("identifier");
