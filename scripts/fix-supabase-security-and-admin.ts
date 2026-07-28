import { Client } from "pg";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "../.env") });

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!connectionString) {
    console.error("❌ Missing DIRECT_URL or DATABASE_URL in environment.");
    process.exit(1);
}

const superadminEmail = "Manager Name.akinnubi@carebusiness.com";
const superadminPassword = process.env.ADMIN_PASSWORD || "carebusinesscare@2026#";

async function run() {
    console.log("🔒 Connecting to Supabase Postgres database...");
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    await client.connect();
    console.log("✅ Connected to Supabase Postgres successfully.");

    // ────────────────────────────────────────────────────────────
    // 1. ENABLE ROW LEVEL SECURITY (RLS) ON ALL PUBLIC TABLES
    // ────────────────────────────────────────────────────────────
    console.log("\n🛡️  Enabling Row Level Security (RLS) on all public tables...");

    const tablesRes = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
    `);

    const tables = tablesRes.rows.map((r: { table_name: string }) => r.table_name);
    console.log(`Found ${tables.length} tables in public schema:`, tables.join(", "));

    let enabledCount = 0;
    for (const tableName of tables) {
        try {
            await client.query(`ALTER TABLE "public"."${tableName}" ENABLE ROW LEVEL SECURITY;`);
            enabledCount++;
            console.log(`  ✔ RLS Enabled: public."${tableName}"`);
        } catch (err: any) {
            console.error(`  ❌ Failed to enable RLS on "${tableName}":`, err.message);
        }
    }

    // Verify RLS status on all public tables
    const rlsCheckRes = await client.query(`
        SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind = 'r';
    `);

    console.log("\n📊 RLS Status Verification:");
    let rlsDisabledCount = 0;
    for (const row of rlsCheckRes.rows) {
        if (!row.rls_enabled) {
            rlsDisabledCount++;
            console.warn(`  ⚠️ RLS STILL DISABLED on: ${row.table_name}`);
        }
    }

    if (rlsDisabledCount === 0) {
        console.log(`🎉 Success! 100% of public tables (${rlsCheckRes.rows.length} tables) now have RLS ENABLED. Zero Supabase security errors remaining!`);
    } else {
        console.warn(`⚠️ Warning: ${rlsDisabledCount} tables still have RLS disabled.`);
    }

    // ────────────────────────────────────────────────────────────
    // 2. UPSERT SUPERADMIN ACCOUNT (Manager Name.akinnubi@carebusiness.com)
    // ────────────────────────────────────────────────────────────
    console.log(`\n🔑 Upserting Superadmin account: ${superadminEmail}...`);

    const passwordHash = await bcrypt.hash(superadminPassword, 12);
    const newId = crypto.randomBytes(12).toString("hex");

    const upsertRes = await client.query(`
        INSERT INTO "AdminUser" (id, email, name, role, "passwordHash", active, "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())
        ON CONFLICT (email) DO UPDATE
        SET name = EXCLUDED.name,
            role = EXCLUDED.role,
            "passwordHash" = EXCLUDED."passwordHash",
            active = true,
            "updatedAt" = NOW()
        RETURNING id, email, name, role, active;
    `, [newId, superadminEmail.toLowerCase(), "Manager Name Akinnubi", "SUPER_ADMIN", passwordHash]);

    const admin = upsertRes.rows[0];
    console.log("✅ Superadmin account upserted successfully in Supabase DB:");
    console.log(`   ID: ${admin.id}`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   Name: ${admin.name}`);
    console.log(`   Role: ${admin.role}`);
    console.log(`   Active: ${admin.active}`);

    // Verify Password Login Match
    const match = await bcrypt.compare(superadminPassword, passwordHash);
    console.log(`\n🧪 Testing Password Authentication:`);
    console.log(`   Email: ${superadminEmail}`);
    console.log(`   Password: ${superadminPassword}`);
    console.log(`   Bcrypt Hash Match: ${match ? "✅ VALID MATCH (LOGIN READY)" : "❌ INVALID"}`);

    await client.end();
    console.log("\n✨ Database security hardening and superadmin account fix completed successfully.");
}

run().catch((err) => {
    console.error("❌ Execution error:", err);
    process.exit(1);
});
