// A description typed one point per line is shown as a bulleted list; a single line stays a plain paragraph.
export function DescLines({ text, className = '', style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-•*·]\s*/, '').trim())
    .filter(Boolean);
  if (lines.length <= 1) {
    return (
      <p className={className} dir="auto" style={style}>
        {lines[0] ?? ''}
      </p>
    );
  }
  return (
    <ul className={`${className} list-disc list-inside flex flex-col gap-1`} style={style}>
      {lines.map((l, i) => (
        <li key={i} dir="auto">
          {l}
        </li>
      ))}
    </ul>
  );
}
