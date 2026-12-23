-- Migration: 20261222000006_fit_models
-- Adds Fit Management domain models: Trainer, FitnessProgram, Exercise,
-- ExerciseInstruction, WorkoutSession, WorkoutSessionAttendee.

-- Trainer table
CREATE TABLE IF NOT EXISTS "Trainer" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "specializations" JSON,
    "certifications" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "locationId" TEXT NOT NULL,
    "userId" TEXT,
    "hireDate" TIMESTAMP(3),
    "hourlyRate" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Trainer_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Trainer_code_key' AND conrelid = '"Trainer"'::regclass) THEN
        ALTER TABLE "Trainer" ADD CONSTRAINT "Trainer_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Trainer_email_key' AND conrelid = '"Trainer"'::regclass) THEN
        ALTER TABLE "Trainer" ADD CONSTRAINT "Trainer_email_key" UNIQUE ("email");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'Trainer_locationId_fkey' AND table_name = 'Trainer') THEN
        ALTER TABLE "Trainer" ADD CONSTRAINT "Trainer_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'Trainer_userId_fkey' AND table_name = 'Trainer') THEN
        ALTER TABLE "Trainer" ADD CONSTRAINT "Trainer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "Trainer_locationId_idx" ON "Trainer"("locationId");
CREATE INDEX IF NOT EXISTS "Trainer_userId_idx" ON "Trainer"("userId");

-- FitnessProgram table
CREATE TABLE IF NOT EXISTS "FitnessProgram" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "trainerId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "maxParticipants" INTEGER NOT NULL DEFAULT 10,
    "pricePerSession" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FitnessProgram_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'FitnessProgram_code_key' AND conrelid = '"FitnessProgram"'::regclass) THEN
        ALTER TABLE "FitnessProgram" ADD CONSTRAINT "FitnessProgram_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FitnessProgram_trainerId_fkey' AND table_name = 'FitnessProgram') THEN
        ALTER TABLE "FitnessProgram" ADD CONSTRAINT "FitnessProgram_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES "Trainer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FitnessProgram_locationId_fkey' AND table_name = 'FitnessProgram') THEN
        ALTER TABLE "FitnessProgram" ADD CONSTRAINT "FitnessProgram_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "FitnessProgram_trainerId_idx" ON "FitnessProgram"("trainerId");
CREATE INDEX IF NOT EXISTS "FitnessProgram_locationId_idx" ON "FitnessProgram"("locationId");
CREATE INDEX IF NOT EXISTS "FitnessProgram_category_idx" ON "FitnessProgram"("category");

-- Exercise table
CREATE TABLE IF NOT EXISTS "Exercise" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "equipment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Exercise_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Exercise_code_key' AND conrelid = '"Exercise"'::regclass) THEN
        ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_code_key" UNIQUE ("code");
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "Exercise_category_idx" ON "Exercise"("category");

-- ExerciseInstruction table
CREATE TABLE IF NOT EXISTS "ExerciseInstruction" (
    "id" TEXT NOT NULL,
    "exerciseId" TEXT NOT NULL,
    "stepNumber" INTEGER NOT NULL,
    "instruction" TEXT NOT NULL,
    "imageUrl" TEXT,
    "videoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ExerciseInstruction_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'ExerciseInstruction_exerciseId_fkey' AND table_name = 'ExerciseInstruction') THEN
        ALTER TABLE "ExerciseInstruction" ADD CONSTRAINT "ExerciseInstruction_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "ExerciseInstruction_exerciseId_idx" ON "ExerciseInstruction"("exerciseId");

-- WorkoutSession table
CREATE TABLE IF NOT EXISTS "WorkoutSession" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "slotId" TEXT,
    "bookingId" TEXT,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 10,
    "bookedCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "priceOverride" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "WorkoutSession_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'WorkoutSession_code_key' AND conrelid = '"WorkoutSession"'::regclass) THEN
        ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'WorkoutSession_programId_fkey' AND table_name = 'WorkoutSession') THEN
        ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_programId_fkey" FOREIGN KEY ("programId") REFERENCES "FitnessProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'WorkoutSession_trainerId_fkey' AND table_name = 'WorkoutSession') THEN
        ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES "Trainer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'WorkoutSession_locationId_fkey' AND table_name = 'WorkoutSession') THEN
        ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'WorkoutSession_slotId_fkey' AND table_name = 'WorkoutSession') THEN
        ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'WorkoutSession_bookingId_fkey' AND table_name = 'WorkoutSession') THEN
        ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "WorkoutSession_programId_idx" ON "WorkoutSession"("programId");
CREATE INDEX IF NOT EXISTS "WorkoutSession_trainerId_idx" ON "WorkoutSession"("trainerId");
CREATE INDEX IF NOT EXISTS "WorkoutSession_locationId_idx" ON "WorkoutSession"("locationId");
CREATE INDEX IF NOT EXISTS "WorkoutSession_slotId_idx" ON "WorkoutSession"("slotId");
CREATE INDEX IF NOT EXISTS "WorkoutSession_bookingId_idx" ON "WorkoutSession"("bookingId");
CREATE INDEX IF NOT EXISTS "WorkoutSession_startTime_endTime_idx" ON "WorkoutSession"("startTime", "endTime");

-- WorkoutSessionAttendee table
CREATE TABLE IF NOT EXISTS "WorkoutSessionAttendee" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "attended" BOOLEAN NOT NULL DEFAULT false,
    "checkInTime" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WorkoutSessionAttendee_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'WorkoutSessionAttendee_sessionId_userId_key' AND conrelid = '"WorkoutSessionAttendee"'::regclass) THEN
        ALTER TABLE "WorkoutSessionAttendee" ADD CONSTRAINT "WorkoutSessionAttendee_sessionId_userId_key" UNIQUE ("sessionId", "userId");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'WorkoutSessionAttendee_sessionId_fkey' AND table_name = 'WorkoutSessionAttendee') THEN
        ALTER TABLE "WorkoutSessionAttendee" ADD CONSTRAINT "WorkoutSessionAttendee_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "WorkoutSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'WorkoutSessionAttendee_userId_fkey' AND table_name = 'WorkoutSessionAttendee') THEN
        ALTER TABLE "WorkoutSessionAttendee" ADD CONSTRAINT "WorkoutSessionAttendee_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "WorkoutSessionAttendee_sessionId_idx" ON "WorkoutSessionAttendee"("sessionId");
CREATE INDEX IF NOT EXISTS "WorkoutSessionAttendee_userId_idx" ON "WorkoutSessionAttendee"("userId");

-- Add fit relations to Booking, Location, User (virtual in Prisma, no DB changes needed)
-- Booking.workoutSessions, Location.trainers, Location.programs, User.trainer, User.sessions, User.workoutAttendees
