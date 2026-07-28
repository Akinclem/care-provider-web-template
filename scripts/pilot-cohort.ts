import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
    console.log("Seeding pilot cohort of synthetic applicants...");

    // Create a few candidates in different stages
    const candidates = [
        {
            role: "Care Assistant",
            status: "SUBMITTED",
            title: "Mr",
            firstName: "Synthetic",
            lastName: "Applicant 1",
            dateOfBirth: "1990-01-01",
            nationality: "British",
            email: "synth1@carebusiness.test",
            phone: "07700900001",
            address: "1 Test Lane",
            city: "Testville",
            postcode: "TE1 1ST",
            rightToWork: true,
            atsScore: 85,
            atsResult: "PASS"
        },
        {
            role: "Registered Nurse",
            status: "SCREENING",
            title: "Ms",
            firstName: "Synthetic",
            lastName: "Applicant 2",
            dateOfBirth: "1985-05-15",
            nationality: "British",
            email: "synth2@carebusiness.test",
            phone: "07700900002",
            address: "2 Test Avenue",
            city: "Testville",
            postcode: "TE1 2ND",
            rightToWork: true,
            pvgMember: true,
            nmcRegistered: true,
            atsScore: 95,
            atsResult: "PASS"
        },
        {
            role: "Support Worker",
            status: "SHORTLISTED",
            title: "Mx",
            firstName: "Synthetic",
            lastName: "Applicant 3",
            dateOfBirth: "1995-10-20",
            nationality: "Irish",
            email: "synth3@carebusiness.test",
            phone: "07700900003",
            address: "3 Test Road",
            city: "Testville",
            postcode: "TE1 3RD",
            rightToWork: true,
            pvgMember: false,
            pvgWillingToApply: true,
            atsScore: 78,
            atsResult: "REVIEW"
        },
        {
            role: "Deputy Manager",
            status: "OFFERED",
            title: "Mrs",
            firstName: "Synthetic",
            lastName: "Applicant 4",
            dateOfBirth: "1980-03-30",
            nationality: "British",
            email: "synth4@carebusiness.test",
            phone: "07700900004",
            address: "4 Test Close",
            city: "Testville",
            postcode: "TE1 4TH",
            rightToWork: true,
            pvgMember: true,
            ssscRegistered: true,
            atsScore: 92,
            atsResult: "PASS"
        }
    ];

    for (const data of candidates) {
        // Find if already exists
        const existing = await prisma.jobApplication.findFirst({
            where: { email: data.email }
        });

        if (existing) {
            await prisma.jobApplication.update({
                where: { id: existing.id },
                data: { status: data.status as any }
            });
        } else {
            await prisma.jobApplication.create({
                data: data as any,
            });
        }
        console.log(`- Seeded ${data.firstName} ${data.lastName} (${data.status})`);
    }

    console.log("Pilot cohort seeded successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
