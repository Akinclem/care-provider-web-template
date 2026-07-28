#!/usr/bin/env node
/**
 * Seed Admin Users - Neon Direct Connection
 * 
 * Uses neon serverless adapter to directly seed admin users to Supabase.
 * 
 * Usage:
 *   node scripts/seed-admins-neon.cjs
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { neon } = require('@neondatabase/serverless');

const DATABASE_URL = process.env.DATABASE_URL;
const required = (key) => {
    const value = process.env[key];
    if (!value) {
        console.error(`❌ Missing ${key} environment variable`);
        process.exit(1);
    }
    return value;
};

if (!DATABASE_URL) {
    console.error('❌ Missing DATABASE_URL environment variable');
    process.exit(1);
}

if (!process.env.FALLBACK_ADMIN_PASSWORD) {
    console.error('❌ Missing FALLBACK_ADMIN_PASSWORD environment variable');
    process.exit(1);
}

const sql = neon(DATABASE_URL);

const admins = [
    {
        email: 'Manager Name.akinnubi@carebusiness.com',
        name: 'Manager Name Akinnubi',
        role: 'SUPER_ADMIN',
        password: process.env.FALLBACK_ADMIN_PASSWORD,
    },
    {
        email: 'manager@carebusiness.co.uk',
        name: 'Service Manager',
        role: 'SERVICE_MANAGER',
        password: required('ADMIN_PASSWORD'),
    },
    {
        email: 'deputy@carebusiness.co.uk',
        name: 'Deputy Manager',
        role: 'DEPUTY_MANAGER',
        password: required('ADMIN_PW_DEPUTY_MANAGER'),
    },
    {
        email: 'coordinator@carebusiness.co.uk',
        name: 'Care Coordinator',
        role: 'CARE_COORDINATOR',
        password: required('ADMIN_PW_CARE_COORDINATOR'),
    },
    {
        email: 'qa@carebusiness.co.uk',
        name: 'QA Manager',
        role: 'QA_MANAGER',
        password: required('ADMIN_PW_QA_MANAGER'),
    },
];

async function main() {
    console.log('🚀 Seeding admin users via Neon...\n');

    // Test connection
    try {
        await sql`SELECT 1`;
        console.log('✅ Connected to Supabase\n');
    } catch (err) {
        console.error('❌ Connection failed:', err.message);
        process.exit(1);
    }

    // Check if table exists
    try {
        await sql`SELECT COUNT(*) FROM "AdminUser"`;
        console.log('✅ AdminUser table exists\n');
    } catch (err) {
        console.error('❌ AdminUser table not found. Run migrations first:');
        console.error('   npx prisma migrate deploy\n');
        process.exit(1);
    }

    // Seed users
    console.log('👤 Seeding admin users...\n');

    let count = 0;
    for (const admin of admins) {
        try {
            const hash = await bcrypt.hash(admin.password, 10);
            const id = crypto.randomBytes(12).toString('hex');

            await sql`
        INSERT INTO "AdminUser" (id, email, name, role, "passwordHash", active, "createdAt", "updatedAt")
        VALUES (${id}, ${admin.email}, ${admin.name}, ${admin.role}, ${hash}, true, NOW(), NOW())
        ON CONFLICT (email) DO UPDATE
          SET name = EXCLUDED.name,
              role = EXCLUDED.role,
              "passwordHash" = EXCLUDED."passwordHash",
              active = true,
              "updatedAt" = NOW()
      `;

            console.log(`✅ ${admin.email}`);
            console.log(`   Role: ${admin.role}`);
            console.log(`   Password: ${admin.password}\n`);
            count++;
        } catch (err) {
            console.error(`❌ Failed for ${admin.email}:`, err.message);
        }
    }

    console.log(`\n✨ Seeded ${count}/${admins.length} users\n`);

    if (count === admins.length) {
        console.log('📋 Set these Netlify environment variables:');
        console.log('   DATABASE_URL');
        console.log('   DIRECT_URL');
        console.log('   ADMIN_SESSION_SECRET');
        console.log('   FALLBACK_ADMIN_PASSWORD');
        console.log('   RESEND_API_KEY');
        console.log('   ANTHROPIC_API_KEY');
        console.log('   CRON_SECRET');
        console.log('   REFERENCE_TOKEN_SECRET\n');
        console.log('Then redeploy and test:\n');
        console.log('Email: Manager Name.akinnubi@carebusiness.com');
        console.log('Password: use the value from FALLBACK_ADMIN_PASSWORD\n');
    }
}

main().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});
