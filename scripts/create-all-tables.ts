import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Creating Recruitment app tables...");

    // JobApplication
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "JobApplication" (
            "id" TEXT NOT NULL,
            "firstName" TEXT NOT NULL,
            "lastName" TEXT NOT NULL,
            "email" TEXT NOT NULL,
            "phone" TEXT NOT NULL,
            "position" TEXT NOT NULL,
            "status" TEXT NOT NULL DEFAULT 'Applied',
            "cvUrl" TEXT,
            "coverLetterUrl" TEXT,
            "additionalDocs" TEXT[],
            "notes" TEXT,
            "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL,
            "relevanceScore" INTEGER,
            "scoreExplanation" TEXT,
            CONSTRAINT "JobApplication_pkey" PRIMARY KEY ("id")
        );
    `);

    // Review
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "Review" (
            "id" TEXT NOT NULL,
            "author" TEXT NOT NULL,
            "role" TEXT NOT NULL,
            "content" TEXT NOT NULL,
            "rating" INTEGER NOT NULL,
            "status" TEXT NOT NULL DEFAULT 'Pending',
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL,
            CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
        );
    `);

    // Message
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "Message" (
            "id" TEXT NOT NULL,
            "name" TEXT NOT NULL,
            "email" TEXT NOT NULL,
            "subject" TEXT NOT NULL,
            "content" TEXT NOT NULL,
            "status" TEXT NOT NULL DEFAULT 'Unread',
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL,
            CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
        );
    `);

    // BlogPost
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "BlogPost" (
            "id" TEXT NOT NULL,
            "title" TEXT NOT NULL,
            "slug" TEXT NOT NULL,
            "content" TEXT NOT NULL,
            "excerpt" TEXT,
            "author" TEXT NOT NULL,
            "coverImage" TEXT,
            "published" BOOLEAN NOT NULL DEFAULT false,
            "publishedAt" TIMESTAMP(3),
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL,
            CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
        );
    `);

    // Reference
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "Reference" (
            "id" TEXT NOT NULL,
            "applicationId" TEXT NOT NULL,
            "refereeName" TEXT NOT NULL,
            "refereeEmail" TEXT NOT NULL,
            "relationship" TEXT NOT NULL,
            "token" TEXT NOT NULL,
            "status" TEXT NOT NULL DEFAULT 'Pending',
            "content" JSONB,
            "submittedAt" TIMESTAMP(3),
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP(3) NOT NULL,
            CONSTRAINT "Reference_pkey" PRIMARY KEY ("id")
        );
    `);

    console.log("Indexes creation...");
    await prisma.$executeRawUnsafe('CREATE UNIQUE INDEX IF NOT EXISTS "BlogPost_slug_key" ON "BlogPost"("slug")');
    await prisma.$executeRawUnsafe('CREATE UNIQUE INDEX IF NOT EXISTS "Reference_token_key" ON "Reference"("token")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "Reference_applicationId_idx" ON "Reference"("applicationId")');

    console.log("All tables created successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
