-- المتقدم بقى يختار مجال شغله (وقت ما يعمل الحساب أو من صندوق التنبيهات).
-- لو اختار، تنبيهات الوظايف تبقى من مجاله بس. لو ماختارش، زي الأول: من مجالات الوظايف اللي قدّم عليها أو حفظها.
-- باقي القواعد زي ما هي (الموافقة، المدينة أو عن بُعد، مش وظيفة قدّم عليها، حدود الإرسال).

CREATE OR REPLACE FUNCTION app.job_alert_pending(p_limit int)
RETURNS TABLE (candidate_id uuid, email text, jobs jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.id, c.email, j.jobs
FROM app.candidates c
JOIN app.consents k ON k.candidate_id = c.id AND k.purpose = 'job_alerts' AND k.withdrawn_at IS NULL
                   AND k.company_id IS NULL AND k.job_id IS NULL
LEFT JOIN app.job_alert_prefs p ON p.candidate_id = c.id
CROSS JOIN LATERAL (
  SELECT CASE WHEN cardinality(p.categories) > 0 THEN p.categories ELSE array(
           SELECT jb.category::text FROM app.applications a JOIN app.jobs jb ON jb.id = a.job_id
            WHERE a.candidate_id = c.id AND a.status <> 'draft'
           UNION
           SELECT jb.category::text FROM app.saved_jobs s JOIN app.jobs jb ON jb.id = s.job_id WHERE s.candidate_id = c.id
         ) END AS cats
) interest
CROSS JOIN LATERAL (
  SELECT jsonb_agg(jsonb_build_object('title', y.title, 'company', y.company_name, 'city', y.city, 'slug', y.slug) ORDER BY y.published_at DESC) AS jobs
  FROM (SELECT l.title, l.company_name, l.city, l.slug, l.published_at
          FROM app.public_job_list() l
         WHERE l.published_at > coalesce(p.last_digest_at, k.granted_at)
           AND (cardinality(interest.cats) = 0 OR l.category::text = ANY (interest.cats))
           AND (c.city IS NULL OR c.city = '' OR l.city = c.city OR l.workplace = 'remote')
           AND NOT EXISTS (SELECT 1 FROM app.applications a2 WHERE a2.candidate_id = c.id AND a2.job_id = l.id AND a2.status <> 'draft')
         ORDER BY l.published_at DESC LIMIT 5) y
) j
WHERE c.email IS NOT NULL AND c.anonymized_at IS NULL AND j.jobs IS NOT NULL
  AND (p.last_digest_at IS NULL
       OR p.last_digest_at < now() - CASE WHEN k.text_version = 'v1' THEN interval '3 days' ELSE interval '1 hour' END)
ORDER BY c.id
LIMIT p_limit
$$;

GRANT EXECUTE ON FUNCTION app.job_alert_pending(int) TO app_jobs;
