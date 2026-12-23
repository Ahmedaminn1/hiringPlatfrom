'use client';

import { useRef, useState, type KeyboardEvent, type TextareaHTMLAttributes } from 'react';
import { RichText } from '../../rich-text';
import { useLoc } from '../../../lib/i18n/client';

type Aria = Pick<TextareaHTMLAttributes<HTMLTextAreaElement>, 'aria-invalid' | 'aria-describedby' | 'aria-required'>;

/** The job description with three buttons that put the marks in (heading, bullet, bold) and a preview of the result. */
export function DescriptionField({ defaultValue, ...aria }: { defaultValue: string } & Aria) {
  const { t } = useLoc();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(defaultValue);

  const apply = (edit: (el: HTMLTextAreaElement) => void) => {
    const el = ref.current;
    if (!el) return;
    edit(el);
    el.focus();
    // A script change fires no input event; the preview and the form's own listeners need one.
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  /** Puts the mark at the start of every selected line (or takes it off when they all have it). */
  const linePrefix = (mark: string) =>
    apply((el) => {
      const from = el.value.lastIndexOf('\n', el.selectionStart - 1) + 1;
      let to = el.value.indexOf('\n', el.selectionEnd);
      if (to === -1) to = el.value.length;
      const lines = el.value.slice(from, to).split('\n');
      const all = lines.every((l) => l.startsWith(mark));
      el.setRangeText(lines.map((l) => (all ? l.slice(mark.length) : l.startsWith(mark) ? l : mark + l)).join('\n'), from, to, 'select');
    });
  const bold = () =>
    apply((el) => {
      const { selectionStart: a, selectionEnd: b } = el;
      const picked = el.value.slice(a, b);
      if (picked.startsWith('**') && picked.endsWith('**') && picked.length > 4) el.setRangeText(picked.slice(2, -2), a, b, 'select');
      else {
        el.setRangeText(`**${picked}**`, a, b, 'end');
        if (picked === '') el.setSelectionRange(a + 2, a + 2);
      }
    });

  /** A new section: the heading mark on a line of its own, the cursor after it so the company types the title. */
  const section = () =>
    apply((el) => {
      const before = el.value.slice(0, el.selectionStart);
      const gap = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      el.setRangeText(`${gap}## `, el.selectionStart, el.selectionEnd, 'end');
    });
  /** Enter after a section title starts its first bullet; in a bullet, the next one; in an empty bullet it ends the list. */
  const onEnter = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || el.selectionStart !== el.selectionEnd) return;
    const from = el.value.lastIndexOf('\n', el.selectionStart - 1) + 1;
    const line = el.value.slice(from, el.selectionStart);
    const heading = /^## \S/.test(line);
    if (!line.startsWith('- ') && !heading) return;
    e.preventDefault();
    apply((box) => {
      if (line === '- ') box.setRangeText('', from, box.selectionStart, 'end');
      else box.setRangeText('\n- ', box.selectionStart, box.selectionEnd, 'end');
    });
  };

  return (
    <div className="df">
      <div className="df-bar" role="toolbar" aria-label={t('تنسيق الوصف')}>
        <button type="button" onClick={section}>
          + {t('قسم جديد')}
        </button>
        <button type="button" onClick={() => linePrefix('- ')}>
          {t('نقطة')}
        </button>
        <button type="button" className="df-bold" onClick={bold}>
          {t('عريض')}
        </button>
      </div>
      <textarea
        ref={ref}
        id="description"
        name="description"
        dir="auto"
        rows={10}
        maxLength={5000}
        defaultValue={defaultValue}
        onInput={(e) => setText(e.currentTarget.value)}
        onKeyDown={onEnter}
        {...aria}
      />
      <p className="df-hint">
        {t('دوس «قسم جديد» واكتب اسمه، وبعدين Enter وابدأ نقاطك. كل Enter بيعمل نقطة جديدة، ودبل Enter بيقفل القايمة.')}
      </p>
      {text.trim() ? (
        <div className="df-preview">
          <span>{t('شكلها في صفحة الوظيفة')}</span>
          <RichText text={text} />
        </div>
      ) : null}
    </div>
  );
}
