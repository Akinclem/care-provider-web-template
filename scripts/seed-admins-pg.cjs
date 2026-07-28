#!/usr/bin/env node
/**
 * Seed Admin Users - PostgreSQL Direct Connection
 * 
 * Uses pg driver to directly seed admin users to Supabase.
 * 
 * Usage:
 *   node scripts/seed-admins-pg.cjs
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { Client } = require('pg');

// Use DIRECT_URL for migrations/seeding (session pooler on port 5432)
// Use DATABASE_URL for runtime (transaction pooler on port 6543)
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const required = (key) => {
    const value = process.env[key];
    if (!value) {
        console.error(`❌ Missing ${key} environment variable`);
        process.exit(1);
    }
    return value;
};

if (!connectionString) {
    console.error('❌ Missing DIRECT_URL or DATABASE_URL environment variable');
    process.exit(1);
}

if (!process.env.FALLBACK_ADMIN_PASSWORD) {
    console.error('❌ Missing FALLBACK_ADMIN_PASSWORD environment variable');
    process.exit(1);
}

console.log(`🚀 Connecting to Supabase...\n`);
console.log(`Connection host: ${connectionString.includes('pooler') ? 'pooler' : 'direct'}\n`);

const client = new Client({
    connectionString,
    ssl: {
        rejectUnauthorized: false
    }
});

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
    try {
        await client.connect();
        console.log('✅ Connected to Supabase\n');

        // Check if table exists
        try {
            await client.query(`SELECT COUNT(*) FROM "AdminUser"`);
            console.log('✅ AdminUser table exists\n');
        } catch (err) {
            console.error('❌ AdminUser table not found');
            console.error('   Run migrations: npx prisma migrate deploy\n');
            await client.end();
            process.exit(1);
        }

        // Seed users
        console.log('👤 Seeding admin users...\n');

        let count = 0;
        for (const admin of admins) {
            try {
                const hash = await bcrypt.hash(admin.password, 10);
                const id = crypto.randomBytes(12).toString('hex');

                await client.query(
                    `INSERT INTO "AdminUser" (id, email, name, role, "passwordHash", active, "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())
           ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name,
               role = EXCLUDED.role,
               "passwordHash" = EXCLUDED."passwordHash",
               active = true,
               "updatedAt" = NOW()`,
                    [id, admin.email, admin.name, admin.role, hash]
                );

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
            console.log('✅ All admins created successfully!\n');
            console.log('📋 NEXT: Add environment variables to Netlify:\n');
            console.log('   Settings → Build & deploy → Environment');
            console.log('   Add these variables:\n');
            console.log('   DATABASE_URL = ' + connectionString.split('@')[1]?.substring(0, 40) + '...');
            console.log('   DIRECT_URL = ' + (process.env.DIRECT_URL || 'set from .env'));
            console.log('   ADMIN_SESSION_SECRET = ' + process.env.ADMIN_SESSION_SECRET?.substring(0, 20) + '...');
            console.log('   FALLBACK_ADMIN_PASSWORD');
            console.log('   RESEND_API_KEY = ' + process.env.RESEND_API_KEY?.substring(0, 20) + '...');
            console.log('   ANTHROPIC_API_KEY = ' + process.env.ANTHROPIC_API_KEY?.substring(0, 20) + '...');
            console.log('   CRON_SECRET, REFERENCE_TOKEN_SECRET\n');
            console.log('🚀 Then redeploy from Netlify dashboard\n');
            console.log('🧪 Test login:\n');
            console.log('   URL: https://www.carebusiness.com/admin/login');
            console.log('   Email: Manager Name.akinnubi@carebusiness.com');
            console.log('   Password: use the value from FALLBACK_ADMIN_PASSWORD\n');
        }

        await client.end();
    } catch (err) {
        console.error('❌ Error:', err.message);
        await client.end();
        process.exit(1);
    }
}

main();
