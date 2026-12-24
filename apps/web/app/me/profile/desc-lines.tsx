import { pointsOf, textDir } from '../../../lib/text-dir';

/**
 * A description typed one point per line is shown as a bulleted list; a single line stays a plain paragraph. The whole
 * list has one direction, so its bullets stand under each other even when the points mix Arabic and English.
 */
export function DescLines({ text, className = '', style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const lines = pointsOf(text);
  const dir = textDir(text);
  if (lines.length <= 1)
    return (
      <p className={`own-text ${className}`} dir={dir} style={style}>
        {lines[0] ?? ''}
      </p>
    );
  return (
    <ul className={`own-text own-points ${className}`} dir={dir} style={style}>
      {lines.map((l, i) => (
        <li key={i}>{l}</li>
      ))}
    </ul>
  );
}
