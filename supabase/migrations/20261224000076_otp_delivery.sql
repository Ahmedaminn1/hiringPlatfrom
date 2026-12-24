-- What happened to a sign-in code after it was sent.
-- Meta accepts a message first and says later, by webhook, whether it arrived. The provider's message id ties the two
-- together. Rows still live for a day (purge_auth_artifacts).

ALTER TABLE app.otp_challenges
  ADD COLUMN message_id     text,
  ADD COLUMN delivery       text CHECK (delivery IN ('sent','delivered','read','failed')),
  ADD COLUMN delivery_error int;
CREATE UNIQUE INDEX otp_challenges_message_id ON app.otp_challenges(message_id) WHERE message_id IS NOT NULL;

-- The provider took the message.
CREATE FUNCTION app.otp_sent(p_challenge uuid, p_message_id text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  UPDATE app.otp_challenges SET message_id = p_message_id WHERE id = p_challenge;
$$;

-- A delivery report. Reports repeat and arrive out of order, so a status only moves forward and a failure is final.
-- False: the message is not one of ours (another system on the same Meta app).
CREATE FUNCTION app.otp_delivery(p_message_id text, p_status text, p_error int) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE ch app.otp_challenges; ranks text[] := ARRAY['sent','delivered','read'];
BEGIN
  SELECT * INTO ch FROM app.otp_challenges o WHERE o.message_id = p_message_id FOR UPDATE;
  IF ch.id IS NULL THEN RETURN false; END IF;
  IF ch.delivery IS DISTINCT FROM 'failed' AND (
       (p_status = 'failed' AND coalesce(ch.delivery, 'sent') = 'sent')
       OR coalesce(array_position(ranks, p_status), 0) > coalesce(array_position(ranks, ch.delivery), 0)) THEN
    UPDATE app.otp_challenges o SET delivery = p_status, delivery_error = p_error WHERE o.id = ch.id;
  END IF;
  RETURN true;
END $$;

REVOKE EXECUTE ON FUNCTION app.otp_sent(uuid, text), app.otp_delivery(text, text, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.otp_sent(uuid, text), app.otp_delivery(text, text, int) TO app_user;
