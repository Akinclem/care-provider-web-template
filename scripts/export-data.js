const { PrismaClient } = require("../generated/prisma");
const { writeFileSync } = require("fs");
const { join } = require("path");

const prisma = new PrismaClient();

async function exportData() {
  console.log("Starting SQLite data export...");

  try {
    await prisma.$connect();
    console.log("Connected to Prisma database.");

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

    const chatConversations = await prisma.chatConversation.findMany();
    console.log(`- Exported ${chatConversations.length} Chat Conversations`);

    const chatMessages = await prisma.chatMessage.findMany();
    console.log(`- Exported ${chatMessages.length} Chat Messages`);

    const exportPayload = {
      applications,
      reviews,
      messages,
      staff,
      staffDocs,
      references,
      blogPosts,
      chatConversations,
      chatMessages
    };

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
