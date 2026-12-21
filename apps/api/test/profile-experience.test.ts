import assert from 'node:assert/strict';
import test from 'node:test';
import { ExperienceValue, FactCreate } from '../src/modules/candidates/profile.schemas.js';

const ok = { title: 'Frontend Developer', company: 'Acme', from: '2023-05', to: null };

test('X1 an experience needs a title, a company and a start month; the end may be empty (still working there)', () => {
  assert.equal(ExperienceValue.safeParse(ok).success, true);
  assert.equal(ExperienceValue.safeParse({ ...ok, to: '2024-02', description: 'Built the dashboard' }).success, true);
  assert.equal(ExperienceValue.safeParse({ ...ok, title: ' ' }).success, false);
  assert.equal(ExperienceValue.safeParse({ ...ok, from: '2023-13' }).success, false);
  assert.equal(ExperienceValue.safeParse({ ...ok, from: '2023-05-01' }).success, false);
});

test('X2 the end cannot be before the start, and unknown fields are refused', () => {
  assert.equal(ExperienceValue.safeParse({ ...ok, to: '2023-04' }).success, false);
  assert.equal(ExperienceValue.safeParse({ ...ok, to: '2023-05' }).success, true);
  assert.equal(ExperienceValue.safeParse({ ...ok, salary: 1 }).success, false);
});

test('X3 an experience, a skill and a degree can be added by hand; nothing else', () => {
  assert.equal(FactCreate.safeParse({ fact_type: 'experience', value: ok }).success, true);
  assert.equal(FactCreate.safeParse({ fact_type: 'skill', value: ok }).success, false);
  assert.equal(FactCreate.safeParse({ fact_type: 'skill', value: { name: 'Excel' } }).success, true);
  assert.equal(FactCreate.safeParse({ fact_type: 'skill', value: { name: 'Excel', level: 3 } }).success, true);
  assert.equal(FactCreate.safeParse({ fact_type: 'skill', value: { name: 'Excel', level: 4 } }).success, false);
  assert.equal(FactCreate.safeParse({ fact_type: 'skill', value: { name: ' ' } }).success, false);
  assert.equal(
    FactCreate.safeParse({ fact_type: 'education', value: { degree: 'BSc', school: 'Cairo University', year: '2024' } }).success,
    true,
  );
  assert.equal(
    FactCreate.safeParse({ fact_type: 'education', value: { degree: 'BSc', school: 'Cairo University', year: '24' } }).success,
    false,
  );
  assert.equal(FactCreate.safeParse({ fact_type: 'language', value: { name: 'English' } }).success, false);
  assert.equal(FactCreate.safeParse({ fact_type: 'experience', value: { ...ok, description: 'x'.repeat(1001) } }).success, false);
});

test('X5 a project is an "other" fact: a name is required, the link is optional and https only', () => {
  const project = (v: Record<string, unknown>) => FactCreate.safeParse({ fact_type: 'other', value: { kind: 'project', ...v } });
  assert.equal(project({ name: 'متجر إلكتروني', description: 'Next.js\nStripe', url: 'https://github.com/me/shop' }).success, true);
  assert.equal(project({ name: 'بدون لينك' }).success, true);
  assert.equal(project({ description: 'no name' }).success, false);
  assert.equal(project({ name: 'x', url: 'http://x.dev' }).success, false);
  assert.equal(project({ name: 'x', url: 'javascript:alert(1)' }).success, false);
});

test('X4 a link is kept as an "other" fact: https only, and the named site must match its host', () => {
  const link = (site: string, url: string) => FactCreate.safeParse({ fact_type: 'other', value: { kind: 'link', site, url } });
  assert.equal(link('linkedin', 'https://www.linkedin.com/in/someone').success, true);
  assert.equal(link('github', 'https://github.com/someone').success, true);
  assert.equal(link('portfolio', 'https://someone.dev/work').success, true);
  assert.equal(link('github', 'https://gitlab.com/someone').success, false);
  assert.equal(link('linkedin', 'https://evil-linkedin.com/in/x').success, false);
  assert.equal(link('portfolio', 'http://someone.dev').success, false);
  assert.equal(link('portfolio', 'javascript:alert(1)').success, false);
  assert.equal(link('portfolio', 'https://user:pw@someone.dev').success, false);
  assert.equal(link('portfolio', 'not a link').success, false);
  assert.equal(FactCreate.safeParse({ fact_type: 'other', value: { name: 'x' } }).success, false);
});
