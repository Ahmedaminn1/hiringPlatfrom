-- Limits on sign-in codes.
--  * Per IP: 30 an hour instead of 10. Mobile networks put many people behind one address.
--  * Per phone: also 10 a day, so nobody can run up messages on one number three at a time.
-- otp_issue is the function of 005 with the daily check added; codes are kept for a day, so the count is complete.

INSERT INTO app.platform_settings(key, value) VALUES
  ('otp_requests_per_ip_hour',   '30'),
  ('otp_requests_per_phone_day', '10')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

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
  IF (SELECT count(*) FROM app.otp_challenges WHERE phone_e164 = p_phone AND created_at > now() - interval '10 minutes')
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
