// Creates (or resets the password of) one admin account in the Preview or Production database.
//   node scripts/create-admin.mjs --env=production --email=admin@wuzzafny.com --name="اسم الأدمن"
//   node scripts/create-admin.mjs --env=preview    --email=...                 --name=...
//   add --reset-password to set a new password for an admin that already exists
//   the password is random unless the ADMIN_PASSWORD environment variable is set (12 characters or more); it is never a command-line argument
// Run it in your own terminal, logged in to the Supabase CLI (`pnpm exec supabase login`). It checks the environment marker in
// the database before writing, so a wrong --env stops here. The password is generated here (long and random), written only to a
// file on your Desktop, never printed, and stored as the PBKDF2 hash the API verifies (apps/api/src/auth/password.ts).
// Role is senior_admin. Whether a TOTP code is also asked at login is the platform setting admin_totp_required.
import { spawnSync } from 'node:child_process';
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REFS = { preview: 'hcgkcjjtbtvclhrkmbyd', production: 'nuiuajidhndjrybxjtcn' };
const root = path.join(import.meta.dirname, '..');
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

const env = arg('env');
const email = arg('email')?.trim().toLowerCase();
const name = arg('name')?.trim() || 'مسؤول المنصة';
const reset = process.argv.includes('--reset-password');
if (!REFS[env] || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: node scripts/create-admin.mjs --env=preview|production --email=<address> [--name=<full name>] [--reset-password]');
  process.exit(2);
}

function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(password.normalize('NFKC'), salt, 100_000, 32, 'sha256');
  const b64 = (b) => b.toString('base64').replace(/=+$/, '');
  return `$pbkdf2-sha256$i=100000$${b64(salt)}$${b64(hash)}`;
}
function newPassword() {
  const abc = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(randomBytes(20), (b) => abc[b % abc.length]).join('') + '!7';
}
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

function query(sql, { write }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'create-admin-'));
  const file = path.join(dir, 'q.sql');
  fs.writeFileSync(file, sql);
  const res = spawnSync(
    'pnpm',
    ['exec', 'supabase', 'db', 'query', `--remote=${REFS[env]}`, '--agent', 'yes', ...(write ? ['--yes'] : ['--read-only']), '-f', file],
    { cwd: root, encoding: 'utf8', shell: true },
  );
  fs.rmSync(dir, { recursive: true, force: true });
  const text = `${res.stdout ?? ''}`;
  const from = text.indexOf('{');
  const to = text.lastIndexOf('}');
  if (res.status !== 0 || from < 0) throw new Error(`query failed: ${(res.stderr || text).slice(0, 600)}`);
  return JSON.parse(text.slice(from, to + 1)).rows ?? [];
}

const info = query(
  `SELECT (SELECT env FROM app.environment_marker LIMIT 1) AS marker,
          (SELECT id FROM app.admin_users WHERE email = ${q(email)}) AS admin_id,
          (SELECT value #>> '{}' FROM app.platform_settings WHERE key = 'admin_totp_required') AS totp_required;`,
  { write: false },
)[0];
if (info?.marker !== env) {
  console.error(`Refusing: the database marker says "${info?.marker}", but --env=${env}.`);
  process.exit(2);
}
if (info.admin_id && !reset) {
  console.error(`${email} already exists in ${env}. Add --reset-password to give it a new password.`);
  process.exit(1);
}

const chosen = process.env.ADMIN_PASSWORD;
if (chosen !== undefined && chosen.length < 12) {
  console.error('ADMIN_PASSWORD must be at least 12 characters.');
  process.exit(2);
}
const password = chosen ?? newPassword();
const id = info.admin_id ?? crypto.randomUUID();
query(
  [
    'BEGIN;',
    info.admin_id
      ? ''
      : `INSERT INTO app.admin_users(id, full_name, email, role) VALUES (${q(id)}, ${q(name)}, ${q(email)}, 'senior_admin');`,
    `INSERT INTO app.admin_credentials(admin_id, password_hash) VALUES (${q(id)}, ${q(hashPassword(password))})
       ON CONFLICT (admin_id) DO UPDATE SET password_hash = EXCLUDED.password_hash, password_changed_at = now(), failed_attempts = 0, locked_until = NULL;`,
    'COMMIT;',
  ].join('\n'),
  { write: true },
);

const out = path.join(os.homedir(), 'Desktop', `wuzzafny-admin-${env}.txt`);
if (!chosen) fs.writeFileSync(out, `${email}\n${password}\n`, { mode: 0o600 });
console.log(
  `${info.admin_id ? 'Password reset for' : 'Created'} ${email} in ${env}. ${chosen ? 'Sign in with the password you set.' : `Credentials are in ${out}`}`,
);
console.log(
  info.totp_required === 'true'
    ? 'Note: admin_totp_required is true, so this admin also needs a TOTP code, and none is set up yet.'
    : 'Login asks for email and password only (admin_totp_required is false).',
);
console.log('Sign in, then change the setting or password as you see fit, and delete the credentials file.');
