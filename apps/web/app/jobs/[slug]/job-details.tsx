import { GenderBadge } from '../../gender-badge';
import { Icon } from '../../icons';
import { commaSep, employmentLabel, hourLabel, numberLabel, shiftLabel, weekDayLabels, workplaceLabel } from '../../../lib/labels';
import type { Loc } from '../../../lib/labels';
import type { JobDetail } from '../../../lib/candidate';

/** Where, what kind of work, which days and hours, the pay. The days are all seven, the days off struck through. */
export function JobDetails({ job, loc }: { job: JobDetail; loc: Loc }) {
  const { t } = loc;
  const days = weekDayLabels(loc);
  const works = new Set(job.schedule.work_days);
  const hours =
    job.schedule.start_time && job.schedule.end_time
      ? t('من {a} إلى {b}', { a: hourLabel(job.schedule.start_time, loc), b: hourLabel(job.schedule.end_time, loc) })
      : null;
  const shift = shiftLabel(job.schedule.shift, loc);
  const weekly = job.schedule.weekly_hours ? t('{n} ساعة في الأسبوع', { n: numberLabel(job.schedule.weekly_hours, loc) }) : null;
  return (
    <dl className="jd">
      <div className="jd-box">
        <span className="jd-ico">
          <Icon name="pin" />
        </span>
        <div className="jd-text">
          <dt>{t('المكان')}</dt>
          <dd>{[job.city, job.area].filter(Boolean).join(commaSep(loc))}</dd>
        </div>
      </div>
      <div className="jd-box">
        <span className="jd-ico">
          <Icon name="briefcase" />
        </span>
        <div className="jd-text">
          <dt>{t('نوع الشغل')}</dt>
          <dd>
            {t(employmentLabel(job.employment_type))}
            <span className="jd-tag">{t(workplaceLabel(job.workplace))}</span>
            <GenderBadge code={job.gender_pref} t={t} />
          </dd>
        </div>
      </div>
      <div className="jd-wide">
        <dt>
          <Icon name="calendar" />
          {t('أيام وساعات العمل')}
        </dt>
        <dd className="jd-meta-cell">
          <ul className="jd-meta">
            {hours ? (
              <li>
                <Icon name="clock" />
                {hours}
              </li>
            ) : null}
            {weekly ? <li className="strong">{weekly}</li> : null}
            {shift ? <li>{shift}</li> : null}
          </ul>
        </dd>
        {works.size > 0 ? (
          <dd className="jd-days-cell">
            <ul className="jd-days">
              {days.map((d, i) =>
                works.has(i) ? (
                  <li key={d} className="on">
                    {d}
                  </li>
                ) : null,
              )}
            </ul>
          </dd>
        ) : null}
      </div>
      {job.typical_response_days != null ? (
        <div className="jd-box">
          <span className="jd-ico">
            <Icon name="chat" />
          </span>
          <div className="jd-text">
            <dt>{t('الرد')}</dt>
            <dd>{t('الشركة بترد غالبا خلال {n} يوم', { n: numberLabel(Math.max(1, Math.round(job.typical_response_days)), loc) })}</dd>
          </div>
        </div>
      ) : null}
    </dl>
  );
}
