import { neon } from '@neondatabase/serverless';
import { config } from 'dotenv';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '../.env') });

const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
console.log('Testing connection to:', url?.split('@')[1]?.split('/')[0] ?? 'unknown host');

// Use pg for direct connection test
import pg from 'pg';
const { Client } = pg;

const client = new Client({ connectionString: url });

try {
  await client.connect();
  const res = await client.query('SELECT current_user, current_database()');
  console.log('✅ SUCCESS - Supabase DB Connected!');
  console.log('   User:', res.rows[0].current_user);
  console.log('   Database:', res.rows[0].current_database);
  await client.end();
} catch (e) {
  console.error('❌ FAIL:', e.message);
  process.exit(1);
}
