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

test('X3 only experiences can be added by hand', () => {
  assert.equal(FactCreate.safeParse({ fact_type: 'experience', value: ok }).success, true);
  assert.equal(FactCreate.safeParse({ fact_type: 'skill', value: ok }).success, false);
  assert.equal(FactCreate.safeParse({ fact_type: 'experience', value: { ...ok, description: 'x'.repeat(1001) } }).success, false);
});
