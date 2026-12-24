import { textDir } from '../lib/text-dir';

/** Text a person typed, with its line breaks: English starts from the left and Arabic from the right, whatever the page's language. */
export function OwnText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <p className={`own-text own-breaks ${className}`} dir={textDir(text)}>
      {text}
    </p>
  );
}
