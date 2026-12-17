'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { CATEGORIES } from '../../../lib/job-form';
import { getJobAlerts, grantJobAlertsConsent, setJobAlerts, withdrawConsent } from '../../../lib/job-alerts';
import { requireAccessToken } from '../../../lib/session';

const HERE = '/me/profile';

type Step = 'on' | 'saved' | 'off' | 'problem';

async function run(step: (token: string) => Promise<Step>): Promise<void> {
  const token = await requireAccessToken(HERE);
  let outcome: Step = 'problem';
  try {
    outcome = await step(token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  redirect(`${HERE}?alerts=${outcome}#job-alerts`);
}

/** Turns the alerts on: the candidate agreed to the text shown, so that version is the one granted. */
export async function enableJobAlerts(form: FormData): Promise<void> {
  await run(async (token) => {
    if (form.get('agree') !== 'yes') return 'problem';
    const cur = await getJobAlerts(token);
    if (!cur.ok || !cur.data.text_version || !cur.data.has_email) return 'problem';
    const g = await grantJobAlertsConsent(cur.data.text_version, token);
    return g.ok ? 'on' : 'problem';
  });
}

export async function saveJobAlertFields(form: FormData): Promise<void> {
  await run(async (token) => {
    const picked = form
      .getAll('category')
      .map(String)
      .filter((c) => CATEGORIES.includes(c));
    const r = await setJobAlerts([...new Set(picked)], token);
    return r.ok ? 'saved' : 'problem';
  });
}

export async function disableJobAlerts(): Promise<void> {
  await run(async (token) => {
    const cur = await getJobAlerts(token);
    if (!cur.ok) return 'problem';
    if (!cur.data.consent_id) return 'off';
    const w = await withdrawConsent(cur.data.consent_id, token);
    return w.ok ? 'off' : 'problem';
  });
}
