-- How many sign-in codes were sent, arrived, were read or failed, per day (Cairo).
-- The requests themselves are deleted after a day, so the numbers are counted apart, without a phone number or a person.

CREATE TABLE app.otp_daily_stats (
  day       date PRIMARY KEY,
  sent      int NOT NULL DEFAULT 0,
  delivered int NOT NULL DEFAULT 0,
  read      int NOT NULL DEFAULT 0,
  failed    int NOT NULL DEFAULT 0
);
ALTER TABLE app.otp_daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.otp_daily_stats FORCE ROW LEVEL SECURITY;
-- Written by the trigger and read through app.otp_stats only.
CREATE POLICY otp_daily_stats_admin ON app.otp_daily_stats FOR SELECT USING (app.is_admin());
REVOKE ALL ON app.otp_daily_stats FROM PUBLIC, app_user;

-- A message counts on the day it was asked for, once under each status it reached. "read" can come without "delivered".
CREATE FUNCTION app.count_otp_message() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE s int := (OLD.message_id IS NULL AND NEW.message_id IS NOT NULL)::int;
        changed boolean := NEW.delivery IS DISTINCT FROM OLD.delivery;
        d int; r int; f int;
BEGIN
  r := (changed AND NEW.delivery IS NOT DISTINCT FROM 'read')::int;
  d := (changed AND (NEW.delivery IS NOT DISTINCT FROM 'delivered' OR (r = 1 AND OLD.delivery IS DISTINCT FROM 'delivered')))::int;
  f := (changed AND NEW.delivery IS NOT DISTINCT FROM 'failed')::int;
  IF s + d + r + f > 0 THEN
    INSERT INTO app.otp_daily_stats AS t (day, sent, delivered, read, failed)
    VALUES ((NEW.created_at AT TIME ZONE 'Africa/Cairo')::date, s, d, r, f)
    ON CONFLICT (day) DO UPDATE SET sent = t.sent + EXCLUDED.sent, delivered = t.delivered + EXCLUDED.delivered,
                                    read = t.read + EXCLUDED.read, failed = t.failed + EXCLUDED.failed;
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER otp_message_counted AFTER UPDATE OF message_id, delivery ON app.otp_challenges
  FOR EACH ROW EXECUTE FUNCTION app.count_otp_message();

-- The messages already recorded.
INSERT INTO app.otp_daily_stats(day, sent, delivered, read, failed)
SELECT (created_at AT TIME ZONE 'Africa/Cairo')::date, count(*), count(*) FILTER (WHERE delivery IN ('delivered', 'read')),
       count(*) FILTER (WHERE delivery = 'read'), count(*) FILTER (WHERE delivery = 'failed')
  FROM app.otp_challenges WHERE message_id IS NOT NULL GROUP BY 1;

-- The last p_days days that have messages, newest first; 1 is today.
CREATE FUNCTION app.otp_stats(p_days int) RETURNS TABLE (day text, sent int, delivered int, read int, failed int)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF NOT app.is_admin() OR app.ctx('actor_kind') IS DISTINCT FROM 'admin' THEN RAISE EXCEPTION 'forbidden'; END IF;
  RETURN QUERY SELECT s.day::text, s.sent, s.delivered, s.read, s.failed FROM app.otp_daily_stats s
    WHERE s.day > (now() AT TIME ZONE 'Africa/Cairo')::date - p_days ORDER BY s.day DESC;
END $$;

REVOKE EXECUTE ON FUNCTION app.count_otp_message(), app.otp_stats(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.otp_stats(int) TO app_user;
