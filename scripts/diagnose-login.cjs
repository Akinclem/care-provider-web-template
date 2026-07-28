// Diagnostic: reads the admin user and tests bcrypt directly
const { PrismaClient } = require("../generated/prisma");
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const testPassword = process.env.DEBUG_LOGIN_CHECK_PASSWORD || process.env.FALLBACK_ADMIN_PASSWORD;
const targetEmail = "Manager Name.akinnubi@carebusiness.com";

if (!testPassword) {
  throw new Error("Missing DEBUG_LOGIN_CHECK_PASSWORD or FALLBACK_ADMIN_PASSWORD.");
}

async function run(label, connectionString) {
  console.log(`\n──── Testing: ${label} ────`);
  console.log(`URL: ${connectionString?.substring(0, 60)}...`);
  const pool = new pg.Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const admin = await prisma.adminUser.findUnique({ where: { email: targetEmail } });

    if (!admin) {
      console.log("❌ User NOT found in this database");
      return;
    }

    console.log(`✅ User found!`);
    console.log(`   ID:     ${admin.id}`);
    console.log(`   Role:   ${admin.role}`);
    console.log(`   Active: ${admin.active}`);
    console.log(`   Hash:   ${admin.passwordHash?.substring(0, 20)}...`);

    const match = await bcrypt.compare(testPassword, admin.passwordHash);
    console.log(`   Password "${testPassword}" matches: ${match ? "✅ YES" : "❌ NO"}`);

    if (!match) {
      console.log("\n   → Resetting password now...");
      const newHash = await bcrypt.hash(testPassword, 12);
      await prisma.adminUser.update({
        where: { id: admin.id },
        data: { passwordHash: newHash, active: true, role: "SUPER_ADMIN" },
      });
      console.log("   → ✅ Password reset in this database!");
    }
  } catch (e) {
    console.log(`   ❌ Error: ${e.message}`);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

async function main() {
  // Test both URLs — the app at runtime uses DATABASE_URL
  await run("DATABASE_URL (transaction pooler)", process.env.DATABASE_URL);
  await run("DIRECT_URL (session pooler)", process.env.DIRECT_URL);
  console.log("\n── Done ──\n");
}

main().catch(e => { console.error(e); process.exit(1); });
