'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import { importFromFiles, isEmptyImport, type LinkedinImport } from '../../../../lib/linkedin-import';
import { addEducation, addExperience, addSkill, getProfile, type Fact } from '../../../../lib/profile';
import { requireAccessToken } from '../../../../lib/session';
import { getT } from '../../../../lib/i18n/server';

export interface ReadState {
  found?: LinkedinImport;
  error?: string;
}
export interface ApplyState {
  error?: string;
}

const HERE = '/me/cv/linkedin';
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const s = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export async function readExportAction(_prev: ReadState, form: FormData): Promise<ReadState> {
  const t = await getT();
  await requireAccessToken(HERE);
  const files = form.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { error: t('اختار ملف اللينكدإن الأول.') };
  try {
    const found = await importFromFiles(files);
    if (isEmptyImport(found)) return { error: t('مالقيناش خبرات ولا تعليم ولا مهارات في الملف ده. اتأكد إنه الملف اللي لينكدإن بعتهولك.') };
    return { found };
  } catch {
    return { error: t('مقدرناش نقرا الملف. ارفع الـ ZIP زي ما نزل من لينكدإن، أو ملفات الـ CSV.') };
  }
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const text = (f: Fact, k: string) => (typeof f.value[k] === 'string' ? (f.value[k] as string) : '');

/** Adds the ticked entries to the profile. What is already there (same job, degree or skill) is left alone. */
export async function applyImportAction(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const t = await getT();
  const token = await requireAccessToken(HERE);
  let data: LinkedinImport;
  try {
    data = JSON.parse(String(form.get('data') ?? '')) as LinkedinImport;
  } catch {
    return { error: t('حصل خطأ. ارفع الملف تاني.') };
  }
  const picked = new Set(form.getAll('pick').map(String));
  const profile = await getProfile(token).catch((e) => {
    if (!(e instanceof ApiError)) throw e;
    return null;
  });
  if (!profile || !profile.ok) return { error: t('مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.') };
  const have = profile.data.facts;
  let added = 0;
  let failed = 0;
  const run = async (go: () => Promise<{ ok: boolean }>) => {
    try {
      if ((await go()).ok) added++;
      else failed++;
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      failed++;
    }
  };
  for (const [i, e] of (data.experiences ?? []).slice(0, 60).entries()) {
    if (!picked.has(`e:${i}`)) continue;
    const title = s(e.title, 120);
    const company = s(e.company, 120);
    const from = s(e.from, 7);
    const to = e.to === null ? null : s(e.to, 7);
    if (!title || !company || !MONTH.test(from) || (to !== null && (!MONTH.test(to) || to < from))) continue;
    if (
      have.some(
        (f) =>
          f.fact_type === 'experience' && same(text(f, 'title'), title) && same(text(f, 'company'), company) && text(f, 'from') === from,
      )
    )
      continue;
    const description = s(e.description, 1000);
    await run(() => addExperience({ title, company, from, to, ...(description ? { description } : {}) }, token));
  }
  for (const [i, e] of (data.education ?? []).slice(0, 60).entries()) {
    if (!picked.has(`d:${i}`)) continue;
    const degree = s(e.degree, 120);
    const school = s(e.school, 120);
    const year = s(e.year, 4);
    if (!degree || !school || !/^\d{4}$/.test(year)) continue;
    if (
      have.some(
        (f) =>
          f.fact_type === 'education' && same(text(f, 'degree'), degree) && same(text(f, 'school'), school) && text(f, 'year') === year,
      )
    )
      continue;
    await run(() => addEducation({ degree, school, year }, token));
  }
  for (const [i, e] of (data.skills ?? []).slice(0, 60).entries()) {
    if (!picked.has(`s:${i}`)) continue;
    const name = s(e.name, 80);
    if (!name || have.some((f) => f.fact_type === 'skill' && same(text(f, 'name'), name))) continue;
    await run(() => addSkill({ name }, token));
  }
  if (added === 0 && failed > 0) return { error: t('مقدرناش نضيف اللي اخترته. جرّب تاني بعد شوية.') };
  redirect(`/me/cv?imported=${added}`);
}
