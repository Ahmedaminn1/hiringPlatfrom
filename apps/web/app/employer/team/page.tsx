import { msg } from '../../../lib/i18n/lang';
import { listCompanyJobs, listTeam, loadForPage } from '../../../lib/company';
import { numberLabel, teamRoleLabel, teamStatusLabel } from '../../../lib/labels';
import { Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { InviteForm } from './invite-form';
import { MemberLink } from './member-link';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الفريق والصلاحيات — وظفني') };
}

// What each role may do, as the API enforces it.
const PERMISSIONS: [string, boolean, boolean, boolean][] = [
  [msg('إنشاء وظايف وإرسالها للمراجعة'), true, true, false],
  [msg('فتح بيانات التواصل مع المرشحين'), true, true, false],
  [msg('نقل المرشحين بين المراحل'), true, true, false],
  [msg('مشاهدة المتقدمين على وظايفه'), true, true, true],
  [msg('دعوة أعضاء وإدارة الاشتراك'), true, false, false],
];
const mark = (yes: boolean) => <span className={yes ? 'perm yes' : 'perm no'}>{yes ? '✓' : '—'}</span>;

export default async function Team() {
  const loc = await getLangAndT();
  const { t } = loc;
  const here = '/employer/team';
  const token = await requireStaffToken(here);
  const { data: team, forbidden } = await loadForPage(listTeam(token), here);
  const jobs = team ? await loadForPage(listCompanyJobs(token), here) : { data: null };
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الفريق والصلاحيات')}</h1>
      {!team ? (
        <Unavailable here={here} forbidden={forbidden} what={t('الفريق')} />
      ) : (
        <>
          <section className="panel" aria-labelledby="members">
            <h2 id="members" className="font-title text-title-lg text-light-on-surface">
              {t('أعضاء الفريق ({n})', { n: numberLabel(team.length, loc) })}
            </h2>
            <ul className="flex flex-col" aria-label={t('أعضاء الفريق')}>
              {team.map((m) => (
                <li
                  key={m.id}
                  className="flex flex-wrap items-center gap-gutter-md p-gutter-md border-b border-light-outline-variant last:border-b-0"
                >
                  <span className="avatar round" aria-hidden="true">
                    {m.name.trim().charAt(0)}
                  </span>
                  <div className="flex flex-col gap-1 flex-1 min-w-[12rem]">
                    <h3 dir="auto" className="font-title text-title-md text-light-on-surface">
                      {m.name}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      <span dir="ltr">{m.email}</span>
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                    {t(teamRoleLabel(m.role))} — {t(teamStatusLabel(m.status))}
                  </span>
                  {m.role !== 'company_owner' && m.status !== 'disabled' ? <MemberLink id={m.id} email={m.email} /> : null}
                </li>
              ))}
            </ul>
          </section>
          <div className="pair">
            <section className="panel" aria-labelledby="invite">
              <h2 id="invite" className="font-title text-title-lg text-light-on-surface">
                {t('ادعو عضو جديد')}
              </h2>
              <InviteForm jobs={jobs.data ?? []} />
            </section>
            <section className="panel" aria-labelledby="perms">
              <h2 id="perms" className="font-title text-title-lg text-light-on-surface">
                {t('الصلاحيات')}
              </h2>
              <table className="perms">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">{t('الصلاحية')}</span>
                    </th>
                    <th scope="col">{t('صاحب الشركة')}</th>
                    <th scope="col">{t('توظيف')}</th>
                    <th scope="col">{t('قسم')}</th>
                  </tr>
                </thead>
                <tbody>
                  {PERMISSIONS.map(([what, owner, recruiter, manager]) => (
                    <tr key={what}>
                      <th scope="row">{what}</th>
                      <td>{mark(owner)}</td>
                      <td>{mark(recruiter)}</td>
                      <td>{mark(manager)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
