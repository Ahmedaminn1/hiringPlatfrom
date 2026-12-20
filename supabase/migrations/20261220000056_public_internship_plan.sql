-- خطة تعلّم تدريب منشور، لصفحة تفاصيل التدريب العامة. نفس شروط ظهور التدريب في القايمة العامة.
CREATE OR REPLACE FUNCTION app.public_internship_plan(p_id uuid)
RETURNS TABLE (week_from smallint, week_to smallint, title text, deliverable text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT o.week_from, o.week_to, o.title, o.deliverable
  FROM app.internship_outcomes o
  WHERE o.internship_id = p_id AND EXISTS (SELECT 1 FROM app.public_internship_list() l WHERE l.id = p_id)
  ORDER BY o.week_from, o.week_to
$$;
REVOKE EXECUTE ON FUNCTION app.public_internship_plan(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.public_internship_plan(uuid) TO app_user;
