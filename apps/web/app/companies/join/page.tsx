import { JoinForm } from './join-form';
import styles from '../../employer/login/letter-login.module.css';
import joinStyles from './join-letter.module.css';

export const metadata = { title: 'سجّل شركتك — وظفني' };

export default function Join() {
  return (
    <main className={`${styles.letter} ${joinStyles.paper}`}>
      <JoinForm />
    </main>
  );
}
