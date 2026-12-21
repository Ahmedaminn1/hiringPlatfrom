-- الأدمن يوقف شركة في أي وقت، والإيقاف بيوقف الشغل فعلاً.
--
-- 1. إيقاف الشركة (suspend_company): الأدمن الأعلى (senior_admin) يوقفها لوحده بسبب مكتوب. الأدمن العادي لسه محتاج موافقة أدمن أعلى
--    تاني (approve_admin_action) زي الأول. كل إيقاف بيتسجل في admin_actions وaudit_log، ويتلغي بـ unsuspend_company أو revert.
-- 2. قبل كده الإيقاف كان بيغيّر حالة الشركة بس ومفيش حاجة بتقرأها. دلوقتي subscription_allows_activity بترجع false لشركة موقوفة،
--    فالوظايف بتختفي من الموقع، ومحدش يقدّم عليها، والشركة ماتنشرش ولا تحدد مقابلات ولا تبعت عروض جديدة. المتقدمين الحاليين والمقابلات
--    والعروض الجارية بتفضل ظاهرة للشركة، زي مهلة الاشتراك المنتهي.

CREATE OR REPLACE FUNCTION app.subscription_allows_activity(p_company uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT app.effective_subscription_status(p_company) IN ('trial','active','grace')
     AND NOT EXISTS (SELECT 1 FROM app.companies c WHERE c.id = p_company AND c.status = 'suspended')
$$;

-- الإيقاف من أدمن أعلى مالوش موافقة ثانية، فالعمود approved_by بيفضل فاضي. لو فيه موافقة، لازم تكون من حد غير اللي نفّذ.
ALTER TABLE app.admin_actions DROP CONSTRAINT IF EXISTS admin_actions_check;
ALTER TABLE app.admin_actions ADD CONSTRAINT admin_actions_suspend_approval
  CHECK (action <> 'suspend_company' OR approved_by IS NULL OR approved_by <> performed_by);

CREATE OR REPLACE FUNCTION app.perform_admin_action(p_action app.admin_action_kind, p_target_type text, p_target uuid, p_reason text,
                                                    p_note text, p_approval_hash text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE ap app.admin_action_approvals; comp uuid; aid uuid; expected text;
BEGIN
  IF NOT app.is_admin() OR app.ctx('actor_kind') IS DISTINCT FROM 'admin' THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF coalesce(btrim(p_reason), '') !~ '^[a-z_]{3,40}$' THEN RAISE EXCEPTION 'reason_required'; END IF;
  IF p_note IS NOT NULL AND length(p_note) > 1000 THEN RAISE EXCEPTION 'note_too_long'; END IF;
  expected := CASE WHEN p_action IN ('disable_account','enable_account') THEN 'staff_user'
                   WHEN p_action IN ('hide_job','unhide_job') THEN 'job'
                   WHEN p_action IN ('suspend_company','unsuspend_company') THEN 'company' END;
  IF expected IS NULL THEN RAISE EXCEPTION 'action_not_supported'; END IF;   -- verify/reject company: the verification routes
  IF p_target_type IS DISTINCT FROM expected THEN RAISE EXCEPTION 'invalid_target'; END IF;
  IF p_action = 'suspend_company' AND NOT app.is_senior_admin() THEN
    SELECT * INTO ap FROM app.admin_action_approvals
     WHERE token_hash = p_approval_hash AND used_at IS NULL AND expires_at > now()
       AND action = p_action AND target_type = p_target_type AND target_id = p_target FOR UPDATE;
    IF ap.id IS NULL OR ap.approved_by = app.current_user_id() THEN RAISE EXCEPTION 'second_admin_required'; END IF;
    UPDATE app.admin_action_approvals SET used_at = now() WHERE id = ap.id;
  END IF;
  comp := app.apply_admin_effect(p_action, p_target);
  INSERT INTO app.admin_actions(action, target_type, target_id, reason_code, note, performed_by, approved_by)
  VALUES (p_action, p_target_type, p_target, p_reason, nullif(btrim(p_note), ''), app.current_user_id(), ap.approved_by)
  RETURNING id INTO aid;
  INSERT INTO app.audit_log(actor_kind, actor_id, company_id, action, entity_type, entity_id, reason, after)
  VALUES ('admin', app.current_user_id(), comp, 'admin.' || p_action, p_target_type, p_target, p_reason,
          jsonb_build_object('admin_action_id', aid, 'approved_by', ap.approved_by));
  RETURN aid;
END $$;
