import { textDir } from '../lib/text-dir';

/** Text a person typed, with its line breaks: English starts from the left and Arabic from the right, whatever the page's language. */
export function OwnText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <p className={`own-text own-breaks ${className}`} dir={textDir(text)}>
      {text}
    </p>
  );
}

/** A sentence with a name in it. The name keeps its own direction, so the full stop of "أحمد م." stays at its end in English too. */
export function Named({ text, name }: { text: string; name: string }) {
  const at = text.indexOf(name);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <bdi>{name}</bdi>
      {text.slice(at + name.length)}
    </>
  );
}
