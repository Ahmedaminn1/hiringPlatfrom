import Link from 'next/link';
import { Icon } from '../../icons';

/** The last cell of a row: opens the confirmation page. Nothing is deleted from the list itself. */
export function TrashLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="adm-trash" aria-label={label} title={label}>
      <Icon name="trash" />
    </Link>
  );
}
