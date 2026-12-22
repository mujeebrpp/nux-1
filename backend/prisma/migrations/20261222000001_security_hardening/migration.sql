-- Migration: 20261222000001_security_hardening
-- Adds token family support to RefreshToken for reuse detection & family revocation.
-- Also creates the RefreshToken table if it does not exist (it was missing from
-- the init migration).

-- Create RefreshToken table if it does not exist.
CREATE TABLE IF NOT EXISTS "RefreshToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "hashedToken" TEXT NOT NULL,
    "tokenFamily" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: RefreshToken.user
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'RefreshToken_userId_fkey' 
          AND table_name = 'RefreshToken'
    ) THEN
        ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" 
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- Add index on tokenFamily for efficient family revocation lookups.
CREATE INDEX IF NOT EXISTS "RefreshToken_tokenFamily_idx" ON "RefreshToken"("tokenFamily");

-- Add index on userId for lookup performance.
CREATE INDEX IF NOT EXISTS "RefreshToken_userId_idx" ON "RefreshToken"("userId");
