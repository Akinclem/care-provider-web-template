import "dotenv/config";
import { defineConfig } from "prisma/config";

const migrationPath = process.env.REHEARSAL_MIGRATIONS_PATH;
if (!migrationPath) throw new Error("REHEARSAL_MIGRATIONS_PATH is required");

export default defineConfig({
  schema: "schema.prisma",
  migrations: { path: migrationPath },
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL },
});
