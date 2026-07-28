import { prisma } from "../lib/prisma";
import { ROLE_DEFINITIONS } from "../lib/ats";

async function main() {
  console.log("Seeding job listings from lib/ats.ts...");

  for (const [slug, role] of Object.entries(ROLE_DEFINITIONS)) {
    console.log(`- Migrating ${role.title}...`);
    
    await prisma.jobListing.upsert({
      where: { slug },
      update: {
        title: role.title,
        type: role.type,
        location: role.location,
        description: role.desc,
        requiresSSSC: role.requiresSSSC,
        preferredQualifications: JSON.stringify(role.preferredQualifications),
        active: true,
      },
      create: {
        slug,
        title: role.title,
        type: role.type,
        location: role.location,
        description: role.desc,
        requiresSSSC: role.requiresSSSC,
        preferredQualifications: JSON.stringify(role.preferredQualifications),
        active: true,
      },
    });
  }

  console.log("Migration complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
