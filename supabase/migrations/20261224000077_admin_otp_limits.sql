-- The sign-in limits are changed from the admin settings page.
--  * The "10 minutes" of the per-phone limit becomes a setting.
--  * Sign-in settings get a range. Without one a 0 was accepted, and that would stop every sign-in.
-- otp_issue is the function of 075 and update_settings the one of 026, with only these changes.

INSERT INTO app.platform_settings(key, value) VALUES ('otp_request_window_minutes', '10') ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION app.otp_issue(p_phone text, p_purpose text, p_code_hash text, p_ip_hash text DEFAULT NULL) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE id uuid;
BEGIN
  IF p_phone !~ '^\+[1-9][0-9]{7,14}$' THEN RAISE EXCEPTION 'invalid_phone'; END IF;
  IF p_purpose <> 'login' THEN RAISE EXCEPTION 'purpose_not_supported'; END IF;
  -- قفل خفيف على الرقم عشان طلبين متوازيين مايعدّوش الحد
  PERFORM pg_advisory_xact_lock(hashtextextended(p_phone, 0));
  IF EXISTS (SELECT 1 FROM app.otp_challenges WHERE phone_e164 = p_phone AND locked_until > now()) THEN
    RAISE EXCEPTION 'too_many_requests';          -- الرقم مقفول بعد محاولات غلط: مفيش كود جديد قبل ما القفل يخلص
  END IF;
  IF (SELECT count(*) FROM app.otp_challenges WHERE phone_e164 = p_phone AND created_at > now() - make_interval(mins => app.setting_int('otp_request_window_minutes', 10)))
       >= app.setting_int('otp_requests_per_phone', 3) THEN
    RAISE EXCEPTION 'too_many_requests';
  END IF;
  IF (SELECT count(*) FROM app.otp_challenges WHERE phone_e164 = p_phone AND created_at > now() - interval '1 day')
       >= app.setting_int('otp_requests_per_phone_day', 10) THEN
    RAISE EXCEPTION 'too_many_requests';
  END IF;
  IF p_ip_hash IS NOT NULL AND (SELECT count(*) FROM app.otp_challenges WHERE ip_hash = p_ip_hash AND created_at > now() - interval '1 hour')
       >= app.setting_int('otp_requests_per_ip_hour', 30) THEN
    RAISE EXCEPTION 'too_many_requests';
  END IF;
  UPDATE app.otp_challenges SET consumed_at = now() WHERE phone_e164 = p_phone AND purpose = p_purpose AND consumed_at IS NULL;   -- الكود القديم يبطل
  INSERT INTO app.otp_challenges(phone_e164, purpose, code_hash, ip_hash, expires_at)
  VALUES (p_phone, p_purpose, p_code_hash, p_ip_hash, now() + make_interval(secs => app.setting_int('otp_ttl_seconds', 300)))
  RETURNING otp_challenges.id INTO id;
  RETURN id;
END $$;

CREATE OR REPLACE FUNCTION app.update_settings(p_changes jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE k text; v jsonb; cur jsonb; lo numeric; hi numeric;
BEGIN
  IF NOT app.is_senior_admin() THEN RAISE EXCEPTION 'senior_admin_required'; END IF;
  IF jsonb_typeof(p_changes) <> 'object' OR p_changes = '{}' THEN RAISE EXCEPTION 'invalid_input'; END IF;
  FOR k, v IN SELECT * FROM jsonb_each(p_changes) LOOP
    SELECT value INTO cur FROM app.platform_settings WHERE key = k FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'unknown_setting'; END IF;
    IF jsonb_typeof(cur) IS DISTINCT FROM jsonb_typeof(v) THEN RAISE EXCEPTION 'setting_out_of_range'; END IF;
    IF jsonb_typeof(v) = 'number' THEN
      SELECT r.lo, r.hi INTO lo, hi FROM (VALUES
        ('coverage_threshold_pct', 0, 100), ('default_shortlist_size', 1, 50), ('data_refresh_months', 1, 24),
        ('inactive_delete_months', 6, 60), ('recording_retention_days', 7, 365), ('appeal_sla_working_days', 1, 30),
        ('deletion_sla_days', 1, 30), ('max_marketing_msgs_per_week', 0, 7), ('voice_interview_max_minutes', 1, 30),
        ('otp_requests_per_phone', 1, 20), ('otp_request_window_minutes', 1, 60), ('otp_requests_per_phone_day', 1, 100),
        ('otp_requests_per_ip_hour', 1, 1000), ('otp_ttl_seconds', 60, 900), ('otp_max_attempts', 1, 10), ('otp_lock_minutes', 1, 720),
        ('login_max_failures', 3, 20), ('login_failure_minutes', 1, 720), ('login_lock_minutes', 1, 720)
      ) AS r(key, lo, hi) WHERE r.key = k;
      IF (v::text)::numeric <> trunc((v::text)::numeric) OR (v::text)::numeric < coalesce(lo, 0) OR (v::text)::numeric > coalesce(hi, 100000) THEN
        RAISE EXCEPTION 'setting_out_of_range';
      END IF;
    END IF;
    UPDATE app.platform_settings SET value = v, updated_by = app.current_user_id(), updated_at = now() WHERE key = k;
    INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, reason, before, after)
    VALUES ('admin', app.current_user_id(), 'setting.update', 'platform_setting', k, jsonb_build_object(k, cur), jsonb_build_object(k, v));
  END LOOP;
END $$;
