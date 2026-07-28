import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    const email = "Manager Name.akinnubi@carebusiness.com";
    const password = process.env.FALLBACK_ADMIN_PASSWORD;

    if (!password) {
        throw new Error("Missing FALLBACK_ADMIN_PASSWORD.");
    }
    
    console.log(`Configuring admin account in Supabase for: ${email}...`);

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const admin = await prisma.adminUser.upsert({
        where: { email },
        update: { 
            passwordHash,
            active: true,
            role: "SUPER_ADMIN"
        },
        create: {
            email,
            name: "Manager Name Akinnubi",
            role: "SUPER_ADMIN",
            passwordHash,
            active: true
        }
    });

    console.log("✅ Admin user configured successfully in Supabase!");
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
    console.log(`Status: ${admin.active ? 'Active' : 'Inactive'}`);
}

main()
    .catch((e) => {
        console.error("❌ Error configuring admin user:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
