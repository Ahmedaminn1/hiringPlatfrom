-- المتقدم يعرف إن حالة طلبه اتغيرت من غير ما يفتح كل طلب: الجرس بيعدّ التغييرات اللي الشركة عملتها بعد آخر مرة فتح فيها طلباته.
ALTER TABLE app.candidates ADD COLUMN notices_seen_at timestamptz NOT NULL DEFAULT now();

-- عدد الطلبات اللي الشركة حرّكتها لمراجعة أو قايمة قصيرة أو توظيف أو رفض أو قفل الوظيفة بعد آخر مرة المتقدم شافها.
-- العروض والمقابلات بتتعدّ لوحدها في الجرس، فمش داخلة هنا.
CREATE FUNCTION app.my_status_news() RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT count(DISTINCT h.application_id)::int
  FROM app.candidates c
  JOIN app.applications a ON a.candidate_id = c.id
  JOIN app.application_status_history h ON h.application_id = a.id
 WHERE app.ctx('actor_kind') = 'candidate' AND c.id = app.current_candidate()
   AND h.changed_by_kind <> 'candidate'
   AND h.to_status IN ('under_review', 'shortlisted', 'hired', 'rejected', 'job_closed')
   AND h.changed_at > c.notices_seen_at
$$;

CREATE FUNCTION app.mark_status_news_seen() RETURNS void
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
UPDATE app.candidates SET notices_seen_at = now()
 WHERE app.ctx('actor_kind') = 'candidate' AND id = app.current_candidate()
$$;

REVOKE EXECUTE ON FUNCTION app.my_status_news(), app.mark_status_news_seen() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.my_status_news(), app.mark_status_news_seen() TO app_user;
