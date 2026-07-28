import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Use DIRECT_URL (port 5432) for migrations — pgBouncer (port 6543) doesn't support DDL
    // Runtime uses DATABASE_URL via prisma/schema.prisma datasource block
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
