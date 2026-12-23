-- Migration: 20261222000003_user_location_assignment
-- Adds UserLocationAssignment table for location-scoped staff authorization.
-- A user may be assigned to one or more locations; staff (non-global) roles
-- may only operate at locations to which they are assigned.

-- Create UserLocationAssignment table if it does not exist.
CREATE TABLE IF NOT EXISTS "UserLocationAssignment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assignedBy" TEXT,
    CONSTRAINT "UserLocationAssignment_pkey" PRIMARY KEY ("id")
);

-- Unique constraint on (userId, locationId) to prevent duplicate assignments.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'UserLocationAssignment_userId_locationId_key'
          AND conrelid = '"UserLocationAssignment"'::regclass
    ) THEN
        ALTER TABLE "UserLocationAssignment"
            ADD CONSTRAINT "UserLocationAssignment_userId_locationId_key"
            UNIQUE ("userId", "locationId");
    END IF;
END $$;

-- Foreign keys.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'UserLocationAssignment_userId_fkey'
          AND table_name = 'UserLocationAssignment'
    ) THEN
        ALTER TABLE "UserLocationAssignment" ADD CONSTRAINT "UserLocationAssignment_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'UserLocationAssignment_locationId_fkey'
          AND table_name = 'UserLocationAssignment'
    ) THEN
        ALTER TABLE "UserLocationAssignment" ADD CONSTRAINT "UserLocationAssignment_locationId_fkey"
            FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- Indexes for lookup performance.
CREATE INDEX IF NOT EXISTS "UserLocationAssignment_userId_idx" ON "UserLocationAssignment"("userId");
CREATE INDEX IF NOT EXISTS "UserLocationAssignment_locationId_idx" ON "UserLocationAssignment"("locationId");
