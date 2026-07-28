import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    const tables: any[] = await prisma.$queryRaw`SELECT table_name::text FROM information_schema.tables WHERE table_schema = 'public'`;
    console.log("Tables in database:");
    tables.forEach(t => console.log(`- ${t.table_name}`));
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
