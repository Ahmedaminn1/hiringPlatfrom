import assert from 'node:assert/strict';
import { test } from 'node:test';
import { presentCard } from '../src/modules/applications/company.presenter.js';

const fact = (fact_type: string, value: Record<string, unknown>) => ({ application_id: 'a1', fact_type, value });

test('AC1 the card shows the latest job, four skills, the latest degree and https links', () => {
  const facts = [
    fact('experience', { title: 'Old', company: 'A', from: '2020-01' }),
    fact('experience', { title: 'Frontend Developer', company: 'NovaGrid', from: '2025-03' }),
    ...['a', 'b', 'c', 'd', 'e'].map((n) => fact('skill', { name: n })),
    fact('education', { degree: 'بكالوريوس', school: 'القاهرة', year: '2024' }),
    fact('other', { kind: 'link', site: 'github', url: 'https://github.com/x' }),
    fact('other', { kind: 'link', site: 'other', url: 'http://plain.example' }),
  ];
  const c = presentCard('submitted', facts, false);
  assert.deepEqual(c.headline, { title: 'Frontend Developer', company: 'NovaGrid' });
  assert.deepEqual(c.skills, ['a', 'b', 'c', 'd']);
  assert.equal(c.education?.year, '2024');
  assert.deepEqual(c.links, [{ site: 'github', url: 'https://github.com/x' }]);
});

test('AC2 the photo shows only from the stage where the full name shows', () => {
  assert.equal(presentCard('submitted', [], true).has_photo, false);
  assert.equal(presentCard('under_review', [], true).has_photo, false);
  assert.equal(presentCard('shortlisted', [], true).has_photo, true);
  assert.equal(presentCard('hired', [], true).has_photo, true);
  assert.equal(presentCard('hired', [], false).has_photo, false);
});
