// A description typed one point per line is shown as a bulleted list; a single line stays a plain paragraph.
export function DescLines({ text, className = '', style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-•*·]\s*/, '').trim())
    .filter(Boolean);
  if (lines.length <= 1) {
    return (
      <p className={`${className} [unicode-bidi:plaintext]`} style={style}>
        {lines[0] ?? ''}
      </p>
    );
  }
  return (
    <ul className={`${className} list-disc ps-5 flex flex-col gap-1`} style={style}>
      {lines.map((l, i) => (
        <li key={i} className="[unicode-bidi:plaintext]">
          {l}
        </li>
      ))}
    </ul>
  );
}
