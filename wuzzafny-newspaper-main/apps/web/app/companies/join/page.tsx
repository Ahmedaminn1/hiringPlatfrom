import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';
import { JoinForm } from './join-form';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('سجّل شركتك — وظفني') };
}

export default function Join() {
  return (
    <main>
      <h1>{msg('سجّل شركتك')}</h1>
      <p>{msg('سيب بياناتك وهنكلمك نعمل حساب للشركة.')}</p>
      <JoinForm />
    </main>
  );
}
