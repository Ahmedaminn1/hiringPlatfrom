import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { listMyApplications, unwrapForPage } from '../../../lib/candidate';
import { FACT_STATUS, FACT_TYPES } from '../../../lib/labels';
import { getMyCv } from '../../../lib/cv';
import { APPLICATION_STATUS, myInternApplications, myPlacements, PLACEMENT_STATUS } from '../../../lib/internships';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { Progress } from '../applications/progress';
import { getProfile, type Fact } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { factAction } from './actions';
import { CvBox } from './cv-box';
import { ProfileForm } from './profile-form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ملفي — وظفني' };

const HERE = '/me/profile';

const text = (f: Fact) =>
  Object.values(f.value)
    .filter((v) => typeof v === 'string' || typeof v === 'number')
    .join(' — ');

async function load(token: string) {
  try {
    return unwrapForPage(await getProfile(token), HERE);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}

export default async function MyProfile({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const token = await requireAccessToken(HERE);
  const profile = await load(token);
  const cv = await getMyCv(token).catch(() => null);
  // What the candidate applied for and how far each got. A failed load only hides that section.
  const applied = await listMyApplications(token).catch(() => null);
  const applications = applied?.ok ? applied.data : null;
  const [internApps, placed] = await Promise.all([myInternApplications(token).catch(() => null), myPlacements(token).catch(() => null)]);
  const internApplications = internApps?.ok ? internApps.data : [];
  const placements = placed?.ok ? placed.data : [];
  return (
    <main className="wide">
      <h1>ملفي</h1>
      {sp.problem ? (
        <p className="error" role="alert">
          مقدرناش ننفّذ الخطوة. جرّب تاني.
        </p>
      ) : null}
      {!profile ? (
        <p className="error" role="alert">
          مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.
        </p>
      ) : (
        <div className="split">
          <div className="split-side">
            <section className="panel">
              <h2>قوة البروفايل</h2>
              <p>ملفك مكتمل بنسبة {profile.completeness_pct}%.</p>
              <progress value={profile.completeness_pct} max={100} aria-label="اكتمال الملف" />
              <p className="hint">
                رقمك: <span dir="ltr">{profile.phone_e164}</span>
              </p>
            </section>
            <section className="panel">
              <ul className="rows">
                <li>
                  <Link href="/me/applications">كل طلباتي</Link>
                </li>
                <li>
                  <Link href="/me/internships">تدريبي</Link>
                </li>
                <li>
                  <Link href="/me/onboarding">استلامي</Link>
                </li>
                <li>
                  <Link href="/me/account?reset=1">تغيير الباسورد</Link>
                </li>
                <li>
                  <Link href="/me/privacy">موافقاتي وبياناتي</Link>
                </li>
              </ul>
            </section>
          </div>
          <div className="split-main">
            {profile.needs_refresh ? <p className="notice">بياناتك بقالها أكتر من 6 شهور. راجعها واحفظها.</p> : null}
            <section className="panel">
              <h2>البيانات الأساسية</h2>
              <ProfileForm profile={profile} />
            </section>
            <CvBox has={cv?.ok ? cv.data.has_cv : false} uploadedAt={cv?.ok ? cv.data.uploaded_at : undefined} />
            <section className="panel" aria-labelledby="my-applications">
              <h2 id="my-applications">الوظايف اللي قدّمت عليها</h2>
              {applications === null ? (
                <p className="hint">مقدرناش نحمّل طلباتك دلوقتي.</p>
              ) : applications.length === 0 ? (
                <p className="hint">
                  لسه ما قدّمتش على وظيفة. <Link href="/jobs">شوف الوظايف</Link>
                </p>
              ) : (
                <>
                  <ul className="rows">
                    {applications.slice(0, 5).map((a) => (
                      <li key={a.id}>
                        <h3>
                          <Link href={`/jobs/${encodeURIComponent(a.job.slug)}`}>{a.job.title}</Link>
                        </h3>
                        <p className="hint">
                          {a.job.company_name ?? 'شركة غير معلنة'}
                          {a.submitted_at ? ` · اتبعت ${dateLabel(a.submitted_at)}` : ''}
                        </p>
                        <p className="status">{a.status_label_ar}</p>
                        <Progress status={a.status} />
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Link href="/me/applications">كل طلباتي ({numberLabel(applications.length)})</Link>
                  </p>
                </>
              )}
            </section>
            <section className="panel" aria-labelledby="my-internships">
              <h2 id="my-internships">تدريبي</h2>
              {internApplications.length === 0 && placements.length === 0 ? (
                <p className="hint">
                  لسه ما قدّمتش على تدريب. <Link href="/internships">شوف التدريب المدفوع</Link>
                </p>
              ) : (
                <>
                  <ul className="rows">
                    {placements.map((p) => (
                      <li key={p.id}>
                        <h3>{p.title ?? 'تدريبك'}</h3>
                        <p className="status">{PLACEMENT_STATUS[p.status]}</p>
                        <p className="hint">
                          من {dateLabel(p.starts_on)} لـ {dateLabel(p.ends_on)}
                        </p>
                      </li>
                    ))}
                    {internApplications.map((a) => (
                      <li key={a.id}>
                        <h3>طلب تدريب</h3>
                        <p className="status">{APPLICATION_STATUS[a.status]}</p>
                        <p className="hint">اتبعت {dateLabel(a.created_at)}</p>
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Link href="/me/internships">تفاصيل تدريبي</Link>
                  </p>
                </>
              )}
            </section>
            <section className="panel">
              <h2>معلومات عنك</h2>
              {profile.facts.length === 0 ? (
                <p className="hint">لسه مفيش معلومات متسجلة.</p>
              ) : (
                <ul className="rows">
                  {profile.facts.map((f) => (
                    <li key={f.id}>
                      <h3>{FACT_TYPES[f.fact_type] ?? f.fact_type}</h3>
                      <p>{text(f)}</p>
                      <p className="hint">{FACT_STATUS[f.status] ?? f.status}</p>
                      <form action={factAction} className="inline-form">
                        <input type="hidden" name="id" value={f.id} />
                        {f.status === 'extracted' ? (
                          <button className="button" type="submit" name="action" value="confirm">
                            صح
                          </button>
                        ) : null}
                        <button className="button secondary" type="submit" name="action" value="delete">
                          امسحها
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
