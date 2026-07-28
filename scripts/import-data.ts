import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function importData() {
  const inputPath = join(process.cwd(), "exported-sqlite-data.json");
  
  if (!existsSync(inputPath)) {
    console.error("No exported data found at", inputPath);
    return;
  }

  console.log("Starting data import into PostgreSQL...");

  try {
    const dataRaw = readFileSync(inputPath, "utf-8");
    const data = JSON.parse(dataRaw);
    
    await prisma.$connect();
    console.log("Connected to Neon PostgreSQL database.");

    if (data.applications?.length > 0) {
      console.log(`Importing ${data.applications.length} Job Applications...`);
      for (const app of data.applications) {
        await prisma.jobApplication.create({ data: app });
      }
    }

    if (data.reviews?.length > 0) {
      console.log(`Importing ${data.reviews.length} Reviews...`);
      for (const r of data.reviews) {
        await prisma.review.create({ data: r });
      }
    }

    if (data.messages?.length > 0) {
      console.log(`Importing ${data.messages.length} Contact Messages...`);
      for (const m of data.messages) {
        await prisma.contactEnquiry.create({ data: m });
      }
    }

    if (data.staff?.length > 0) {
      console.log(`Importing ${data.staff.length} Staff Records...`);
      for (const s of data.staff) {
        await prisma.staff.create({ data: s });
      }
    }

    if (data.staffDocs?.length > 0) {
      console.log(`Importing ${data.staffDocs.length} Staff Documents...`);
      for (const d of data.staffDocs) {
        await prisma.staffDocument.create({ data: d });
      }
    }

    if (data.references?.length > 0) {
      console.log(`Importing ${data.references.length} Reference Requests...`);
      for (const r of data.references) {
        await prisma.referenceRequest.create({ data: r });
      }
    }

    if (data.blogPosts?.length > 0) {
      console.log(`Importing ${data.blogPosts.length} Blog Posts...`);
      for (const b of data.blogPosts) {
        await prisma.blogPost.create({ data: b });
      }
    }

    if (data.chatConversations?.length > 0) {
      console.log(`Importing ${data.chatConversations.length} Chat Conversations...`);
      for (const c of data.chatConversations) {
        await prisma.chatConversation.create({ data: c });
      }
    }

    if (data.chatMessages?.length > 0) {
      console.log(`Importing ${data.chatMessages.length} Chat Messages...`);
      for (const m of data.chatMessages) {
        await prisma.chatMessage.create({ data: m });
      }
    }

    console.log("\n✅ Successfully imported all data into PostgreSQL!");
  } catch (error) {
    console.error("Error importing data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

importData();
