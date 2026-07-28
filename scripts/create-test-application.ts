import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Creating test 'Offered' application...");
    
    await prisma.jobApplication.create({
        data: {
            role: "Care Assistant",
            status: "OFFERED",
            title: "Mr",
            firstName: "Test",
            lastName: "Applicant",
            dateOfBirth: "1990-01-01",
            nationality: "British",
            email: "test@example.com",
            phone: "01234567890",
            address: "123 Test Street",
            city: "Edinburgh",
            postcode: "EH1 1AA",
            rightToWork: true,
            pvgMember: true,
            ssscRegistered: true,
            declarationSigned: true,
            gdprConsent: true,
            updatedAt: new Date(),
        }
    });

    console.log("Test application created successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
