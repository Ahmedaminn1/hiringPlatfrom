import type {
  ApplicantRowColumns,
  CheckColumns,
  DetailColumns,
  AnswerColumns,
  HistoryColumns,
  FactColumns,
  CardFactColumns,
} from './company-application.repository.js';

import { redactContacts } from '../../shared/redact-contacts.js';

const CONTACT_OPEN = ['shortlisted', 'interview_scheduled', 'offer', 'hired'];

/** First name and the first letter of the next name until the shortlist; the full name from the shortlist on (spec ApplicantRow). */
export function displayName(fullName: string, status: string): string {
  if (CONTACT_OPEN.includes(status)) return fullName;
  const [first, second] = fullName.trim().split(/\s+/);
  return second ? `${first} ${[...second][0]}.` : (first ?? '');
}

const num = (v: string | number | null): number | null => (v === null ? null : Number(v));

/** The three scores, separately (never one number), from the current match result; null while matching has not run. */
export function presentScores(r: ApplicantRowColumns) {
  if (r.match_state === null) return null;
  return {
    match_score: num(r.match_score),
    data_coverage: num(r.data_coverage)!,
    evidence_confidence: r.evidence_confidence!,
    state: r.match_state,
    must_met: r.must_met!,
    must_total: r.must_total!,
    model_version: r.model_version!,
  };
}

export interface ApplicantCard {
  headline: { title: string; company: string } | null;
  skills: string[];
  education: { degree: string; school: string; year: string } | null;
  links: Array<{ site: string; url: string }>;
  has_photo: boolean;
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '');

/**
 * What the applicants list shows under a name: the latest job, a few skills, the latest degree and the links. The photo only from the
 * stage where the full name shows (the same rule), so a masked name is never next to a face. Facts arrive newest first.
 */
export function presentCard(status: string, facts: CardFactColumns[], hasPhoto: boolean): ApplicantCard {
  // The same order as the profile page: a job still going, then the one that ended last.
  const ended = (f: CardFactColumns) => str(f.value.to) || '9999';
  const exp = facts
    .filter((f) => f.fact_type === 'experience')
    .sort((a, b) => ended(b).localeCompare(ended(a)) || str(b.value.from).localeCompare(str(a.value.from)))[0];
  const edu = facts.filter((f) => f.fact_type === 'education').sort((a, b) => str(b.value.year).localeCompare(str(a.value.year)))[0];
  return redactContacts({
    headline: exp ? { title: str(exp.value.title), company: str(exp.value.company) } : null,
    skills: facts
      .filter((f) => f.fact_type === 'skill')
      .map((f) => str(f.value.name))
      .filter(Boolean)
      .slice(0, 4),
    education: edu ? { degree: str(edu.value.degree), school: str(edu.value.school), year: str(edu.value.year) } : null,
    links: facts
      .filter((f) => f.fact_type === 'other' && str(f.value.url).startsWith('https://'))
      .map((f) => ({ site: str(f.value.site), url: str(f.value.url) }))
      .slice(0, 4),
    has_photo: hasPhoto && CONTACT_OPEN.includes(status),
  });
}

const NO_CARD: ApplicantCard = { headline: null, skills: [], education: null, links: [], has_photo: false };

/** ApplicantRow. Scores come from rule-based matching (migration 024); "pending" until it has run for the application. */
export function presentApplicant(r: ApplicantRowColumns, card: ApplicantCard = NO_CARD) {
  return {
    application_id: r.application_id,
    candidate_display_name: displayName(r.full_name, r.status),
    city: r.city,
    method: r.method,
    status: r.status,
    scores: presentScores(r),
    scores_status: r.match_state === null ? ('pending' as const) : ('ready' as const),
    answered: `${r.required_answered}/${r.required_total}`,
    has_voice_interview: r.has_voice_interview,
    applied_at: r.submitted_at,
    card,
  };
}

/**
 * RequirementCheck rows. With a match result, each check carries its result, evidence, source, confidence and the five factors.
 * Before matching has run, every requirement is "unverified"; an uncertain one shows the candidate's own yes/no (C6) as a claim.
 */
export function presentChecks(rows: CheckColumns[]) {
  return rows.map((r) => {
    if (r.result !== null) {
      return {
        requirement: r.text,
        kind: r.kind,
        result: r.result,
        evidence_text: r.evidence_text,
        evidence_source: r.evidence_source,
        confidence: r.confidence,
        confidence_factors:
          r.result === 'unverified'
            ? null
            : {
                relevance: num(r.f_relevance),
                specificity: num(r.f_specificity),
                verifiability: num(r.f_verifiability),
                recency: num(r.f_recency),
                consistency: num(r.f_consistency),
              },
      };
    }
    return {
      requirement: r.text,
      kind: r.kind,
      result: 'unverified',
      evidence_text: r.is_uncertain && r.confirmed !== null ? (r.confirmed ? 'المرشح أكد: أيوه' : 'المرشح قال: لأ') : null,
      evidence_source: r.is_uncertain && r.confirmed !== null ? 'manual' : null,
      confidence: null,
      confidence_factors: null,
    };
  });
}

export function presentShortlistEntry(r: ApplicantRowColumns, checks: CheckColumns[], card?: ApplicantCard) {
  return { ...presentApplicant(r, card), checks: redactContacts(presentChecks(checks)), highlights: [], plus: null, minus: null };
}

export function presentDetail(
  r: DetailColumns,
  x: {
    checks: CheckColumns[];
    answers: AnswerColumns[];
    history: HistoryColumns[];
    facts: FactColumns[];
    card?: ApplicantCard;
    locked?: boolean;
    contact?: { phone_e164: string; email: string | null } | null;
  },
) {
  return {
    ...presentShortlistEntry(r, x.checks, x.card),
    // A phone or email the candidate typed inside their own text is hidden too.
    facts: redactContacts(x.facts),
    answers: redactContacts(x.answers),
    cv_locked: x.locked === true,
    history: x.history,
    contact_unlocked: r.contact_unlocked_at !== null,
    contact: x.contact ?? null,
    first_viewed_at: r.first_viewed_at,
  };
}
