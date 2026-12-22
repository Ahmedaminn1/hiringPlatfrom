import { MIcon } from '../../material-icons';

/** The LinkedIn import is not open yet: shown locked, with nothing to click. */
export function LinkedInSoon({ label }: { label: string }) {
  return (
    <span className="soon-button" aria-disabled="true">
      <MIcon name="lock" size={16} />
      {label}
      <bdi className="soon-tag">Coming Soon !</bdi>
    </span>
  );
}
