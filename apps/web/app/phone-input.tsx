'use client';

import { useRef, useState, type InputHTMLAttributes } from 'react';
import { useLoc } from '../lib/i18n/client';
import { splitPhone, toE164, toPhone } from '../lib/phone';
import { PHONE_COUNTRIES, type PhoneCountry } from '../lib/phone-countries';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'defaultValue' | 'name'> & {
  defaultValue?: string;
  defaultCountry?: string;
  /** Company and office numbers may be landlines; an account's number must be a mobile. */
  landline?: boolean;
};

// Plain images: the flags are small local files and next/image adds nothing to an SVG.
const Flag = ({ iso }: { iso: string }) => <img src={`/flags/${iso.toLowerCase()}.svg`} alt="" width={22} height={16} loading="lazy" />;

/** The country from a list with its flag, and the number beside it. They post as `phone_cc` (two letters) and `phone`. */
export function PhoneInput({ defaultValue = '', defaultCountry, landline, onBlur, ...input }: Props) {
  const { lang, t } = useLoc();
  const stored = splitPhone(defaultValue);
  const [iso, setIso] = useState(defaultCountry || stored.iso);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [wrong, setWrong] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const number = useRef<HTMLInputElement>(null);

  const nameOf = (c: PhoneCountry) => (lang === 'en' ? c.en : c.ar);
  const country = PHONE_COUNTRIES.find((c) => c.iso === iso) ?? PHONE_COUNTRIES[0]!;
  const q = query.trim().toLowerCase().replace(/^\+/, '');
  const shown = q
    ? PHONE_COUNTRIES.filter((c) => c.ar.includes(q) || c.en.toLowerCase().includes(q) || c.cc.startsWith(q))
    : PHONE_COUNTRIES;

  const check = (value: string, code: string) => setWrong(value.trim() !== '' && !(landline ? toPhone(value, code) : toE164(value, code)));
  const choose = (c: PhoneCountry) => {
    setIso(c.iso);
    setOpen(false);
    check(number.current?.value ?? '', c.iso);
    number.current?.focus();
  };

  return (
    <div className="pro-phone">
      <input type="hidden" name="phone_cc" value={country.iso} />
      <div
        className="pro-cc"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <button
          ref={button}
          type="button"
          className="pro-cc-button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${t('مفتاح البلد')}: ${nameOf(country)} +${country.cc}`}
          onClick={() => {
            setQuery('');
            setActive(0);
            setOpen((o) => !o);
          }}
        >
          <Flag iso={country.iso} />
          <span dir="ltr">+{country.cc}</span>
        </button>
        {open ? (
          <div className="pro-cc-panel" dir={lang === 'en' ? 'ltr' : 'rtl'}>
            <input
              type="text"
              autoFocus
              autoComplete="off"
              aria-label={t('دوّر على البلد أو المفتاح')}
              placeholder={t('دوّر على البلد أو المفتاح')}
              value={query}
              onChange={(e) => {
                e.stopPropagation();
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  const next = Math.min(Math.max(active + (e.key === 'ArrowDown' ? 1 : -1), 0), shown.length - 1);
                  setActive(next);
                  e.currentTarget.parentElement?.querySelectorAll('li')[next]?.scrollIntoView({ block: 'nearest' });
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  const c = shown[active];
                  if (c) choose(c);
                } else if (e.key === 'Escape') {
                  setOpen(false);
                  button.current?.focus();
                }
              }}
            />
            <ul role="listbox" aria-label={t('مفتاح البلد')}>
              {shown.map((c, i) => (
                <li
                  key={c.iso}
                  role="option"
                  aria-selected={c.iso === country.iso}
                  className={i === active ? 'active' : undefined}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(c);
                  }}
                >
                  <Flag iso={c.iso} />
                  <span>{nameOf(c)}</span>
                  <span dir="ltr">+{c.cc}</span>
                </li>
              ))}
            </ul>
            {shown.length === 0 ? <p>{t('مفيش بلد بالاسم ده.')}</p> : null}
          </div>
        ) : null}
      </div>
      <input
        {...input}
        ref={number}
        name="phone"
        type="tel"
        inputMode="tel"
        dir="ltr"
        // Only the border turns red on leaving the field: a message here would push the button away from the click.
        aria-invalid={wrong || input['aria-invalid'] || undefined}
        autoComplete={input.autoComplete ?? 'tel-national'}
        defaultValue={stored.number}
        onBlur={(e) => {
          check(e.target.value, country.iso);
          onBlur?.(e);
        }}
      />
    </div>
  );
}
