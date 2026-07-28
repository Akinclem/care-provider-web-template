import { PrismaClient } from '../generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '../.env') });

neonConfig.webSocketConstructor = ws;

const required = (key: string) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing ${key}`);
  }
  return value;
};

async function seed() {
  const connectionString = process.env.DATABASE_URL!;
  const adapter = new PrismaNeon({ connectionString });
  const prisma = new PrismaClient({ adapter });

  const admins = [
    {
      email: 'manager@carebusiness.co.uk',
      name: 'Service Manager',
      role: 'SERVICE_MANAGER',
      password: required('ADMIN_PW_SERVICE_MANAGER'),
    },
    {
      email: 'deputy@carebusiness.co.uk',
      name: 'Deputy Manager',
      role: 'DEPUTY_MANAGER',
      password: required('ADMIN_PW_DEPUTY_MANAGER'),
    },
    {
      email: 'coordinator@carebusiness.co.uk',
      name: 'Care Coordinator',
      role: 'CARE_COORDINATOR',
      password: required('ADMIN_PW_CARE_COORDINATOR'),
    },
    {
      email: 'qa@carebusiness.co.uk',
      name: 'QA Manager',
      role: 'QA_MANAGER',
      password: required('ADMIN_PW_QA_MANAGER'),
    },
  ];

  console.log('Seeding admin users...');

  for (const admin of admins) {
    const passwordHash = await bcrypt.hash(admin.password, 10);
    
    await prisma.adminUser.upsert({
      where: { email: admin.email },
      update: {
        name: admin.name,
        role: admin.role,
        passwordHash,
      },
      create: {
        email: admin.email,
        name: admin.name,
        role: admin.role,
        passwordHash,
      },
    });
    console.log(`- Created/Updated admin: ${admin.email} (${admin.role})`);
  }

  console.log('Admin seeding complete.');
  await prisma.$disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
