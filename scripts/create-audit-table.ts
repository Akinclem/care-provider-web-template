import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Creating AuditLog table...");
    await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "AuditLog" (
            "id" TEXT NOT NULL,
            "userId" TEXT NOT NULL,
            "userName" TEXT NOT NULL,
            "userRole" TEXT NOT NULL,
            "action" TEXT NOT NULL,
            "entityType" TEXT NOT NULL,
            "entityId" TEXT,
            "details" TEXT,
            "ipAddress" TEXT,
            "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
        );
    `);
    
    console.log("Creating indexes for AuditLog...");
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "AuditLog_userId_idx" ON "AuditLog"("userId")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "AuditLog_action_idx" ON "AuditLog"("action")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "AuditLog_entityType_idx" ON "AuditLog"("entityType")');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "AuditLog_createdAt_idx" ON "AuditLog"("createdAt")');

    console.log("AuditLog table created successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
