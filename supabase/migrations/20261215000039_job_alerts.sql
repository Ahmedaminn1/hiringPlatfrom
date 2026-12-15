-- تنبيهات الوظايف بالإيميل: المتقدم يوافق (موافقة job_alerts)، ويختار المجالات، ويوصله ملخص بالوظايف الجديدة بحد أقصى مرتين في الأسبوع.

INSERT INTO app.consent_texts(purpose, version, body_ar, published_at)
VALUES ('job_alerts', 'v1',
        'أوافق إن وظفني يبعتلي على الإيميل ملخص بالوظايف الجديدة المناسبة لاختياري، بحد أقصى مرتين في الأسبوع، وأقدر ألغي في أي وقت من الملف أو من لينك الإلغاء في الإيميل.',
        now())
ON CONFLICT DO NOTHING;

-- المجالات اللي المتقدم اختارها (فاضية = كل المجالات) وآخر مرة اتبعتله فيها ملخص.
CREATE TABLE app.job_alert_prefs (
  candidate_id   uuid PRIMARY KEY REFERENCES app.candidates(id) ON DELETE CASCADE,
  categories     text[] NOT NULL DEFAULT '{}',
  last_digest_at timestamptz
);
ALTER TABLE app.job_alert_prefs ENABLE ROW LEVEL SECURITY;

-- ---------- المتقدم نفسه ----------
CREATE OR REPLACE FUNCTION app.my_job_alert_prefs() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT jsonb_build_object(
  'enabled', k.id IS NOT NULL,
  'consent_id', k.id,
  'has_email', EXISTS (SELECT 1 FROM app.candidates c WHERE c.id = app.current_candidate() AND c.email IS NOT NULL),
  'categories', coalesce((SELECT p.categories FROM app.job_alert_prefs p WHERE p.candidate_id = app.current_candidate()), '{}'::text[]),
  'text_version', t.version,
  'text_ar', t.body_ar)
FROM (SELECT 1) one
LEFT JOIN LATERAL (SELECT id FROM app.consents WHERE candidate_id = app.current_candidate() AND purpose = 'job_alerts'
                      AND company_id IS NULL AND job_id IS NULL AND withdrawn_at IS NULL) k ON true
LEFT JOIN LATERAL (SELECT version, body_ar FROM app.consent_texts WHERE purpose = 'job_alerts' AND published_at <= now()
                    ORDER BY published_at DESC, version DESC LIMIT 1) t ON true
$$;

CREATE OR REPLACE FUNCTION app.my_job_alert_prefs_set(p_categories text[]) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE cid uuid := app.current_candidate();
BEGIN
  IF cid IS NULL THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF cardinality(p_categories) > 12 OR EXISTS (
       SELECT 1 FROM unnest(p_categories) x WHERE x NOT IN (SELECT category::text FROM app.category_settings)) THEN
    RAISE EXCEPTION 'invalid_categories';
  END IF;
  INSERT INTO app.job_alert_prefs(candidate_id, categories) VALUES (cid, coalesce(p_categories, '{}'))
  ON CONFLICT (candidate_id) DO UPDATE SET categories = EXCLUDED.categories;
  RETURN app.my_job_alert_prefs();
END $$;

GRANT EXECUTE ON FUNCTION app.my_job_alert_prefs(), app.my_job_alert_prefs_set(text[]) TO app_user;

-- ---------- لينك الإلغاء من الإيميل (من غير تسجيل دخول؛ الـ API بيتأكد من توقيع اللينك الأول) ----------
CREATE OR REPLACE FUNCTION app.job_alert_unsubscribe(p_candidate uuid) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
UPDATE app.consents SET withdrawn_at = now()
 WHERE candidate_id = p_candidate AND purpose = 'job_alerts' AND withdrawn_at IS NULL
$$;
GRANT EXECUTE ON FUNCTION app.job_alert_unsubscribe(uuid) TO app_user;

-- ---------- الإرسال (الـ cron بس) ----------
-- اللي ليه موافقة شغالة وإيميل، ومرّ 3 أيام على آخر ملخص (يعني مرتين في الأسبوع على الأكتر)، وفيه وظايف جديدة منشورة من وقت آخر ملخص (أو من وقت الموافقة) في مجالاته.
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
  AND (p.last_digest_at IS NULL OR p.last_digest_at < now() - interval '3 days')
ORDER BY c.id
LIMIT p_limit
$$;

CREATE OR REPLACE FUNCTION app.job_alert_done(p_ids uuid[]) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
INSERT INTO app.job_alert_prefs(candidate_id, last_digest_at) SELECT x, now() FROM unnest(p_ids) x
ON CONFLICT (candidate_id) DO UPDATE SET last_digest_at = EXCLUDED.last_digest_at
$$;

GRANT EXECUTE ON FUNCTION app.job_alert_pending(int), app.job_alert_done(uuid[]) TO app_jobs;
