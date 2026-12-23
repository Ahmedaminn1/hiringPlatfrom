'use client';

import { useEffect, useId, useMemo, useRef, useState, type InputHTMLAttributes } from 'react';

export interface SearchOption {
  value: string;
  label: string;
}

/** Arabic text compared loosely: no tashkeel, alef and ya variants folded, case ignored. */
const fold = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();

/** Options whose label, or any word of it, starts with what was typed; labels that start with it come first. */
export function matchOptions(options: SearchOption[], query: string): SearchOption[] {
  const q = fold(query);
  if (!q) return options;
  const first: SearchOption[] = [];
  const later: SearchOption[] = [];
  for (const o of options) {
    const label = fold(o.label);
    if (label.startsWith(q)) first.push(o);
    else if (label.split(/[\s/،-]+/).some((w) => w.startsWith(q))) later.push(o);
  }
  return [...first, ...later];
}

type InputProps = Pick<InputHTMLAttributes<HTMLInputElement>, 'aria-invalid' | 'aria-describedby' | 'aria-required'>;

/**
 * A dropdown you can type into: the list narrows to the options that start with the letters typed. The chosen value goes
 * in a hidden field named `name`, so the form posts it like a select, and a change event tells the form something moved.
 */
export function SearchSelect({
  id,
  name,
  options,
  defaultValue,
  placeholder,
  emptyText,
  ...aria
}: {
  id: string;
  name: string;
  options: SearchOption[];
  defaultValue: string;
  placeholder: string;
  emptyText: string;
} & InputProps) {
  const listId = useId();
  const initial = options.find((o) => o.value === defaultValue);
  const [value, setValue] = useState(initial?.value ?? '');
  const [text, setText] = useState(initial?.label ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const hidden = useRef<HTMLInputElement>(null);
  const picked = useRef(false);
  const shown = useMemo(
    () => matchOptions(options, open && text !== (options.find((o) => o.value === value)?.label ?? '') ? text : ''),
    [options, open, text, value],
  );

  useEffect(() => {
    if (!picked.current) return;
    picked.current = false;
    hidden.current?.dispatchEvent(new Event('change', { bubbles: true }));
  }, [value]);

  const choose = (o: SearchOption) => {
    picked.current = true;
    setValue(o.value);
    setText(o.label);
    setOpen(false);
  };
  const close = () => {
    setOpen(false);
    setText(options.find((o) => o.value === value)?.label ?? '');
  };

  return (
    <div className="ss">
      <input ref={hidden} type="hidden" name={name} value={value} />
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        placeholder={placeholder}
        value={text}
        onFocus={(e) => {
          setOpen(true);
          setActive(0);
          e.currentTarget.select();
        }}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onBlur={close}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, shown.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            const o = shown[active];
            if (o) choose(o);
          } else if (e.key === 'Escape') {
            close();
          }
        }}
        {...aria}
      />
      {open ? (
        <ul id={listId} role="listbox" className="ss-list">
          {shown.length === 0 ? (
            <li className="ss-empty">{emptyText}</li>
          ) : (
            shown.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                className={i === active ? 'ss-opt active' : 'ss-opt'}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(o);
                }}
                onMouseEnter={() => setActive(i)}
              >
                {o.label}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
