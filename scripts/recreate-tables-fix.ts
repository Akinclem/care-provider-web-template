import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Dropping and recreating tables with correct schema...");

    // Drop first
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS "Review" CASCADE');
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS "JobApplication" CASCADE');
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS "ReferenceRequest" CASCADE');

    console.log("Recreating JobApplication...");
    await prisma.$executeRawUnsafe(`
        CREATE TABLE "JobApplication" (
            "id" TEXT PRIMARY KEY,
            "role" TEXT NOT NULL,
            "status" TEXT NOT NULL DEFAULT 'new',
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
            "rightToWork" BOOLEAN NOT NULL DEFAULT false,
            "rightToWorkType" TEXT,
            "visaExpiryDate" TEXT,
            "shareCode" TEXT,
            "pvgMember" BOOLEAN NOT NULL DEFAULT false,
            "pvgWillingToApply" BOOLEAN NOT NULL DEFAULT false,
            "pvgMembershipNumber" TEXT,
            "pvgUpdateService" BOOLEAN NOT NULL DEFAULT false,
            "ssscRegistered" BOOLEAN NOT NULL DEFAULT false,
            "ssscNumber" TEXT,
            "ssscWillingToReg" BOOLEAN NOT NULL DEFAULT false,
            "nmcRegistered" BOOLEAN NOT NULL DEFAULT false,
            "nmcPinNumber" TEXT,
            "qualifications" TEXT,
            "yearsExperience" INTEGER NOT NULL DEFAULT 0,
            "experienceDetails" TEXT,
            "employmentHistory" TEXT,
            "references" TEXT,
            "hasDrivingLicense" BOOLEAN NOT NULL DEFAULT false,
            "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
            "availableDays" TEXT,
            "availableShifts" TEXT,
            "weeklyHours" TEXT,
            "earliestStartDate" TEXT,
            "fitForRole" BOOLEAN NOT NULL DEFAULT false,
            "healthConditions" TEXT,
            "coverLetter" TEXT,
            "cvFileName" TEXT,
            "cvFilePath" TEXT,
            "criminalConvictions" BOOLEAN NOT NULL DEFAULT false,
            "convictionDetails" TEXT,
            "gdprConsent" BOOLEAN NOT NULL DEFAULT false,
            "declarationSigned" BOOLEAN NOT NULL DEFAULT false,
            "dataRetentionConsent" BOOLEAN NOT NULL DEFAULT false,
            "atsScore" INTEGER NOT NULL DEFAULT 0,
            "atsResult" TEXT NOT NULL DEFAULT 'pending',
            "atsBreakdown" TEXT,
            "autoScreened" BOOLEAN NOT NULL DEFAULT false,
            "screeningNotes" TEXT,
            "interviewDate" TIMESTAMP(3),
            "interviewNotes" TEXT,
            "adminNotes" TEXT,
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL
        )
    `);

    console.log("Recreating Review...");
    await prisma.$executeRawUnsafe(`
        CREATE TABLE "Review" (
            "id" TEXT PRIMARY KEY,
            "reviewerName" TEXT NOT NULL,
            "relationship" TEXT NOT NULL,
            "rating" INTEGER NOT NULL,
            "title" TEXT,
            "content" TEXT NOT NULL,
            "approved" BOOLEAN NOT NULL DEFAULT false,
            "featured" BOOLEAN NOT NULL DEFAULT false,
            "adminReply" TEXT,
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL
        )
    `);

    console.log("Recreating ReferenceRequest...");
    await prisma.$executeRawUnsafe(`
        CREATE TABLE "ReferenceRequest" (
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
        )
    `);

    console.log("Adding missing indexes...");
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "JobApplication_email_idx" ON "JobApplication"("email")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "JobApplication_status_idx" ON "JobApplication"("status")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "Review_approved_idx" ON "Review"("approved")');

    console.log("Tables recreated successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
