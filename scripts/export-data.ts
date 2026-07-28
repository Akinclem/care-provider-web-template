import { prisma } from "../lib/prisma";
import { writeFileSync } from "fs";
import { join } from "path";

async function exportData() {
  console.log("Starting SQLite data export...");

  try {
    // Check if the SQLite database is reachable
    await prisma.$connect();
    console.log("Connected to Prisma database.");

    // Fetch all tables
    const applications = await prisma.jobApplication.findMany();
    console.log(`- Exported ${applications.length} Job Applications`);

    const reviews = await prisma.review.findMany();
    console.log(`- Exported ${reviews.length} Reviews`);

    const messages = await prisma.contactEnquiry.findMany();
    console.log(`- Exported ${messages.length} Contact Messages`);

    const staff = await prisma.staff.findMany();
    console.log(`- Exported ${staff.length} Staff Records`);

    const staffDocs = await prisma.staffDocument.findMany();
    console.log(`- Exported ${staffDocs.length} Staff Documents`);

    const references = await prisma.referenceRequest.findMany();
    console.log(`- Exported ${references.length} Reference Requests`);

    const blogPosts = await prisma.blogPost.findMany();
    console.log(`- Exported ${blogPosts.length} Blog Posts`);

    // Compile into a single JSON object
    const exportPayload = {
      applications,
      reviews,
      messages,
      staff,
      staffDocs,
      references,
      blogPosts
    };

    // Save to file
    const outputPath = join(process.cwd(), "exported-sqlite-data.json");
    writeFileSync(outputPath, JSON.stringify(exportPayload, null, 2), "utf-8");

    console.log(`\n✅ Successfully exported all data to ${outputPath}`);
    console.log("You may now safely delete SQLite and migrate to PostgreSQL.");

  } catch (error) {
    console.error("Error exporting data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

exportData();
