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
    else if (/\.tsx?$/.test(n) && p !== dictFile) yield p;
  }
}

const missing = new Map();
const need = (text, where) => {
  if (!/[\u0600-\u06FF]/.test(text)) return;
  if (!have.has(text)) missing.set(text, where);
};

for (const dir of ['app', 'lib']) {
  for (const f of files(join(web, dir))) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/\b(?:t|msg)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)) need(m[2].replace(/\\(['"\\])/g, '$1'), f);
  }
}

// Label tables whose values pages pass through t(): every Arabic value must have an English entry.
const tables = {
  'lib/labels.ts': [
    'EMPLOYMENT',
    'WORKPLACE',
    'BASIS',
    'DAYS',
    'SHIFT',
    'APP_STATUS',
    'CANDIDATE_INTERVIEW_STATUS',
    'ABSENCE_RESPONSE',
    'REPORT_REASONS',
    'CANDIDATE_APPEAL_KINDS',
    'JOB_SEARCH',
    'FACT_TYPES',
    'FACT_STATUS',
  ],
  'lib/job-form.ts': ['CATEGORY_LABELS'],
  'lib/internships.ts': ['APPLICATION_STATUS', 'PLACEMENT_STATUS', 'STIPEND_STATUS'],
};
for (const [file, names] of Object.entries(tables)) {
  const src = readFileSync(join(web, file), 'utf8');
  for (const n of names) {
    const m = new RegExp(`const ${n}\\b[^=]*=\\s*(\\[[\\s\\S]*?\\]|\\{[\\s\\S]*?\\})\\s*;`).exec(src);
    if (!m) {
      console.error(`check-i18n: table ${n} not found in ${file}`);
      process.exit(1);
    }
    for (const v of m[1].matchAll(/(['"])((?:\\.|(?!\1).)*)\1/g)) need(v[2], `${file} (${n})`);
  }
}

if (missing.size) {
  console.error(`check-i18n: ${missing.size} text(s) have no English entry in apps/web/lib/i18n/en.ts:`);
  for (const [t, w] of missing) console.error(`  ${JSON.stringify(t)}  <- ${w}`);
  process.exit(1);
}
console.log(`check-i18n: ok (${have.size} English texts)`);
