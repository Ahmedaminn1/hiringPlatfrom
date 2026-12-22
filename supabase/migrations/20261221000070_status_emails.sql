-- إيميل للمتقدم لما الشركة تحطه في القايمة المختصرة، أو تعيّنه، أو ترفضه. الإيميل بيتبعت مرة واحدة بس لكل تغيير،
-- ومن غير ما نبعت حاجة عن التغييرات اللي حصلت قبل الميجريشن دي.
CREATE TABLE app.status_email_state (
  one   boolean PRIMARY KEY DEFAULT true CHECK (one),
  since timestamptz NOT NULL DEFAULT now()
);
INSERT INTO app.status_email_state DEFAULT VALUES;

CREATE TABLE app.status_emails_sent (
  history_id bigint PRIMARY KEY REFERENCES app.application_status_history(id) ON DELETE CASCADE,
  sent_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE app.status_email_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.status_email_state FORCE ROW LEVEL SECURITY;
ALTER TABLE app.status_emails_sent ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.status_emails_sent FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.status_email_state, app.status_emails_sent FROM PUBLIC, app_user;

-- التغييرات اللي لسه ماتبعتش عنها إيميل: آخر تغيير للطلب بس، من الشركة، لمتقدم عنده إيميل ومش ممسوح.
-- اسم الشركة بيتشال لو الوظيفة سرية.
CREATE FUNCTION app.status_email_pending(p_limit int)
RETURNS TABLE (history_id bigint, email text, to_status text, job_title text, company_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT h.id, c.email::text, h.to_status::text, j.title, CASE WHEN j.confidential THEN NULL ELSE co.name END
  FROM app.application_status_history h
  JOIN app.applications a ON a.id = h.application_id
  JOIN app.candidates c ON c.id = a.candidate_id
  JOIN app.jobs j ON j.id = a.job_id
  JOIN app.companies co ON co.id = j.company_id
 WHERE h.changed_at > (SELECT since FROM app.status_email_state)
   AND h.changed_by_kind = 'staff'
   AND h.to_status IN ('shortlisted', 'hired', 'rejected')
   AND c.email IS NOT NULL AND c.anonymized_at IS NULL
   AND NOT EXISTS (SELECT 1 FROM app.status_emails_sent s WHERE s.history_id = h.id)
   AND NOT EXISTS (SELECT 1 FROM app.application_status_history h2 WHERE h2.application_id = h.application_id AND h2.id > h.id)
 ORDER BY h.id
 LIMIT p_limit
$$;

CREATE FUNCTION app.status_email_done(p_ids bigint[]) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
INSERT INTO app.status_emails_sent(history_id) SELECT x FROM unnest(p_ids) x ON CONFLICT DO NOTHING
$$;

REVOKE EXECUTE ON FUNCTION app.status_email_pending(int), app.status_email_done(bigint[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.status_email_pending(int), app.status_email_done(bigint[]) TO app_jobs;
