import type { Lang, Translate } from '../lib/i18n/lang';
import { postedAgo } from '../lib/posted-ago';

/** How long a job has been up, as a small tag with a clock. The colour follows its age. */
export function PostedBadge({ at, loc }: { at: string | null | undefined; loc: { t: Translate; lang: Lang } }) {
  const text = postedAgo(at, loc);
  if (!text) return null;
  const days = (Date.now() - new Date(at!).getTime()) / 86_400_000;
  const age = days < 1 ? 'today' : days < 4 ? 'recent' : days < 15 ? 'weeks' : 'old';
  return (
    <span className={`posted-badge posted-${age}`}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      {text}
    </span>
  );
}
