// Runs the website on http://localhost:3001 against the Preview API, so localhost shows exactly the data that Preview shows.
// Anything done here is written to the Preview database: sign in with the demo accounts only.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PREVIEW_API = 'https://hiring-api-preview.bstalent7.workers.dev';
const web = fileURLToPath(new URL('../apps/web', import.meta.url));
const port = process.env.PORT ?? '3001';
const child = spawn('pnpm', ['exec', 'next', 'dev', '-p', port, '-H', '127.0.0.1'], {
  cwd: web,
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, API_URL: process.env.API_URL ?? PREVIEW_API },
});
child.on('exit', (code) => process.exit(code ?? 0));
