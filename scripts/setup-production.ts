#!/usr/bin/env tsx
import path from "node:path";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import * as dotenv from "dotenv";
import bcrypt from "bcryptjs";

const envPath = path.join(process.cwd(), ".env");
if (fs.existsSync(envPath)) dotenv.config({ path: envPath });

type AdminSeed = { email?: string; name: string; role: string; password?: string };

async function main() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");

    console.log("Applying production database migrations...");
    const npx = process.platform === "win32" ? "npx.cmd" : "npx";
    const migration = spawnSync(npx, ["prisma", "migrate", "deploy"], { cwd: process.cwd(), env: process.env, stdio: "inherit" });
    if (migration.status !== 0) throw new Error("Prisma migration failed");

    const { prisma } = await import("../lib/prisma");
    const candidates: AdminSeed[] = [
        { email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME || "Super Admin", role: "SUPER_ADMIN", password: process.env.ADMIN_PASSWORD },
        { email: process.env.ADMIN_EMAIL_SERVICE_MANAGER, name: "Service Manager", role: "SERVICE_MANAGER", password: process.env.ADMIN_PW_SERVICE_MANAGER },
        { email: process.env.ADMIN_EMAIL_DEPUTY_MANAGER, name: "Deputy Manager", role: "DEPUTY_MANAGER", password: process.env.ADMIN_PW_DEPUTY_MANAGER },
        { email: process.env.ADMIN_EMAIL_CARE_COORDINATOR, name: "Care Coordinator", role: "CARE_COORDINATOR", password: process.env.ADMIN_PW_CARE_COORDINATOR },
        { email: process.env.ADMIN_EMAIL_QA_MANAGER, name: "QA Manager", role: "QA_MANAGER", password: process.env.ADMIN_PW_QA_MANAGER },
    ];
    const admins = candidates.filter((admin): admin is Required<AdminSeed> => Boolean(admin.email && admin.password));

    for (const admin of admins) {
        if (admin.password.length < 10) throw new Error(`${admin.role} password must be at least 10 characters`);
        const passwordHash = await bcrypt.hash(admin.password, 12);
        await prisma.adminUser.upsert({
            where: { email: admin.email.trim().toLowerCase() },
            update: { name: admin.name, role: admin.role, passwordHash, active: true },
            create: { email: admin.email.trim().toLowerCase(), name: admin.name, role: admin.role, passwordHash, active: true },
        });
        console.log(`Configured ${admin.role}`);
    }

    const adminCount = await prisma.adminUser.count();
    await prisma.$disconnect();
    console.log(`Production setup complete. Active account table contains ${adminCount} record(s).`);
}

main().catch((error) => {
    console.error("Production setup failed:", error instanceof Error ? error.message : "unknown error");
    process.exitCode = 1;
});
