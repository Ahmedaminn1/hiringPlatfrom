-- =====================================================================
-- Migration 079: CVs left on the CV page with no account.
-- Run after every migration:  psql -v ON_ERROR_STOP=1 -f tests/cv_leads_test.sql
-- Any failure stops the file with an EXCEPTION; every success prints PASS.
-- Rules under test:
--   * anyone can leave a CV or a link, and one of them has to be there; nobody but an admin reads or changes anything
--   * the same phone and email is one row: the new details win, a file that was not sent again stays, a replaced one is queued
--   * attempts are counted per phone and per address
--   * the key of a file comes only from cv_lead_open, which logs the admin; deleting a row queues its file
-- =====================================================================
SET search_path = app, public;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tester') THEN CREATE ROLE tester LOGIN; GRANT app_user TO tester; END IF;
END $$;

CREATE OR REPLACE FUNCTION app.expect_error(p_sql text, p_like text, p_label text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql;
  EXCEPTION WHEN others THEN
    IF SQLERRM ILIKE '%' || p_like || '%' THEN RAISE NOTICE 'PASS %', p_label; RETURN; END IF;
    RAISE EXCEPTION '% FAIL: wrong error: %', p_label, SQLERRM;
  END;
  RAISE EXCEPTION '% FAIL: statement succeeded', p_label;
END $$;
GRANT EXECUTE ON FUNCTION app.expect_error(text,text,text) TO app_user;

INSERT INTO admin_users(id,full_name,email) VALUES ('ad000000-0000-0000-0000-000000000001','Admin','admin@cv.test');
INSERT INTO companies(id,name,status,verification) VALUES ('a0000000-0000-0000-0000-000000000001','Company A','active','verified');
INSERT INTO staff_users(id,company_id,full_name,email,role) VALUES
 ('a1000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000001','Owner A','oa@a.test','company_owner');

-- ---------- anyone leaves a CV ----------
SET ROLE tester;
BEGIN;
SELECT app.cv_lead_save(' منى التجريبية ', '+201000000001', 'Mona@cv.test', 'sales', 'القاهرة', '0-2', 9000, '  ', NULL,
                        'cv-leads/00000000-0000-4000-8000-000000000001.pdf', 'cv.pdf', 'cv-form-v1');
SELECT app.cv_lead_save('عمر التجريبي', '+201000000002', 'omar@cv.test', NULL, 'أسوان', NULL, NULL, NULL, 'https://linkedin.com/in/omar',
                        NULL, 'ignored.pdf', 'cv-form-v1');
SELECT app.expect_error($$SELECT * FROM app.cv_leads$$, 'permission denied', 'V1 the whole row, with the key, is not readable');
DO $$ BEGIN
  IF (SELECT count(id) FROM app.cv_leads) <> 0 THEN RAISE EXCEPTION 'V2 FAIL a visitor reads rows'; END IF;
  RAISE NOTICE 'PASS V2 a visitor leaves a CV or a link and reads nothing back';
END $$;
SELECT app.expect_error($$SELECT app.cv_lead_save('بلا ملف', '+201000000003', 'none@cv.test', 'sales', 'القاهرة', NULL, NULL, NULL, NULL, NULL, NULL, 'cv-form-v1')$$, 'check constraint', 'V3 a CV or a link has to be there');
SELECT app.expect_error($$SELECT app.cv_lead_save('مكان غلط', '+201000000003', 'none@cv.test', 'sales', 'cairo', NULL, NULL, NULL, 'https://a.test', NULL, NULL, 'cv-form-v1')$$, 'check constraint', 'V3b the governorate is one of the 27');
SELECT app.expect_error($$SELECT app.cv_lead_save('ملف غيره', '+201000000003', 'none@cv.test', 'sales', 'القاهرة', NULL, NULL, NULL, NULL, 'cv/c0000000-0000-0000-0000-000000000001/x.pdf', 'x.pdf', 'cv-form-v1')$$, 'check constraint', 'V3c a row cannot point at another person''s file');
SELECT app.expect_error($$SELECT app.cv_lead_save('بلا موافقة', '+201000000003', 'none@cv.test', 'sales', 'القاهرة', NULL, NULL, NULL, 'https://a.test', NULL, NULL, NULL)$$, 'null value', 'V3d no row without a consent');
SELECT app.expect_error($$INSERT INTO app.cv_leads(full_name,phone,email,governorate,link,consent_version) VALUES ('x y','+201000000004','x@cv.test','قنا','https://a.test','cv-form-v1')$$, 'permission denied', 'V4 nobody inserts directly');
SELECT app.expect_error($$DELETE FROM app.cv_leads$$, 'permission denied', 'V4b nobody deletes directly');
SELECT app.expect_error($$SELECT count(*) FROM app.cv_lead_tries$$, 'permission denied', 'V4c the counters are closed');
SELECT app.expect_error($$SELECT app.cv_lead_open(gen_random_uuid())$$, 'forbidden', 'V5 a visitor opens no file');
SELECT app.expect_error($$SELECT app.cv_lead_delete(gen_random_uuid())$$, 'forbidden', 'V5b a visitor deletes nothing');
COMMIT;

-- ---------- the same person again ----------
BEGIN;
SELECT app.cv_lead_save('منى محمد', '+201000000001', 'mona@CV.test', 'marketing', 'الجيزة', '3-5', NULL, 'متاحة من أول الشهر',
                        'https://linkedin.com/in/mona', NULL, NULL, 'cv-form-v1');
COMMIT;
RESET ROLE;
DO $$ DECLARE r app.cv_leads; BEGIN
  SELECT * INTO STRICT r FROM app.cv_leads WHERE phone = '+201000000001';
  IF r.full_name <> 'منى محمد' OR r.category <> 'marketing' OR r.governorate <> 'الجيزة' OR r.expected_salary IS NOT NULL THEN
    RAISE EXCEPTION 'V6 FAIL old details stayed: %', r; END IF;
  IF r.storage_key IS DISTINCT FROM 'cv-leads/00000000-0000-4000-8000-000000000001.pdf' OR r.file_name <> 'cv.pdf' OR NOT r.has_cv THEN
    RAISE EXCEPTION 'V6 FAIL the file was lost'; END IF;
  IF EXISTS (SELECT 1 FROM app.storage_deletions) THEN RAISE EXCEPTION 'V6 FAIL a file in use was queued'; END IF;
  IF (SELECT count(*) FROM app.cv_leads) <> 2 THEN RAISE EXCEPTION 'V6 FAIL a second row was made'; END IF;
  RAISE NOTICE 'PASS V6 the same phone and email is one row: the new details win and the file stays';
END $$;
UPDATE app.cv_leads SET status = 'contacted' WHERE phone = '+201000000001';
SET ROLE tester;
BEGIN;
SELECT app.cv_lead_save('منى محمد', '+201000000001', 'mona@cv.test', 'marketing', 'الجيزة', '3-5', NULL, NULL, NULL,
                        'cv-leads/00000000-0000-4000-8000-000000000002.docx', 'new.docx', 'cv-form-v1');
SELECT app.cv_lead_save('حد تاني', '+201000000001', 'other@cv.test', 'sales', 'قنا', NULL, NULL, NULL, 'https://b.test', NULL, NULL, 'cv-form-v1');
COMMIT;
RESET ROLE;
DO $$ BEGIN
  IF (SELECT array_agg(storage_key) FROM app.storage_deletions) IS DISTINCT FROM ARRAY['cv-leads/00000000-0000-4000-8000-000000000001.pdf'] THEN
    RAISE EXCEPTION 'V7 FAIL the replaced file is not queued'; END IF;
  IF (SELECT status || ' ' || file_name FROM app.cv_leads WHERE email = 'mona@cv.test') <> 'new new.docx' THEN RAISE EXCEPTION 'V7 FAIL row'; END IF;
  IF (SELECT count(*) FROM app.cv_leads WHERE phone = '+201000000001') <> 2 THEN RAISE EXCEPTION 'V7 FAIL another email wrote over the row'; END IF;
  RAISE NOTICE 'PASS V7 a new file replaces the old one and queues it, the person is new again, and another email is another row';
END $$;

-- ---------- attempts ----------
SET ROLE tester;
BEGIN;
DO $$ BEGIN FOR i IN 1..5 LOOP PERFORM app.cv_lead_try(repeat('a', 64), repeat('1', 64)); END LOOP; END $$;
SELECT app.expect_error($$SELECT app.cv_lead_try(repeat('a', 64), repeat('2', 64))$$, 'too_many_requests', 'V8 a sixth try from one phone in a day is refused');
DO $$ BEGIN FOR i IN 1..35 LOOP PERFORM app.cv_lead_try(lpad(i::text, 64, '0'), repeat('1', 64)); END LOOP; END $$;
SELECT app.expect_error($$SELECT app.cv_lead_try(repeat('b', 64), repeat('1', 64))$$, 'too_many_requests', 'V8b the forty-first try from one address in an hour is refused');
SELECT app.cv_lead_try(repeat('b', 64), repeat('3', 64));
SELECT app.expect_error($$SELECT app.cv_lead_try('+201000000001', repeat('3', 64))$$, 'check constraint', 'V8c only a hash is kept, never a phone');
COMMIT;
RESET ROLE;
UPDATE app.cv_lead_tries SET at = now() - interval '61 minutes' WHERE who = 'ip:' || repeat('1', 64);
UPDATE app.cv_lead_tries SET at = now() - interval '25 hours' WHERE who = 'phone:' || repeat('a', 64);
SET ROLE tester;
BEGIN;
SELECT app.cv_lead_try(repeat('a', 64), repeat('1', 64));
COMMIT;
RESET ROLE;
DO $$ BEGIN
  IF (SELECT count(*) FROM app.cv_lead_tries WHERE who = 'phone:' || repeat('a', 64)) <> 1 THEN RAISE EXCEPTION 'V9 FAIL old counters stayed'; END IF;
  RAISE NOTICE 'PASS V9 the limits pass with time and old counters go';
END $$;

-- ---------- a company sees nothing ----------
SET ROLE tester;
BEGIN;
SET LOCAL app.actor_kind='staff'; SET LOCAL app.company_id='a0000000-0000-0000-0000-000000000001'; SET LOCAL app.user_id='a1000000-0000-0000-0000-000000000001';
DO $$ DECLARE n int; BEGIN
  IF (SELECT count(id) FROM app.cv_leads) <> 0 THEN RAISE EXCEPTION 'V10 FAIL a company reads rows'; END IF;
  UPDATE app.cv_leads SET status = 'contacted'; GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 0 THEN RAISE EXCEPTION 'V10 FAIL a company changes rows'; END IF;
  RAISE NOTICE 'PASS V10 a company reads and changes nothing';
END $$;
SELECT app.expect_error($$SELECT app.cv_lead_open(gen_random_uuid())$$, 'forbidden', 'V10b a company opens no file');
COMMIT;

-- ---------- the platform's team ----------
BEGIN;
SET LOCAL app.actor_kind='admin'; SET LOCAL app.user_id='ad000000-0000-0000-0000-000000000001';
DO $$ DECLARE lid uuid; BEGIN
  IF (SELECT count(id) FROM app.cv_leads) <> 3 THEN RAISE EXCEPTION 'V11 FAIL an admin does not see every row'; END IF;
  SELECT id INTO lid FROM app.cv_leads WHERE email = 'mona@cv.test';
  UPDATE app.cv_leads SET status = 'contacted' WHERE id = lid;
  IF app.cv_lead_open(lid) <> 'cv-leads/00000000-0000-4000-8000-000000000002.docx' THEN RAISE EXCEPTION 'V11 FAIL key'; END IF;
  IF NOT EXISTS (SELECT 1 FROM app.audit_log WHERE action = 'cv_lead.open' AND entity_id = lid AND actor_id = 'ad000000-0000-0000-0000-000000000001') THEN
    RAISE EXCEPTION 'V11 FAIL opening a file is not logged'; END IF;
  PERFORM app.cv_lead_delete(lid);
  IF EXISTS (SELECT 1 FROM app.cv_leads WHERE id = lid) THEN RAISE EXCEPTION 'V11 FAIL still there'; END IF;
  IF NOT EXISTS (SELECT 1 FROM app.audit_log WHERE action = 'cv_lead.delete' AND entity_id = lid) THEN RAISE EXCEPTION 'V11 FAIL delete is not logged'; END IF;
  RAISE NOTICE 'PASS V11 an admin reads, marks, opens (logged) and deletes (logged)';
END $$;
SELECT app.expect_error($$SELECT storage_key FROM app.cv_leads$$, 'permission denied', 'V12 not even an admin reads the key as a column');
SELECT app.expect_error($$UPDATE app.cv_leads SET phone = '+201000000009'$$, 'permission denied', 'V12b an admin changes the state only');
SELECT app.expect_error($$SELECT app.cv_lead_open((SELECT id FROM app.cv_leads WHERE email = 'omar@cv.test'))$$, 'document_not_found', 'V12c a link has no file to open');
SELECT app.expect_error($$SELECT app.cv_lead_delete(gen_random_uuid())$$, 'cv_lead_not_found', 'V12d deleting an unknown row says so');
COMMIT;
RESET ROLE;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM app.storage_deletions WHERE storage_key = 'cv-leads/00000000-0000-4000-8000-000000000002.docx') THEN
    RAISE EXCEPTION 'V13 FAIL the file of a deleted row stays in the bucket'; END IF;
  RAISE NOTICE 'PASS V13 the file of a deleted row is queued for deletion';
END $$;

-- ---------- a field that is not in the list (migration 080) ----------
SET ROLE tester;
BEGIN;
SELECT app.cv_lead_save('هدى التجريبية', '+201000000005', 'hoda@cv.test', NULL, 'قنا', NULL, NULL, NULL, 'https://c.test', NULL, NULL, 'cv-form-v1', ' مصمم ديكور ');
SELECT app.cv_lead_save('سيف التجريبي', '+201000000006', 'seif@cv.test', 'sales', 'قنا', NULL, NULL, NULL, 'https://d.test', NULL, NULL, 'cv-form-v1', 'مصمم ديكور');
COMMIT;
BEGIN;
SET LOCAL app.actor_kind='admin'; SET LOCAL app.user_id='ad000000-0000-0000-0000-000000000001';
DO $$ BEGIN
  IF (SELECT category_other FROM app.cv_leads WHERE email = 'hoda@cv.test') IS DISTINCT FROM 'مصمم ديكور' THEN RAISE EXCEPTION 'V14 FAIL words'; END IF;
  IF (SELECT category_other FROM app.cv_leads WHERE email = 'seif@cv.test') IS NOT NULL THEN RAISE EXCEPTION 'V14 FAIL words beside a listed field'; END IF;
  RAISE NOTICE 'PASS V14 the words are kept only for a field that is not in the list';
END $$;
COMMIT;
SET ROLE tester;
BEGIN;
SELECT app.cv_lead_save('هدى التجريبية', '+201000000005', 'hoda@cv.test', 'design', 'قنا', NULL, NULL, NULL, 'https://c.test', NULL, NULL, 'cv-form-v1');
COMMIT;
RESET ROLE;
DO $$ BEGIN
  IF (SELECT category_other FROM app.cv_leads WHERE email = 'hoda@cv.test') IS NOT NULL THEN RAISE EXCEPTION 'V15 FAIL the old words stayed'; END IF;
  RAISE NOTICE 'PASS V15 the API of 079 still saves, and a listed field clears the words';
END $$;
