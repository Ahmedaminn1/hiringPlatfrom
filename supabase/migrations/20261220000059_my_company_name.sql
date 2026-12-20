-- اسم شركتي: أي عضو في الفريق يشوفه في أول القايمة الجانبية. اسم الشركة بس، من غير أي بيانات تانية.
CREATE FUNCTION app.my_company_name() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.name FROM app.companies c WHERE c.id = app.current_company()
$$;

REVOKE EXECUTE ON FUNCTION app.my_company_name() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.my_company_name() TO app_user;
