#!/usr/bin/env tsx
/**
 * Seed Supabase with admin user + job listings
 * Uses pg adapter (works with Supabase pgBouncer / direct connection)
 *
 * Usage:
 *   npx tsx scripts/seed-supabase-data.ts
 */

import "dotenv/config";
import { PrismaClient } from "../generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
    console.error("❌ Missing DATABASE_URL or DIRECT_URL");
    process.exit(1);
}

const FALLBACK_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || process.env.FALLBACK_ADMIN_PASSWORD;
if (!FALLBACK_ADMIN_PASSWORD) {
    console.error("❌ Missing ADMIN_PASSWORD or FALLBACK_ADMIN_PASSWORD");
    process.exit(1);
}

const pool = new pg.Pool({ connectionString, ssl: { rejectUnauthorized: false } });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as any);

async function main() {
    console.log("🚀 Seeding Supabase database...\n");

    // ── 1. Test connection ───────────────────────────────────────────────────
    console.log("🔗 Testing connection...");
    await prisma.$queryRaw`SELECT 1`;
    console.log("✅ Connected\n");

    // ── 2. Admin user ────────────────────────────────────────────────────────
    console.log("👤 Seeding super admin...");
    const passwordHash = await bcrypt.hash(FALLBACK_ADMIN_PASSWORD!, 10);
    await prisma.adminUser.upsert({
        where: { email: "Manager Name.akinnubi@carebusiness.com" },
        update: { passwordHash, active: true, role: "SUPER_ADMIN" },
        create: {
            email: "Manager Name.akinnubi@carebusiness.com",
            name: "Manager Name Akinnubi",
            role: "SUPER_ADMIN",
            passwordHash,
            active: true,
        },
    });
    console.log("✅ Super admin seeded");
    console.log(`   Email: Manager Name.akinnubi@carebusiness.com`);
    console.log(`   Password: ${FALLBACK_ADMIN_PASSWORD}\n`);

    // ── 3. Job listings ──────────────────────────────────────────────────────
    console.log("💼 Seeding job listings...");

    const jobs = [
        {
            title: "Home Care Worker",
            slug: "home-care-worker",
            type: "Full-time / Part-time",
            location: "Scotland",
            description: `We are looking for compassionate and dedicated Home Care Workers to join our team at Care Business Group. You will provide person-centred care to clients in their own homes, supporting them with daily living activities, personal care, and companionship.

Key Responsibilities:
- Provide personal care support including bathing, dressing, and grooming
- Assist with meal preparation and medication prompting
- Support clients with mobility and physical activities
- Build meaningful relationships with clients and their families
- Complete accurate care records and reports
- Work collaboratively with the wider care team

What We Offer:
- Competitive hourly rates
- Paid travel time between calls
- Full induction and ongoing training
- Flexible working hours to suit your lifestyle
- Career development opportunities
- Supportive management team`,
            active: true,
            requiresSSSC: true,
            preferredQualifications: JSON.stringify([
                "SVQ Level 2 or 3 in Health and Social Care",
                "PVG Scheme membership (or willingness to apply)",
                "Full UK driving licence and access to own vehicle",
                "Previous care experience (desirable but not essential)",
            ]),
        },
        {
            title: "Senior Care Worker",
            slug: "senior-care-worker",
            type: "Full-time",
            location: "Scotland",
            description: `As a Senior Care Worker, you will lead and support a team of care workers while delivering high-quality care to our clients. You will play a key role in care planning, risk assessment, and ensuring compliance with regulatory requirements.

Key Responsibilities:
- Lead and supervise a team of care workers
- Develop, implement, and review care plans
- Conduct risk assessments and support planning
- Liaise with families, healthcare professionals, and external agencies
- Ensure compliance with Care Inspectorate standards
- Mentor and support junior team members

What We Offer:
- Enhanced hourly rate for senior role
- Leadership development programme
- SVQ funding opportunities
- Flexible working patterns
- Company mileage allowance`,
            active: true,
            requiresSSSC: true,
            preferredQualifications: JSON.stringify([
                "SVQ Level 3 in Health and Social Care (or working towards)",
                "Minimum 2 years experience in a care role",
                "PVG Scheme membership",
                "Full UK driving licence and access to own vehicle",
                "Strong communication and leadership skills",
            ]),
        },
        {
            title: "Live-In Carer",
            slug: "live-in-carer",
            type: "Live-In",
            location: "Scotland",
            description: `We are seeking experienced Live-In Carers to provide round-the-clock support to clients in their own homes. This is a rewarding role that allows you to make a real difference to someone's life while building a long-term relationship.

Key Responsibilities:
- Provide 24-hour live-in care and support
- Assist with personal care, medication, and daily activities
- Prepare meals and maintain a clean, safe home environment
- Provide companionship and emotional support
- Liaise with family members and healthcare professionals
- Maintain accurate daily care records

What We Offer:
- Competitive weekly rate
- Accommodation provided during placement
- Paid breaks and relief cover arrangements
- Full training and ongoing support
- Regular welfare checks from our care coordinators`,
            active: true,
            requiresSSSC: false,
            preferredQualifications: JSON.stringify([
                "Previous live-in care experience preferred",
                "PVG Scheme membership",
                "Excellent communication skills",
                "Patience, empathy, and a caring nature",
                "Ability to work independently",
            ]),
        },
    ];

    let seeded = 0;
    for (const job of jobs) {
        await prisma.jobListing.upsert({
            where: { slug: job.slug },
            update: {
                title: job.title,
                type: job.type,
                location: job.location,
                description: job.description,
                active: job.active,
                requiresSSSC: job.requiresSSSC,
                preferredQualifications: job.preferredQualifications,
            },
            create: job,
        });
        console.log(`✅ ${job.title}`);
        seeded++;
    }

    console.log(`\n✨ Done! Seeded ${seeded} job listings.\n`);
    console.log("📋 Next steps:");
    console.log("   1. Login at https://www.carebusiness.com/admin/login");
    console.log("      Email: Manager Name.akinnubi@carebusiness.com");
    console.log(`      Password: ${FALLBACK_ADMIN_PASSWORD}`);
    console.log("   2. Job listings will now appear on /careers");
    console.log("   3. Manage jobs via /admin/careers\n");
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e.message || e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
