import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Applying Recruitment app schema corrections...");

    // ContactEnquiry
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "ContactEnquiry" (
            "id" TEXT PRIMARY KEY,
            "firstName" TEXT NOT NULL,
            "lastName" TEXT NOT NULL,
            "email" TEXT NOT NULL,
            "phone" TEXT,
            "type" TEXT NOT NULL DEFAULT 'General enquiry',
            "message" TEXT NOT NULL,
            "status" TEXT NOT NULL DEFAULT 'new',
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL
        );
    `);

    // ReferenceRequest
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "ReferenceRequest" (
            "id" TEXT PRIMARY KEY,
            "applicationId" TEXT NOT NULL,
            "applicantName" TEXT NOT NULL,
            "applicantRole" TEXT NOT NULL,
            "refereeName" TEXT NOT NULL,
            "refereeEmail" TEXT NOT NULL,
            "refereePhone" TEXT,
            "refereeOrg" TEXT NOT NULL,
            "refereeRelation" TEXT NOT NULL,
            "isEmployer" BOOLEAN NOT NULL DEFAULT true,
            "token" TEXT UNIQUE NOT NULL,
            "status" TEXT NOT NULL DEFAULT 'pending',
            "expiresAt" TIMESTAMP(3) NOT NULL,
            "sentAt" TIMESTAMP(3),
            "openedAt" TIMESTAMP(3),
            "completedAt" TIMESTAMP(3),
            "reminderSentAt" TIMESTAMP(3),
            "reminderCount" INTEGER NOT NULL DEFAULT 0,
            "jobTitle" TEXT,
            "employmentStartDate" TEXT,
            "employmentEndDate" TEXT,
            "reasonForLeaving" TEXT,
            "dutiesDescription" TEXT,
            "attendanceRating" TEXT,
            "punctualityRating" TEXT,
            "competenceRating" TEXT,
            "conductRating" TEXT,
            "teamworkRating" TEXT,
            "reliabilityRating" TEXT,
            "wouldReemploy" TEXT,
            "safeguardingConcerns" BOOLEAN,
            "safeguardingDetails" TEXT,
            "disciplinaryActions" BOOLEAN,
            "disciplinaryDetails" TEXT,
            "suitableForVulnerableAdults" TEXT,
            "overallRecommendation" TEXT,
            "additionalComments" TEXT,
            "refereeSignature" TEXT,
            "refereeConfirmDate" TEXT,
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL
        );
    `);

    // Staff
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "Staff" (
            "id" TEXT PRIMARY KEY,
            "applicationId" TEXT UNIQUE NOT NULL,
            "staffNumber" TEXT UNIQUE NOT NULL,
            "title" TEXT NOT NULL,
            "firstName" TEXT NOT NULL,
            "lastName" TEXT NOT NULL,
            "dateOfBirth" TEXT NOT NULL,
            "nationality" TEXT NOT NULL,
            "email" TEXT NOT NULL,
            "phone" TEXT NOT NULL,
            "address" TEXT NOT NULL,
            "city" TEXT NOT NULL,
            "postcode" TEXT NOT NULL,
            "emergencyContact" TEXT,
            "niNumber" TEXT,
            "role" TEXT NOT NULL,
            "contractType" TEXT NOT NULL DEFAULT 'permanent',
            "weeklyHours" TEXT,
            "startDate" TEXT,
            "probationEndDate" TEXT,
            "status" TEXT NOT NULL DEFAULT 'onboarding',
            "rightToWork" BOOLEAN NOT NULL DEFAULT false,
            "rightToWorkType" TEXT,
            "rightToWorkVerified" BOOLEAN NOT NULL DEFAULT false,
            "rightToWorkExpiry" TEXT,
            "pvgMember" BOOLEAN NOT NULL DEFAULT false,
            "pvgMembershipNumber" TEXT,
            "pvgVerified" BOOLEAN NOT NULL DEFAULT false,
            "pvgVerifiedDate" TEXT,
            "ssscRegistered" BOOLEAN NOT NULL DEFAULT false,
            "ssscNumber" TEXT,
            "ssscVerified" BOOLEAN NOT NULL DEFAULT false,
            "ssscExpiryDate" TEXT,
            "nmcRegistered" BOOLEAN NOT NULL DEFAULT false,
            "nmcPinNumber" TEXT,
            "hasDrivingLicense" BOOLEAN NOT NULL DEFAULT false,
            "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
            "onboardingChecklist" TEXT,
            "atsScore" INTEGER NOT NULL DEFAULT 0,
            "atsResult" TEXT NOT NULL DEFAULT 'pass',
            "isManager" BOOLEAN NOT NULL DEFAULT false,
            "isDeputyManager" BOOLEAN NOT NULL DEFAULT false,
            "isCareCoordinator" BOOLEAN NOT NULL DEFAULT false,
            "isOperationalManager" BOOLEAN NOT NULL DEFAULT false,
            "isAccountant" BOOLEAN NOT NULL DEFAULT false,
            "isHrAdmin" BOOLEAN NOT NULL DEFAULT false,
            "weekdayRate" DOUBLE PRECISION,
            "eveningRate" DOUBLE PRECISION,
            "weekendRate" DOUBLE PRECISION,
            "bankHolidayRate" DOUBLE PRECISION,
            "sleepInRate" DOUBLE PRECISION,
            "mileageRate" DOUBLE PRECISION,
            "adminNotes" TEXT,
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL
        );
    `);

    // StaffDocument
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "StaffDocument" (
            "id" TEXT PRIMARY KEY,
            "staffId" TEXT NOT NULL,
            "category" TEXT NOT NULL,
            "type" TEXT NOT NULL,
            "name" TEXT NOT NULL,
            "fileName" TEXT NOT NULL,
            "filePath" TEXT NOT NULL,
            "fileSize" INTEGER NOT NULL DEFAULT 0,
            "mimeType" TEXT,
            "expiryDate" TEXT,
            "verified" BOOLEAN NOT NULL DEFAULT false,
            "verifiedBy" TEXT,
            "verifiedAt" TIMESTAMP(3),
            "notes" TEXT,
            "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL,
            CONSTRAINT "StaffDocument_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE CASCADE
        );
    `);

    console.log("Adding indexes...");
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "ContactEnquiry_status_idx" ON "ContactEnquiry"("status")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "ReferenceRequest_applicationId_idx" ON "ReferenceRequest"("applicationId")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "ReferenceRequest_status_idx" ON "ReferenceRequest"("status")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "Staff_email_idx" ON "Staff"("email")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "Staff_status_idx" ON "Staff"("status")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "StaffDocument_staffId_idx" ON "StaffDocument"("staffId")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "StaffDocument_category_idx" ON "StaffDocument"("category")');

    console.log("Recruitment schema corrections applied successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
