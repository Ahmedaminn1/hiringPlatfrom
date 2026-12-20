-- الشركة هي اللي بتنشر وظيفتها. الأدمن مابيراجعش قبل النشر، لكن بيخفي الوظيفة لو وصل عنها بلاغ (hide_job).
-- قواعد النشر (شركة موثّقة، اشتراك ساري، حد الباقة، المسمى من القايمة) لسه بتشتغل في app.job_publish_rules.
-- الجديد إن الشركة تقدر تكتب draft -> published و pending_review -> published (الوظايف اللي كانت واقفة في المراجعة).
-- وظيفة مرتبها بيتحدد في المقابلة ما تتنشرش من الشركة: لازم طلب الاستثناء.
-- تعديل وظيفة منشورة مابيرجعهاش للمراجعة، وهي لسه تقدر ترجع published/paused -> pending_review لو كان فيه حاجة قديمة.
CREATE OR REPLACE FUNCTION app.job_review_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = app, public AS $$
DECLARE trusted boolean := app.is_admin() OR current_user = (SELECT pg_get_userbyid(relowner) FROM pg_class WHERE oid = TG_RELID);
BEGIN
  IF trusted THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' AND NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF NEW.status::text = 'salary_exception_pending' OR (TG_OP = 'UPDATE' AND OLD.status::text = 'salary_exception_pending') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status = 'draft' THEN RETURN NEW; END IF;
  ELSIF NEW.status = 'published' AND NEW.salary_at_interview THEN
    RAISE EXCEPTION 'job_review_required' USING ERRCODE = 'insufficient_privilege';   -- مرتب يتحدد في المقابلة: بيعدّي على طلب الاستثناء بس
  ELSIF (OLD.status, NEW.status) IN (('draft', 'pending_review'), ('pending_review', 'draft'), ('published', 'pending_review'), ('paused', 'pending_review'),
                                      ('draft', 'published'), ('pending_review', 'published')) THEN
    RETURN NEW;
  END IF;
  IF NEW.status = 'published' THEN RAISE EXCEPTION 'job_review_required' USING ERRCODE = 'insufficient_privilege'; END IF;
  RAISE EXCEPTION 'job_status_change_not_allowed' USING ERRCODE = 'insufficient_privilege';
END $$;
