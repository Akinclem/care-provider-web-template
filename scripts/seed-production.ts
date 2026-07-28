#!/usr/bin/env tsx
import "dotenv/config";
import bcrypt from "bcryptjs";

const required = (key: string): string => {
    const value = process.env[key]?.trim();
    if (!value) throw new Error(`${key} is required`);
    return value;
};

async function main() {
    required("DATABASE_URL");
    const { prisma } = await import("../lib/prisma");
    const admins = [
        { email: required("ADMIN_EMAIL"), name: process.env.ADMIN_NAME || "Super Admin", role: "SUPER_ADMIN", password: required("ADMIN_PASSWORD") },
        { email: required("ADMIN_EMAIL_SERVICE_MANAGER"), name: "Service Manager", role: "SERVICE_MANAGER", password: required("ADMIN_PW_SERVICE_MANAGER") },
        { email: required("ADMIN_EMAIL_DEPUTY_MANAGER"), name: "Deputy Manager", role: "DEPUTY_MANAGER", password: required("ADMIN_PW_DEPUTY_MANAGER") },
        { email: required("ADMIN_EMAIL_CARE_COORDINATOR"), name: "Care Coordinator", role: "CARE_COORDINATOR", password: required("ADMIN_PW_CARE_COORDINATOR") },
        { email: required("ADMIN_EMAIL_QA_MANAGER"), name: "QA Manager", role: "QA_MANAGER", password: required("ADMIN_PW_QA_MANAGER") },
    ];
    for (const admin of admins) {
        if (admin.password.length < 10) throw new Error(`${admin.role} password must be at least 10 characters`);
        const passwordHash = await bcrypt.hash(admin.password, 12);
        const email = admin.email.toLowerCase();
        await prisma.adminUser.upsert({
            where: { email },
            update: { name: admin.name, role: admin.role, passwordHash, active: true },
            create: { email, name: admin.name, role: admin.role, passwordHash, active: true },
        });
        console.log(`Configured ${admin.role}`);
    }
    await prisma.$disconnect();
}

main().catch((error) => {
    console.error("Admin seed failed:", error instanceof Error ? error.message : "unknown error");
    process.exitCode = 1;
});
