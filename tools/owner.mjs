// npm run owner: prints a link that works once, for two days. Opened while logged in, it lets that account see /stats.
import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
const key = crypto.randomBytes(18).toString('base64url'), T = process.argv[2] === 'dev' ? 'gmp_dev' : 'gmp', sql = neon(process.env.DATABASE_URL);
await sql.query(`create table if not exists ${T}_secret (name text primary key, value jsonb not null)`);
await sql.query(`insert into ${T}_secret (name, value) values ('claim', $1::jsonb) on conflict (name) do update set value = excluded.value`, [JSON.stringify({ hash: crypto.createHash('sha256').update(key).digest('hex'), until: Date.now() + 2 * 86_400_000 })]);
console.log(`${T === 'gmp' ? 'https://gmpboard.vercel.app' : 'http://localhost:3055'}/stats#key=${key}`);
