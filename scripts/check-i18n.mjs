// Fails when a text passed to t('…') in the web app has no English entry in apps/web/lib/i18n/en.ts, so a page can
// never ship half-translated by mistake. The label tables that pages translate at the call site are checked too.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const web = join(process.cwd(), 'apps', 'web');
const dictFile = join(web, 'lib', 'i18n', 'en.ts');
const have = new Set();
// Prettier leaves a one-word key unquoted, so a key is either quoted or a bare word.
for (const m of readFileSync(dictFile, 'utf8').matchAll(/^\s*(?:(['"])((?:\\.|(?!\1).)*)\1|([^\s'":/]+))\s*:/gm)) {
  have.add(m[3] ?? m[2].replace(/\\(['"\\])/g, '$1'));
}

function* files(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (n === 'node_modules' || n === '.next' || n === 'e2e') continue;
    if (statSync(p).isDirectory()) yield* files(p);
    // The country list carries its own English names, so it does not go through the dictionary.
    else if (/\.tsx?$/.test(n) && p !== dictFile && n !== 'phone-countries.ts') yield p;
  }
}

const missing = new Map();
const need = (text, where) => {
  if (!/[\u0621-\u064A]/.test(text)) return;
  if (!have.has(text)) missing.set(text, where);
};

for (const dir of ['app', 'lib']) {
  for (const f of files(join(web, dir))) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/\b(?:t|msg)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)) need(m[2].replace(/\\(['"\\])/g, '$1'), f);
  }
}

// Every Arabic text in lib/*.ts is a label or a message that pages pass through t(): each needs an English entry.
for (const f of files(join(web, 'lib'))) {
  const src = readFileSync(f, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  for (const v of src.matchAll(/(['"])((?:\\.|(?!\1)[^\n])*)\1/g))
    need(v[2].replace(/\\(['"\\])/g, '$1'), f.replace(web + '\\', '').replace(web + '/', ''));
}

if (missing.size) {
  console.error(`check-i18n: ${missing.size} text(s) have no English entry in apps/web/lib/i18n/en.ts:`);
  for (const [t, w] of missing) console.error(`  ${JSON.stringify(t)}  <- ${w}`);
  process.exit(1);
}
console.log(`check-i18n: ok (${have.size} English texts)`);
