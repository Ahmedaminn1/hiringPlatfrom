import Link from 'next/link';
import { unwrapForCompanyPage } from '../../../../lib/company';
import { getTemplate } from '../../../../lib/post-hire';
import { requireStaffToken } from '../../../../lib/staff-session';
import { EmployeeFlash } from '../flash';
import { templateAction } from './actions';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('قالب الاستلام — وظفني') };
}

const HERE = '/employer/employees/template';

export default async function Template({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const items = unwrapForCompanyPage(await getTemplate(await requireStaffToken(HERE)), HERE);
  const text = (keep: (i: (typeof items)[number]) => boolean) =>
    items
      .filter(keep)
      .map((i) => i.title)
      .join('\n');

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href="/employer/employees">{t('← الموظفين الجداد')}</Link>
      </p>
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('قالب الاستلام')}</h1>
      <p>{t('القايمة دي بتتعمل لكل موظف جديد. التعديل ما بيغيرش قوايم الموظفين الحاليين.')}</p>
      <EmployeeFlash sp={sp} done={t('حفظنا القالب.')} />
      <form action={templateAction} className="form">
        <label htmlFor="documents">{t('مستندات من الموظف (كل واحد في سطر)')}</label>
        <textarea id="documents" name="documents" rows={5} defaultValue={text((i) => i.kind === 'document')} />
        <label htmlFor="company">{t('مهام على الشركة (كل مهمة في سطر)')}</label>
        <textarea id="company" name="company" rows={4} defaultValue={text((i) => i.kind === 'task' && i.assignee !== 'manager')} />
        <label htmlFor="manager">{t('مهام على المدير المباشر')}</label>
        <textarea id="manager" name="manager" rows={4} defaultValue={text((i) => i.assignee === 'manager')} />
        <button className="button" type="submit">
          {t('احفظ القالب')}
        </button>
      </form>
    </main>
  );
}
