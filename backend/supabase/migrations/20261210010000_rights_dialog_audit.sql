CREATE OR REPLACE FUNCTION public.manage_profile(
  target_user_id uuid,
  new_role text,
  new_status text,
  new_permissions jsonb,
  new_first_name text,
  new_last_name text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller_role text;
  target_role text;
  target_status text;
  target_permissions jsonb;
  active_superadmin_count bigint;
BEGIN
  IF auth.uid() IS NULL OR target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot manage your own administrative profile.';
  END IF;

  PERFORM pg_advisory_xact_lock(73640192);

  SELECT role INTO caller_role
  FROM public.profiles
  WHERE id = auth.uid() AND account_status = 'active'
  FOR SHARE;

  SELECT role, account_status, permissions
  INTO target_role, target_status, target_permissions
  FROM public.profiles
  WHERE id = target_user_id
  FOR UPDATE;

  IF target_role IS NULL THEN
    RAISE EXCEPTION 'The target profile does not exist.';
  END IF;

  IF caller_role IS NULL OR caller_role NOT IN ('superadmin', 'admin') THEN
    RAISE EXCEPTION 'Only administrators may manage user accounts.';
  END IF;

  IF new_role IS NULL OR new_role NOT IN ('superadmin', 'admin', 'user') THEN
    RAISE EXCEPTION 'Invalid account role.';
  END IF;

  IF new_status IS NULL OR new_status NOT IN ('active', 'pending', 'blocked', 'disapproved') THEN
    RAISE EXCEPTION 'Invalid account status.';
  END IF;

  IF jsonb_typeof(new_permissions) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Permissions must be a JSON object.';
  END IF;

  IF length(trim(COALESCE(new_first_name, ''))) = 0
     OR length(trim(COALESCE(new_first_name, ''))) > 80
     OR length(trim(COALESCE(new_last_name, ''))) > 80 THEN
    RAISE EXCEPTION 'First name must be non-empty and names must be no longer than 80 characters.';
  END IF;

  IF NOT public.valid_spotibai_permissions(new_permissions) THEN
    RAISE EXCEPTION 'Permissions contain an unsupported key or a non-boolean value.';
  END IF;

  IF caller_role = 'admin'
     AND (target_role <> 'user' OR new_role <> 'user') THEN
    RAISE EXCEPTION 'Admins may manage User accounts only.';
  END IF;

  IF target_role = 'superadmin'
     AND target_status = 'active'
     AND (new_role <> 'superadmin' OR new_status <> 'active') THEN

    SELECT count(*) INTO active_superadmin_count
    FROM public.profiles
    WHERE role = 'superadmin'
      AND account_status = 'active';

    IF active_superadmin_count <= 1 THEN
      RAISE EXCEPTION 'The last active Super Admin cannot be demoted or disabled.';
    END IF;
  END IF;

  UPDATE public.profiles
  SET role = new_role,
      account_status = new_status,
      permissions = new_permissions,
      first_name = trim(new_first_name),
      last_name = trim(COALESCE(new_last_name, ''))
  WHERE id = target_user_id;

  IF target_permissions IS DISTINCT FROM new_permissions THEN
    INSERT INTO public.audit_log (
      table_name,
      action,
      record_key,
      old_values,
      new_values,
      action_by,
      action_at
    )
    VALUES (
      'profiles',
      'EDIT',
      target_user_id::text,
      jsonb_build_object('permissions', target_permissions),
      jsonb_build_object('permissions', new_permissions),
      auth.uid()::text,
      now()
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.manage_profile(uuid, text, text, jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manage_profile(uuid, text, text, jsonb, text, text) TO authenticated;
