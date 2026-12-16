import { dressCodeLabel, interviewPlatformLabel } from '../lib/labels';

interface Where {
  location: string | null;
  mode?: 'online' | 'offline';
  platform?: string | null;
  meeting_link?: string | null;
  dress_code?: string | null;
}

/** Where and how the interview happens: online (platform and link) or at the company, plus the dress code. */
export function InterviewDetails({ iv, t }: { iv: Where; t: (k: string) => string }) {
  const online = iv.mode === 'online';
  return (
    <>
      <div>
        <dt>{t('نوع المقابلة')}</dt>
        <dd>{online ? t('أونلاين') : t('من مقر الشركة')}</dd>
      </div>
      {online ? (
        <div>
          <dt>{t('المنصة')}</dt>
          <dd>
            {iv.platform ? t(interviewPlatformLabel(iv.platform)) : null}
            {iv.meeting_link ? (
              <>
                {' · '}
                <a href={iv.meeting_link} target="_blank" rel="noopener noreferrer">
                  {t('افتح لينك المقابلة')}
                </a>
              </>
            ) : null}
          </dd>
        </div>
      ) : (
        <div>
          <dt>{t('المكان')}</dt>
          <dd>{iv.location}</dd>
        </div>
      )}
      {iv.dress_code ? (
        <div>
          <dt>{t('اللبس المطلوب')}</dt>
          <dd>{t(dressCodeLabel(iv.dress_code))}</dd>
        </div>
      ) : null}
    </>
  );
}
