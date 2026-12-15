-- تنبيهات الوظايف فورية: الإيميل يوصل بعد نزول الوظيفة بدقايق (الـ cron كل ربع ساعة)، بحد أقصى إيميل في الساعة لكل متقدم،
-- وفيه كل الوظايف الجديدة المناسبة (5 على الأكتر). اللي وافق على النص القديم (v1: مرتين في الأسبوع) يفضل على نفس الحد لحد ما يوافق على النص الجديد.

INSERT INTO app.consent_texts(purpose, version, body_ar, published_at)
VALUES ('job_alerts', 'v2',
        'أوافق إن وظفني يبعتلي إيميل لما تنزل وظايف جديدة مناسبة لاختياري، بحد أقصى إيميل في الساعة، وأقدر ألغي في أي وقت من الملف أو من لينك الإلغاء في الإيميل.',
        now())
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION app.job_alert_pending(p_limit int)
RETURNS TABLE (candidate_id uuid, email text, jobs jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.id, c.email, j.jobs
FROM app.candidates c
JOIN app.consents k ON k.candidate_id = c.id AND k.purpose = 'job_alerts' AND k.withdrawn_at IS NULL
                   AND k.company_id IS NULL AND k.job_id IS NULL
LEFT JOIN app.job_alert_prefs p ON p.candidate_id = c.id
CROSS JOIN LATERAL (
  SELECT jsonb_agg(jsonb_build_object('title', x.title, 'company', x.company_name, 'city', x.city, 'slug', x.slug) ORDER BY x.published_at DESC) AS jobs
  FROM (SELECT l.title, l.company_name, l.city, l.slug, l.published_at
          FROM app.public_job_list() l
         WHERE l.published_at > coalesce(p.last_digest_at, k.granted_at)
           AND (coalesce(cardinality(p.categories), 0) = 0 OR l.category::text = ANY (p.categories))
         ORDER BY l.published_at DESC LIMIT 5) x
) j
WHERE c.email IS NOT NULL AND c.anonymized_at IS NULL AND j.jobs IS NOT NULL
  AND (p.last_digest_at IS NULL
       OR p.last_digest_at < now() - CASE WHEN k.text_version = 'v1' THEN interval '3 days' ELSE interval '1 hour' END)
ORDER BY c.id
LIMIT p_limit
$$;

GRANT EXECUTE ON FUNCTION app.job_alert_pending(int) TO app_jobs;
