import Link from 'next/link';
import { ApiError } from '../../../../lib/api';
import { unwrapForPage } from '../../../../lib/candidate';
import { getMyCv } from '../../../../lib/cv';
import { getMyPhoto } from '../../../../lib/photo';
import { getProfile } from '../../../../lib/profile';
import { requireAccessToken } from '../../../../lib/session';
import { getLangAndT } from '../../../../lib/i18n/server';
import { CvBox } from '../cv-box';
import { ExperienceSection } from '../experience-section';
import { PhotoBox } from '../photo-box';
import { ProfileForm } from '../profile-form';
import { EducationEdit, SkillsEdit } from '../skills-education';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('عدّل ملفك — وظفني') };
}

const TABS = [
  { id: 'general', label: 'البيانات الشخصية' },
  { id: 'cv', label: 'السيرة الذاتية (CV)' },
  { id: 'experience', label: 'الخبرات العملية' },
  { id: 'skills', label: 'المهارات' },
  { id: 'education', label: 'التعليم' },
] as const;

export default async function EditProfile({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const tab = TABS.find((x) => x.id === sp.tab)?.id ?? 'general';
  const here = `/me/profile/edit?tab=${tab}`;
  const token = await requireAccessToken(here);
  const profile = await (async () => {
    try {
      return unwrapForPage(await getProfile(token), here);
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      return null;
    }
  })();
  const cv = tab === 'cv' ? await getMyCv(token).catch(() => null) : null;
  const photo = tab === 'general' ? await getMyPhoto(token).catch(() => null) : null;
  const one = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string) : undefined);
  return (
    <main className="wide edit-profile">
      <p className="hint back-link">
        <Link href="/me/profile">{t('← رجوع لملفي')}</Link>
      </p>
      <h1>{t('عدّل ملفك')}</h1>
      {!profile ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <div className="split">
          <div className="split-side">
            <nav className="panel edit-nav" aria-label={t('أقسام الملف')}>
              <ul className="rows">
                {TABS.map((x) => (
                  <li key={x.id}>
                    <Link href={`/me/profile/edit?tab=${x.id}`} aria-current={x.id === tab ? 'page' : undefined}>
                      {t(x.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="split-main">
            {tab === 'general' ? (
              <>
                <PhotoBox has={photo?.ok ? photo.data.has_photo : false} initial={profile.full_name.trim().charAt(0)} stamp={Date.now()} />
                <ProfileForm profile={profile} />
              </>
            ) : null}
            {tab === 'cv' ? (
              <CvBox
                has={cv?.ok ? cv.data.has_cv : false}
                uploadedAt={cv?.ok ? cv.data.uploaded_at : undefined}
                fileName={cv?.ok ? cv.data.file_name : undefined}
                next="/me/profile/edit?tab=cv"
              />
            ) : null}
            {tab === 'experience' ? <ExperienceSection facts={profile.facts} result={one('exp')} /> : null}
            {tab === 'skills' ? <SkillsEdit facts={profile.facts} result={one('skill')} /> : null}
            {tab === 'education' ? <EducationEdit facts={profile.facts} result={one('edu')} /> : null}
          </div>
        </div>
      )}
    </main>
  );
}
