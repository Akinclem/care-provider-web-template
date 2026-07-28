import { prisma } from "../lib/prisma";

async function main() {
  console.log("Testing database connection...");
  try {
    const count = await prisma.adminUser.count();
    console.log(`Connection successful! Found ${count} admin users.`);
  } catch (e) {
    console.error("Connection failed:", e);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
