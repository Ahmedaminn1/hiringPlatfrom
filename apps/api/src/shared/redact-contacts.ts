// A company gets an applicant's phone and email only through the audited lookup, so ones typed inside profile text or answers
// stay covered (they would otherwise reach roles and lists that may not see them).
const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu;
const D = '[0-9\u0660-\u0669]';
const SEP = '[\\s().-]?';
// Egyptian mobiles with or without the country code, and any number written with a leading +.
const PHONE = new RegExp(
  `(?<!${D})(?:(?:(?:\\+|00)?[2\u0662]${SEP})?[0\u0660]?[1\u0661][0125\u0660\u0661\u0662\u0665](?:${SEP}${D}){8}|\\+${D}(?:${SEP}${D}){8,13})(?!${D})`,
  'g',
);
const HIDDEN = '[مخفي]';

export function redactContacts<T>(value: T): T {
  if (typeof value === 'string') return value.replace(EMAIL, HIDDEN).replace(PHONE, HIDDEN) as T;
  if (Array.isArray(value)) return value.map((v) => redactContacts(v)) as T;
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactContacts(v)])) as T;
  }
  return value;
}
