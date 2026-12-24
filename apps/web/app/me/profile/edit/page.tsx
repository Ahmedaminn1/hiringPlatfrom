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
import { ProjectsEdit } from '../projects-edit';
import { EducationEdit, SkillsEdit } from '../skills-education';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('عدل ملفك — وظفني') };
}

const TABS: readonly { id: string; label: string; icon: string }[] = [
  { id: 'general', label: 'البيانات الشخصية', icon: 'person' },
  { id: 'cv', label: 'السيرة الذاتية (CV)', icon: 'description' },
  { id: 'experience', label: 'الخبرات العملية', icon: 'work' },
  { id: 'skills', label: 'المهارات', icon: 'bolt' },
  { id: 'education', label: 'التعليم', icon: 'school' },
  { id: 'projects', label: 'المشاريع', icon: 'code' },
  { id: 'links', label: 'اللينكات', icon: 'link' },
];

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
  // Sent here from an application that needs a fuller profile: a way back to it, for that job's own address only.
  const back = typeof sp.back === 'string' && /^\/jobs\/[A-Za-z0-9._%-]+\/apply$/.test(sp.back) ? sp.back : null;
  const one = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string) : undefined);
  return (
    <main className="stitch edit-main flex-1 max-w-6xl w-full mx-auto px-4 sm:px-page-margin py-8 sm:py-10 flex flex-col gap-gutter-lg">
      <header className="pro-title-band flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
        <div className="flex flex-col gap-1">
          <Link
            href="/me/profile"
            className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline self-start"
          >
            <MIcon name="arrow_forward" size={20} className="turns" />
            {t('رجوع لملفي')}
          </Link>
          {back ? (
            <Link href={back} className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary self-start">
              {t('→ كمل التقديم')}
            </Link>
          ) : null}
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">{t('عدل ملفك')}</h1>
        </div>
        {profile ? (
          <span className="px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm self-start sm:self-auto">
            {t('اكتمال الملف {n}٪', { n: profile.completeness_pct })}
          </span>
        ) : null}
      </header>
      {!profile ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل ملفك دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-gutter-lg items-start">
          <nav
            aria-label={t('أقسام الملف')}
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-row lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-20 edit-tabs"
          >
            {TABS.map((x) => (
              <Link
                key={x.id}
                href={`/me/profile/edit?tab=${x.id}`}
                aria-current={x.id === tab ? 'page' : undefined}
                className={`flex items-center gap-gutter-sm px-3.5 py-2.5 rounded-lg font-label text-label-md shrink-0 text-right transition-colors ${
                  x.id === tab
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <MIcon name={x.icon} size={22} />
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
            {tab === 'projects' ? <ProjectsEdit facts={profile.facts} result={one('project')} /> : null}
            {tab === 'links' ? <LinksEdit facts={profile.facts} result={one('link')} /> : null}
          </div>
        </div>
      )}
    </main>
  );
}
