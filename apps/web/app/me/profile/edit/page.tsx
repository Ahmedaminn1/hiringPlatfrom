import Link from 'next/link';
import { MIcon } from '../../../material-icons';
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
import { LinksEdit } from '../links-edit';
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
  { id: 'links', label: 'اللينكات' },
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
    <main className="stitch flex-1 max-w-6xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <Link
        href="/me/profile"
        className="inline-flex items-center gap-1 min-h-[44px] self-start font-label text-label-md text-light-primary hover:underline"
      >
        <MIcon name="arrow_forward" size={16} />
        {t('← رجوع لملفي')}
      </Link>
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('عدّل ملفك')}</h1>
      {!profile ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-gutter-lg items-start">
          <nav
            aria-label={t('أقسام الملف')}
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-2 flex lg:flex-col gap-1 overflow-x-auto"
          >
            {TABS.map((x) => (
              <Link
                key={x.id}
                href={`/me/profile/edit?tab=${x.id}`}
                aria-current={x.id === tab ? 'page' : undefined}
                className={`inline-flex items-center min-h-[44px] px-4 rounded-md whitespace-nowrap font-label text-label-lg ${x.id === tab ? 'bg-light-secondary-container text-light-on-secondary-container' : 'text-light-on-surface-variant hover:text-light-primary'}`}
              >
                {t(x.label)}
              </Link>
            ))}
          </nav>
          <div className="lg:col-span-3 flex flex-col gap-gutter-lg">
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
            {tab === 'links' ? <LinksEdit facts={profile.facts} result={one('link')} /> : null}
          </div>
        </div>
      )}
    </main>
  );
}
