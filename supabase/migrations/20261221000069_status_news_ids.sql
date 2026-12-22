-- أي طلبات بالظبط حالتها اتغيّرت من الشركة بعد آخر مرة المتقدم فتح طلباته (نفس شرط العدّاد في my_status_news).
CREATE FUNCTION app.my_status_news_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT DISTINCT h.application_id
  FROM app.candidates c
  JOIN app.applications a ON a.candidate_id = c.id
  JOIN app.application_status_history h ON h.application_id = a.id
 WHERE app.ctx('actor_kind') = 'candidate' AND c.id = app.current_candidate()
   AND h.changed_by_kind <> 'candidate'
   AND h.to_status IN ('under_review', 'shortlisted', 'hired', 'rejected', 'job_closed')
   AND h.changed_at > c.notices_seen_at
$$;

REVOKE EXECUTE ON FUNCTION app.my_status_news_ids() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.my_status_news_ids() TO app_user;
