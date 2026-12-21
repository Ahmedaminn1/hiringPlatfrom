import type { EducationInput, ExperienceInput, SkillInput } from './profile';

// LinkedIn gives no public way to read someone's profile, and scraping it is against its terms. What a member can do is
// download their own data (Settings > Data privacy > Get a copy of your data): a ZIP of CSV files. This reads the ones that
// matter for a CV: Positions, Education, Skills. The member sees the result and picks what goes into the profile.

export interface LinkedinImport {
  experiences: ExperienceInput[];
  education: EducationInput[];
  skills: SkillInput[];
}

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_ROWS = 60;

/** RFC 4180 CSV: quoted fields, doubled quotes, line breaks inside quotes, a leading BOM. */
export function parseCsv(text: string): Record<string, string>[] {
  const src = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i] as string;
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  const head = rows.shift()?.map((h) => h.trim().toLowerCase());
  if (!head) return [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "Mar 2021", "March 2021", "2021" and "03/2021" all become "2021-03" (a bare year is January). Anything else is null. */
export function monthOf(raw: string | undefined): string | null {
  const v = (raw ?? '').trim().toLowerCase();
  if (!v) return null;
  let m = /^([a-z]{3})[a-z]*\.?\s+(\d{4})$/.exec(v);
  if (m) {
    const i = MONTHS.indexOf(m[1] as string);
    return i < 0 ? null : `${m[2]}-${String(i + 1).padStart(2, '0')}`;
  }
  m = /^(\d{1,2})[/-](\d{4})$/.exec(v);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12) return `${m[2]}-${String(Number(m[1])).padStart(2, '0')}`;
  m = /^(\d{4})$/.exec(v);
  return m ? `${m[1]}-01` : null;
}

const yearOf = (raw: string | undefined) => (/\b(19|20)\d{2}\b/.exec(raw ?? '') ?? [])[0] ?? null;

const cut = (s: string | undefined, n: number) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

export function fromCsvFiles(files: Record<string, string>): LinkedinImport {
  const find = (name: string) => {
    const key = Object.keys(files).find((k) => k.toLowerCase().endsWith(name));
    return key ? parseCsv(files[key] as string) : [];
  };
  const experiences: ExperienceInput[] = [];
  for (const r of find('positions.csv')) {
    const title = cut(r['title'], 120);
    const company = cut(r['company name'], 120);
    const from = monthOf(r['started on']);
    if (!title || !company || !from) continue;
    const finished = monthOf(r['finished on']);
    const to = finished && finished >= from ? finished : null;
    const description = (r['description'] ?? '').replace(/\r/g, '').trim().slice(0, 1000);
    experiences.push({ title, company, from, to, ...(description ? { description } : {}) });
  }
  const education: EducationInput[] = [];
  for (const r of find('education.csv')) {
    const school = cut(r['school name'], 120);
    const degree = cut(r['degree name'], 120) || cut(r['notes'], 120);
    const year = yearOf(r['end date']) ?? yearOf(r['start date']);
    if (!school || !degree || !year) continue;
    education.push({ degree, school, year });
  }
  const skills: SkillInput[] = [];
  const seen = new Set<string>();
  for (const r of find('skills.csv')) {
    const name = cut(r['name'], 80);
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    skills.push({ name });
  }
  return { experiences: experiences.slice(0, MAX_ROWS), education: education.slice(0, MAX_ROWS), skills: skills.slice(0, MAX_ROWS) };
}

/** The entries of a ZIP that are CSV files, as text. Handles stored and deflated entries (all the export uses). */
export async function readZipCsvs(buf: Uint8Array): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  // The central directory sits before the end record; it has the true sizes even when local headers defer them.
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error('not a zip');
  const count = dv.getUint16(end + 10, true);
  let p = dv.getUint32(end + 16, true);
  const dec = new TextDecoder('utf-8');
  for (let n = 0; n < count && n < 500; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const usize = dv.getUint32(p + 24, true);
    const nlen = dv.getUint16(p + 28, true);
    const xlen = dv.getUint16(p + 30, true);
    const clen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const name = dec.decode(buf.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + xlen + clen;
    if (!name.toLowerCase().endsWith('.csv') || usize > MAX_BYTES) continue;
    const lnlen = dv.getUint16(local + 26, true);
    const lxlen = dv.getUint16(local + 28, true);
    const data = buf.subarray(local + 30 + lnlen + lxlen, local + 30 + lnlen + lxlen + csize);
    if (method === 0) out[name] = dec.decode(data);
    else if (method === 8) {
      const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      out[name] = dec.decode(await new Response(stream).arrayBuffer());
    }
  }
  return out;
}

/** What the member uploaded: the ZIP LinkedIn sent, or the CSV files taken out of it. */
export async function importFromFiles(files: File[]): Promise<LinkedinImport> {
  const csvs: Record<string, string> = {};
  for (const f of files) {
    if (f.size === 0 || f.size > MAX_BYTES) continue;
    const name = f.name.toLowerCase();
    if (name.endsWith('.zip')) Object.assign(csvs, await readZipCsvs(new Uint8Array(await f.arrayBuffer())));
    else if (name.endsWith('.csv')) csvs[f.name] = await f.text();
  }
  return fromCsvFiles(csvs);
}

export const isEmptyImport = (i: LinkedinImport) => i.experiences.length + i.education.length + i.skills.length === 0;
