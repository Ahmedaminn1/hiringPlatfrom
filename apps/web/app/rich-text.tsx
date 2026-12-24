import { Fragment, type ReactNode } from 'react';
import { textDir } from '../lib/text-dir';

type Block = { kind: 'h'; text: string } | { kind: 'ul'; items: string[] } | { kind: 'p'; lines: string[] };

/**
 * The description is plain text with three light marks: a line starting with "## " is a heading, a line starting with "- "
 * is a bullet, and **word** is bold. No HTML is stored or rendered, so what a company types can only ever be text.
 */
export function parseRichText(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const last = blocks[blocks.length - 1];
    if (line === '') {
      blocks.push({ kind: 'p', lines: [] });
    } else if (/^#{2,}\s+\S/.test(line)) {
      blocks.push({ kind: 'h', text: line.replace(/^#+\s+/, '') });
    } else if (/^[-•]\s+\S/.test(line)) {
      const item = line.replace(/^[-•]\s+/, '');
      if (last?.kind === 'ul') last.items.push(item);
      else blocks.push({ kind: 'ul', items: [item] });
    } else if (last?.kind === 'p') {
      last.lines.push(line);
    } else {
      blocks.push({ kind: 'p', lines: [line] });
    }
  }
  return blocks.filter((b) => b.kind !== 'p' || b.lines.length > 0);
}

/** **bold** inside a line. Any other asterisk (a half-typed mark, a single *) is dropped: stars are never shown. */
function inline(line: string): ReactNode {
  return line
    .split(/\*{2,}([^*]+?)\*{2,}/g)
    .map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part.replace(/\*+/g, '')}</Fragment>));
}

export function RichText({ text }: { text: string }) {
  return (
    <div className="rt">
      {parseRichText(text).map((b, i) =>
        b.kind === 'h' ? (
          <h3 key={i} dir={textDir(b.text)}>
            {inline(b.text)}
          </h3>
        ) : b.kind === 'ul' ? (
          <ul key={i} dir={textDir(...b.items)}>
            {b.items.map((it, j) => (
              <li key={j}>{inline(it)}</li>
            ))}
          </ul>
        ) : (
          <p key={i} dir={textDir(...b.lines)}>
            {b.lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 ? <br /> : null}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
