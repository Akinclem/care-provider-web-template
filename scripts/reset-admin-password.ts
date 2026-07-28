import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import ws from "ws";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    const email = "Manager Name.akinnubi@carebusiness.com";
    const newPassword = process.env.FALLBACK_ADMIN_PASSWORD;

    if (!newPassword) {
        throw new Error("Missing FALLBACK_ADMIN_PASSWORD.");
    }
    
    console.log(`Resetting password for ${email}...`);

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.adminUser.upsert({
        where: { email },
        update: { passwordHash },
        create: {
            email,
            name: "Manager Name Akinnubi",
            role: "SUPER_ADMIN",
            passwordHash,
            active: true
        }
    });

    console.log("Admin user configured successfully!");
    console.log(`Email: ${email}`);
    console.log(`New Password: ${newPassword}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
