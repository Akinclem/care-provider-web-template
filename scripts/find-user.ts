import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    const email = "Manager Name.akinnubi@carebusiness.com";
    console.log(`Searching for ${email} in 'users' table...`);

    // We use raw query because Prisma client might not match the database right now
    const users: any[] = await prisma.$queryRaw`SELECT * FROM "users" WHERE email = ${email}`;
    
    if (users.length > 0) {
        console.log("User found in 'users' table!");
        console.log(users[0]);
    } else {
        console.log("User not found in 'users' table.");
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
