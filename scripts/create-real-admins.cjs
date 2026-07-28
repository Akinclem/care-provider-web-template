/**
 * One-off script: create the real CareBusiness admin accounts.
 * Run with:  node scripts/create-real-admins.cjs
 */

const bcrypt = require("bcryptjs");
const { neon } = require("@neondatabase/serverless");
const path = require("path");
const crypto = require("crypto");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const sql = neon(process.env.DATABASE_URL);

const required = (key) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing ${key}. Set it in .env before running this script.`);
  }
  return value;
};

const admins = [
  {
    email: "Manager Name.akinnubi@carebusiness.com",
    name: "Manager Name Akinnubi",
    role: "SUPER_ADMIN",
    password: required("FALLBACK_ADMIN_PASSWORD"),
  },
  {
    email: "admin@carebusiness.com",
    name: "Admin",
    role: "SERVICE_MANAGER",
    password: required("ADMIN_PASSWORD"),
  },
  {
    email: "info@carebusiness.com",
    name: "Info Desk",
    role: "CARE_COORDINATOR",
    password: required("INFO_ADMIN_PASSWORD"),
  },
  {
    email: "care@carebusiness.com",
    name: "Care Team",
    role: "DEPUTY_MANAGER",
    password: required("CARE_ADMIN_PASSWORD"),
  },
];

async function run() {
  console.log("Creating/updating real admin accounts...\n");

  for (const admin of admins) {
    const hash = await bcrypt.hash(admin.password, 12);
    const id = crypto.randomBytes(12).toString("hex");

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

    console.log(`✅  ${admin.email}  [${admin.role}]`);
    console.log(`    Password hash stored securely.\n`);
  }

  console.log("Done.");
}

run().catch((e) => { console.error(e); process.exit(1); });
