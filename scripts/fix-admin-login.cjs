const { PrismaClient } = require("../generated/prisma");
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = "Manager Name.akinnubi@carebusiness.com";
  const newPassword = process.env.FALLBACK_ADMIN_PASSWORD;

  if (!newPassword) {
    throw new Error("Missing FALLBACK_ADMIN_PASSWORD.");
  }

  console.log(`\nResetting admin password for: ${email}`);

  const passwordHash = await bcrypt.hash(newPassword, 12);

  const result = await prisma.adminUser.upsert({
    where: { email },
    update: {
      passwordHash,
      active: true,
      role: "SUPER_ADMIN",
      name: "Manager Name Akinnubi",
    },
    create: {
      email,
      name: "Manager Name Akinnubi",
      role: "SUPER_ADMIN",
      passwordHash,
      active: true,
    },
  });

  console.log(`\n✅ Admin user ready!`);
  console.log(`   ID:       ${result.id}`);
  console.log(`   Email:    ${result.email}`);
  console.log(`   Role:     ${result.role}`);
  console.log(`   Active:   ${result.active}`);
  console.log(`   Password hash stored securely.\n`);
}

main()
  .catch((e) => {
    console.error("❌ Error:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
