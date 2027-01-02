import { loadForAdmin } from '../../../lib/admin-page';
import { getAdminTeam, SECTIONS, type Member } from '../../../lib/admin-team';
import { getLangAndT } from '../../../lib/i18n/server';
import { Chip } from '../../status-chip';
import { Outcome } from '../outcome';
import { saveMember } from './actions';
import { AddForm, NewLink } from './forms';
import { Matrix } from './matrix';
import './team.css';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('فريق الإدارة — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/team';

export default async function AdminTeam({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const team = await loadForAdmin(HERE, getAdminTeam);
  const members = team?.filter((m) => m.role === 'admin') ?? [];
  const summary = (m: Member) => SECTIONS.filter((s) => s.boxes.some((b) => m.permissions.includes(b.key))).map((s) => t(s.name));
  return (
    <main className="stitch team-page">
      <header className="area-band">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('فريق الإدارة')}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('كل موظف له حسابه، ومبيشوفش غير اللي تعلم عليه. إنت بس اللي تقدر تغير الصلاحيات.')}
        </p>
      </header>
      <Outcome sp={sp} done={t('التعديل اتحفظ.')} />
      {!team ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الفريق دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <section aria-labelledby="members-h">
            <h2 id="members-h" className="font-headline text-headline-md text-light-on-surface">
              {t('الموظفين')}
            </h2>
            {members.length === 0 ? (
              <p className="text-light-on-surface-variant">{t('لسه مضفتش حد. ضيف أول موظف من تحت.')}</p>
            ) : (
              <ul className="team-list">
                {members.map((m) => (
                  <li key={m.id}>
                    <div className="team-head">
                      <strong className="font-title text-title-md">
                        <bdi>{m.full_name}</bdi>
                      </strong>
                      {m.department ? <Chip tone="neutral">{m.department}</Chip> : null}
                      <span dir="ltr">{m.email}</span>
                      {m.status === 'disabled' ? (
                        <Chip tone="bad">{t('موقوف')}</Chip>
                      ) : m.has_password ? (
                        <Chip tone="good">{t('شغال')}</Chip>
                      ) : (
                        <Chip tone="warn">{t('لسه معملش الباسورد')}</Chip>
                      )}
                    </div>
                    <p className="text-light-on-surface-variant">{summary(m).join('، ') || t('مفيش صلاحيات لسه.')}</p>
                    <details className="admin-fold">
                      <summary>{t('عدل صلاحياته')}</summary>
                      <form action={saveMember} className="form">
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="active" value={m.status === 'active' ? '1' : '0'} />
                        <label htmlFor={`name-${m.id}`}>{t('اسم الموظف')}</label>
                        <input id={`name-${m.id}`} name="full_name" defaultValue={m.full_name} required minLength={2} maxLength={80} />
                        <label htmlFor={`dept-${m.id}`}>{t('القسم')}</label>
                        <input id={`dept-${m.id}`} name="department" defaultValue={m.department} maxLength={60} list="departments" />
                        <Matrix t={t} picked={m.permissions} />
                        <div className="team-actions">
                          <button className="button" type="submit">
                            {t('احفظ')}
                          </button>
                          <button
                            className="button secondary"
                            type="submit"
                            name="toggle"
                            value={m.status === 'active' ? 'disable' : 'enable'}
                          >
                            {m.status === 'active' ? t('وقف الحساب') : t('شغل الحساب')}
                          </button>
                        </div>
                      </form>
                    </details>
                    {m.status === 'active' ? <NewLink id={m.id} email={m.email} /> : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="add-h">
            <h2 id="add-h" className="font-headline text-headline-md text-light-on-surface">
              {t('ضيف موظف')}
            </h2>
            {/* Departments already written are offered again, so one is not spelled two ways. */}
            <datalist id="departments">
              {[...new Set(members.map((m) => m.department).filter(Boolean))].map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
            <AddForm>
              <Matrix t={t} picked={[]} />
            </AddForm>
          </section>
        </>
      )}
    </main>
  );
}
