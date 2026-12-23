-- Migration: 20261222000008_farm_models
-- Adds Farm Management domain models: FarmZone, FarmExperience, TrainingProgram,
-- FarmVisit, FarmTrainingSession, FarmTrainingAttendee.

-- FarmZone table
CREATE TABLE IF NOT EXISTS "FarmZone" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "locationId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 50,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FarmZone_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'FarmZone_code_key' AND conrelid = '"FarmZone"'::regclass) THEN
        ALTER TABLE "FarmZone" ADD CONSTRAINT "FarmZone_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmZone_locationId_fkey' AND table_name = 'FarmZone') THEN
        ALTER TABLE "FarmZone" ADD CONSTRAINT "FarmZone_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "FarmZone_locationId_idx" ON "FarmZone"("locationId");
CREATE INDEX IF NOT EXISTS "FarmZone_category_idx" ON "FarmZone"("category");

-- FarmExperience table
CREATE TABLE IF NOT EXISTS "FarmExperience" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "locationId" TEXT NOT NULL,
    "zoneId" TEXT,
    "durationMin" INTEGER NOT NULL DEFAULT 60,
    "maxParticipants" INTEGER NOT NULL DEFAULT 20,
    "pricePerPerson" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FarmExperience_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'FarmExperience_code_key' AND conrelid = '"FarmExperience"'::regclass) THEN
        ALTER TABLE "FarmExperience" ADD CONSTRAINT "FarmExperience_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmExperience_locationId_fkey' AND table_name = 'FarmExperience') THEN
        ALTER TABLE "FarmExperience" ADD CONSTRAINT "FarmExperience_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmExperience_zoneId_fkey' AND table_name = 'FarmExperience') THEN
        ALTER TABLE "FarmExperience" ADD CONSTRAINT "FarmExperience_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "FarmZone"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "FarmExperience_locationId_idx" ON "FarmExperience"("locationId");
CREATE INDEX IF NOT EXISTS "FarmExperience_zoneId_idx" ON "FarmExperience"("zoneId");

-- TrainingProgram table
CREATE TABLE IF NOT EXISTS "TrainingProgram" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "locationId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "durationMin" INTEGER NOT NULL DEFAULT 120,
    "maxParticipants" INTEGER NOT NULL DEFAULT 15,
    "pricePerPerson" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TrainingProgram_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TrainingProgram_code_key' AND conrelid = '"TrainingProgram"'::regclass) THEN
        ALTER TABLE "TrainingProgram" ADD CONSTRAINT "TrainingProgram_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'TrainingProgram_locationId_fkey' AND table_name = 'TrainingProgram') THEN
        ALTER TABLE "TrainingProgram" ADD CONSTRAINT "TrainingProgram_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "TrainingProgram_locationId_idx" ON "TrainingProgram"("locationId");
CREATE INDEX IF NOT EXISTS "TrainingProgram_category_idx" ON "TrainingProgram"("category");

-- FarmVisit table
CREATE TABLE IF NOT EXISTS "FarmVisit" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "zoneId" TEXT,
    "experienceId" TEXT,
    "customerId" TEXT,
    "familyId" TEXT,
    "visitDate" TIMESTAMP(3) NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "participantCount" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "totalAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FarmVisit_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'FarmVisit_code_key' AND conrelid = '"FarmVisit"'::regclass) THEN
        ALTER TABLE "FarmVisit" ADD CONSTRAINT "FarmVisit_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmVisit_locationId_fkey' AND table_name = 'FarmVisit') THEN
        ALTER TABLE "FarmVisit" ADD CONSTRAINT "FarmVisit_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmVisit_zoneId_fkey' AND table_name = 'FarmVisit') THEN
        ALTER TABLE "FarmVisit" ADD CONSTRAINT "FarmVisit_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "FarmZone"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmVisit_experienceId_fkey' AND table_name = 'FarmVisit') THEN
        ALTER TABLE "FarmVisit" ADD CONSTRAINT "FarmVisit_experienceId_fkey" FOREIGN KEY ("experienceId") REFERENCES "FarmExperience"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmVisit_customerId_fkey' AND table_name = 'FarmVisit') THEN
        ALTER TABLE "FarmVisit" ADD CONSTRAINT "FarmVisit_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmVisit_familyId_fkey' AND table_name = 'FarmVisit') THEN
        ALTER TABLE "FarmVisit" ADD CONSTRAINT "FarmVisit_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "Family"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "FarmVisit_locationId_idx" ON "FarmVisit"("locationId");
CREATE INDEX IF NOT EXISTS "FarmVisit_zoneId_idx" ON "FarmVisit"("zoneId");
CREATE INDEX IF NOT EXISTS "FarmVisit_customerId_idx" ON "FarmVisit"("customerId");
CREATE INDEX IF NOT EXISTS "FarmVisit_familyId_idx" ON "FarmVisit"("familyId");
CREATE INDEX IF NOT EXISTS "FarmVisit_visitDate_idx" ON "FarmVisit"("visitDate");
CREATE INDEX IF NOT EXISTS "FarmVisit_status_idx" ON "FarmVisit"("status");
CREATE INDEX IF NOT EXISTS "FarmVisit_code_idx" ON "FarmVisit"("code");

-- FarmTrainingSession table
CREATE TABLE IF NOT EXISTS "FarmTrainingSession" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "experienceId" TEXT,
    "locationId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 20,
    "bookedCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "pricePerPerson" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FarmTrainingSession_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'FarmTrainingSession_code_key' AND conrelid = '"FarmTrainingSession"'::regclass) THEN
        ALTER TABLE "FarmTrainingSession" ADD CONSTRAINT "FarmTrainingSession_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmTrainingSession_programId_fkey' AND table_name = 'FarmTrainingSession') THEN
        ALTER TABLE "FarmTrainingSession" ADD CONSTRAINT "FarmTrainingSession_programId_fkey" FOREIGN KEY ("programId") REFERENCES "TrainingProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmTrainingSession_experienceId_fkey' AND table_name = 'FarmTrainingSession') THEN
        ALTER TABLE "FarmTrainingSession" ADD CONSTRAINT "FarmTrainingSession_experienceId_fkey" FOREIGN KEY ("experienceId") REFERENCES "FarmExperience"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmTrainingSession_locationId_fkey' AND table_name = 'FarmTrainingSession') THEN
        ALTER TABLE "FarmTrainingSession" ADD CONSTRAINT "FarmTrainingSession_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "FarmTrainingSession_programId_idx" ON "FarmTrainingSession"("programId");
CREATE INDEX IF NOT EXISTS "FarmTrainingSession_locationId_idx" ON "FarmTrainingSession"("locationId");
CREATE INDEX IF NOT EXISTS "FarmTrainingSession_startTime_endTime_idx" ON "FarmTrainingSession"("startTime", "endTime");
CREATE INDEX IF NOT EXISTS "FarmTrainingSession_status_idx" ON "FarmTrainingSession"("status");
CREATE INDEX IF NOT EXISTS "FarmTrainingSession_code_idx" ON "FarmTrainingSession"("code");

-- FarmTrainingAttendee table
CREATE TABLE IF NOT EXISTS "FarmTrainingAttendee" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "attended" BOOLEAN NOT NULL DEFAULT false,
    "checkInTime" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FarmTrainingAttendee_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'FarmTrainingAttendee_sessionId_userId_key' AND conrelid = '"FarmTrainingAttendee"'::regclass) THEN
        ALTER TABLE "FarmTrainingAttendee" ADD CONSTRAINT "FarmTrainingAttendee_sessionId_userId_key" UNIQUE ("sessionId", "userId");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmTrainingAttendee_sessionId_fkey' AND table_name = 'FarmTrainingAttendee') THEN
        ALTER TABLE "FarmTrainingAttendee" ADD CONSTRAINT "FarmTrainingAttendee_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "FarmTrainingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FarmTrainingAttendee_userId_fkey' AND table_name = 'FarmTrainingAttendee') THEN
        ALTER TABLE "FarmTrainingAttendee" ADD CONSTRAINT "FarmTrainingAttendee_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "FarmTrainingAttendee_sessionId_idx" ON "FarmTrainingAttendee"("sessionId");
CREATE INDEX IF NOT EXISTS "FarmTrainingAttendee_userId_idx" ON "FarmTrainingAttendee"("userId");

-- Add farm relations to Location, User, Family models (virtual in Prisma, no DB changes needed)
-- Location.farmZones, Location.farmExperiences, Location.farmVisits, Location.farmTrainingSessions, Location.trainingPrograms
-- User.farmVisits, User.farmTrainingAttendees
-- Family.farmVisits
