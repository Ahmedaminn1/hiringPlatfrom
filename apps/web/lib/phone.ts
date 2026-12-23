import { PHONE_COUNTRIES, type PhoneCountry } from './phone-countries';

// Phone numbers typed the way people type them (01012345678, with Arabic-Indic digits, spaces or +20), checked against the
// country's own pattern and turned into E.164 (+201012345678). Anything else is refused here and never sent.

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const EXTENDED = '۰۱۲۳۴۵۶۷۸۹';

function asciiDigits(input: string): string {
  let out = '';
  for (const ch of input) {
    const a = ARABIC_INDIC.indexOf(ch);
    const e = EXTENDED.indexOf(ch);
    out += a >= 0 ? String(a) : e >= 0 ? String(e) : ch;
  }
  return out;
}

const fits = (c: PhoneCountry, n: string, landline: boolean) =>
  new RegExp(`^(?:${c.mobile})$`).test(n) || (landline && new RegExp(`^(?:${c.landline})$`).test(n));

function parse(input: string, iso: string, landline: boolean): string | null {
  let digits = asciiDigits(input).replace(/[\s\-().]/g, '');
  const international = /^(\+|00)/.test(digits);
  digits = digits.replace(/^(\+|00)/, '');
  if (!/^[0-9]{4,17}$/.test(digits)) return null;
  // A number typed with its own country code wins over the list. Several countries can share a code.
  const countries = international ? PHONE_COUNTRIES.filter((c) => digits.startsWith(c.cc)) : PHONE_COUNTRIES.filter((c) => c.iso === iso);
  for (const c of countries) {
    const rest = digits.startsWith(c.cc) ? digits.slice(c.cc.length) : '';
    // Most countries drop the leading zero abroad; a few keep it as part of the number.
    const tries = international ? [rest, rest.replace(/^0/, '')] : [digits.replace(/^0/, ''), digits, rest, rest.replace(/^0/, '')];
    const number = tries.find((n) => fits(c, n, landline));
    if (number) return `+${c.cc}${number}`;
  }
  return null;
}

/** The mobile number in the form the API wants (+201012345678), or null if it is not one for that country. */
export const toE164 = (input: string, iso = 'EG') => parse(input, iso, false);

/** The same, but a landline is accepted too: for a company's own number. */
export const toPhone = (input: string, iso = 'EG') => parse(input, iso, true);

/** A saved number split back into its country and the rest, to fill the two fields. */
export function splitPhone(value: string): { iso: string; number: string } {
  const compact = value.replace(/[\s\-().]/g, '');
  const same = compact.startsWith('+') ? PHONE_COUNTRIES.filter((c) => compact.startsWith(`+${c.cc}`)) : [];
  const country = same.find((c) => fits(c, compact.slice(c.cc.length + 1), true)) ?? same[0];
  if (!country) return { iso: 'EG', number: value };
  const rest = compact.slice(country.cc.length + 1);
  return { iso: country.iso, number: country.iso === 'EG' ? `0${rest}` : rest };
}

/** Shows the number without the middle digits, for "we sent a code to ..." (the full number is not repeated on screen). */
export function maskPhone(e164: string): string {
  return `${e164.slice(0, 6)}••••${e164.slice(-3)}`;
}

/** The six digits of the SMS code, typed in any digit script, or null. */
export function toOtpCode(input: string): string | null {
  const digits = asciiDigits(input).replace(/\s/g, '');
  return /^[0-9]{6}$/.test(digits) ? digits : null;
}
