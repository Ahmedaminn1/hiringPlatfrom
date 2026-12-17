-- Candidate accounts: the first time a candidate proves the phone with a code (OTP), then makes an account (name, email,
-- password). After that they sign in with email + password or phone + password. The code stays for the first time and for a
-- forgotten password. Same design as staff sign-in (migration 016): the password hash lives in a table the API role cannot read,
-- the server checks the hash itself, and the database counts failures and locks the account (5 in 15 minutes, 15 minutes).

CREATE TABLE app.candidate_credentials (
  candidate_id        uuid PRIMARY KEY REFERENCES app.candidates(id) ON DELETE CASCADE,
  password_hash       text NOT NULL CONSTRAINT candidate_credentials_hash_phc CHECK (password_hash ~ '^\$(pbkdf2-sha256|argon2id|scrypt)\$\S{40,}$'),
  password_changed_at timestamptz NOT NULL DEFAULT now(),
  failed_attempts     smallint NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  last_failed_at      timestamptz,
  locked_until        timestamptz
);
ALTER TABLE app.candidate_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.candidate_credentials FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.candidate_credentials FROM app_user;

-- One account per email (an anonymised candidate gives theirs up).
CREATE UNIQUE INDEX candidates_email_key ON app.candidates (email) WHERE email IS NOT NULL AND anonymized_at IS NULL;

-- Whether the signed-in candidate already made an account, with what they entered.
CREATE FUNCTION app.candidate_account() RETURNS TABLE (has_account boolean, full_name text, email citext, phone_e164 text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM app.candidate_credentials k WHERE k.candidate_id = c.id), c.full_name, c.email, c.phone_e164
    FROM app.candidates c
   WHERE c.id = app.current_candidate() AND app.ctx('actor_kind') = 'candidate' AND c.anonymized_at IS NULL
$$;

-- Makes the account, or sets a new password (after a code, for a forgotten one). The caller is the candidate; the phone was
-- proven by the code that opened this session.
CREATE FUNCTION app.candidate_account_set(p_full_name text, p_email citext, p_password_hash text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE cid uuid := app.current_candidate();
BEGIN
  IF app.ctx('actor_kind') IS DISTINCT FROM 'candidate' OR cid IS NULL THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF length(btrim(coalesce(p_full_name, ''))) < 2 THEN RAISE EXCEPTION 'invalid_input'; END IF;
  IF EXISTS (SELECT 1 FROM app.candidates WHERE email = p_email AND id <> cid AND anonymized_at IS NULL) THEN
    RAISE EXCEPTION 'email_taken';
  END IF;
  UPDATE app.candidates SET full_name = btrim(p_full_name), email = p_email, data_updated_at = now() WHERE id = cid;
  INSERT INTO app.candidate_credentials(candidate_id, password_hash) VALUES (cid, p_password_hash)
  ON CONFLICT (candidate_id) DO UPDATE
     SET password_hash = EXCLUDED.password_hash, password_changed_at = now(), failed_attempts = 0, last_failed_at = NULL, locked_until = NULL;
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id) VALUES ('candidate', cid, 'candidate.account_set', 'candidate', cid);
END $$;

-- Sign-in. The identifier is an email or a phone in +E.164. Nothing comes back for an unknown or password-less account.
CREATE FUNCTION app.candidate_login_lookup(p_identifier text)
RETURNS TABLE (candidate_id uuid, password_hash text, locked boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT c.id, k.password_hash, coalesce(k.locked_until > now(), false)
    FROM app.candidates c JOIN app.candidate_credentials k ON k.candidate_id = c.id
   WHERE c.anonymized_at IS NULL
     AND ((position('@' in p_identifier) > 0 AND c.email = p_identifier::citext) OR (position('@' in p_identifier) = 0 AND c.phone_e164 = p_identifier))
$$;

-- status: ok | invalid | locked. Returns a status instead of raising, so the failure counter survives.
CREATE FUNCTION app.candidate_login_record(p_candidate uuid, p_success boolean) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE k app.candidate_credentials; n int;
BEGIN
  SELECT * INTO k FROM app.candidate_credentials WHERE candidate_id = p_candidate FOR UPDATE;
  IF k.candidate_id IS NULL THEN RAISE EXCEPTION 'invalid_account'; END IF;
  IF k.locked_until > now() THEN RETURN 'locked'; END IF;
  IF p_success THEN
    UPDATE app.candidate_credentials SET failed_attempts = 0, last_failed_at = NULL, locked_until = NULL WHERE candidate_id = p_candidate;
    INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id) VALUES ('candidate', p_candidate, 'auth.candidate_login', 'candidate', p_candidate);
    RETURN 'ok';
  END IF;
  n := CASE WHEN k.last_failed_at > now() - make_interval(mins => app.setting_int('login_failure_minutes', 15))
            THEN k.failed_attempts + 1 ELSE 1 END;
  IF n >= app.setting_int('login_max_failures', 5) THEN
    UPDATE app.candidate_credentials SET failed_attempts = 0, last_failed_at = now(),
           locked_until = now() + make_interval(mins => app.setting_int('login_lock_minutes', 15))
     WHERE candidate_id = p_candidate;
    INSERT INTO app.audit_log(actor_kind, action, entity_type, entity_id, reason) VALUES ('system', 'auth.candidate_locked', 'candidate', p_candidate, 'too_many_failed_logins');
    RETURN 'locked';
  END IF;
  UPDATE app.candidate_credentials SET failed_attempts = n, last_failed_at = now() WHERE candidate_id = p_candidate;
  RETURN 'invalid';
END $$;

REVOKE EXECUTE ON FUNCTION app.candidate_account(), app.candidate_account_set(text, citext, text),
  app.candidate_login_lookup(text), app.candidate_login_record(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.candidate_account(), app.candidate_account_set(text, citext, text),
  app.candidate_login_lookup(text), app.candidate_login_record(uuid, boolean) TO app_user;
