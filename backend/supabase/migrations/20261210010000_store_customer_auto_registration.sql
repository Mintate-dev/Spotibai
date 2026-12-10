-- Create and link an ERP customer only for email-confirmed Store registrations.
-- Existing ERP accounts are not matched by name or modified by this migration.

DO $$
BEGIN
  IF to_regclass('public.customer') IS NULL
    OR to_regclass('public.store_customer_links') IS NULL
    OR to_regclass('public.store_checkout_authorizations') IS NULL
    OR to_regclass('public.profiles') IS NULL THEN
    RAISE EXCEPTION 'Apply the existing ERP profile and Store checkout migrations first.';
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.store_registration_rate_limits (
  ip_fingerprint text NOT NULL CHECK (ip_fingerprint ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz NOT NULL,
  request_count integer NOT NULL CHECK (request_count BETWEEN 1 AND 5),
  PRIMARY KEY (ip_fingerprint, window_started_at)
);

ALTER TABLE public.store_registration_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_registration_rate_limits FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_store_registration_rate_limit(p_fingerprint text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  window_start timestamptz := to_timestamp(floor(extract(epoch FROM now()) / 900) * 900);
  current_count integer;
  allowed boolean;
BEGIN
  IF p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid Store registration rate-limit key.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.store_registration_rate_limits (
    ip_fingerprint, window_started_at, request_count
  )
  VALUES (p_fingerprint, window_start, 1)
  ON CONFLICT (ip_fingerprint, window_started_at) DO UPDATE
    SET request_count = public.store_registration_rate_limits.request_count + 1
    WHERE public.store_registration_rate_limits.request_count < 5
  RETURNING request_count INTO current_count;
  allowed := FOUND;

  DELETE FROM public.store_registration_rate_limits
  WHERE window_started_at < window_start - interval '1 day';

  RETURN allowed;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_store_registration_rate_limit(text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_store_registration_rate_limit(text)
  TO service_role;

ALTER TABLE public.store_checkout_authorizations
  ADD COLUMN IF NOT EXISTS authorization_type text NOT NULL DEFAULT 'checkout',
  ADD COLUMN IF NOT EXISTS customer_number varchar(5);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.store_checkout_authorizations'::regclass
      AND conname = 'store_checkout_authorizations_type_check'
  ) THEN
    ALTER TABLE public.store_checkout_authorizations
      ADD CONSTRAINT store_checkout_authorizations_type_check
      CHECK (authorization_type IN ('checkout', 'customer_registration'));
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_business_permissions()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  module_key text := TG_ARGV[0];
  action_key text;
  record_changed boolean;
BEGIN
  IF TG_OP = 'INSERT'
    AND TG_TABLE_NAME = 'customer'
    AND EXISTS (
      SELECT 1
      FROM public.store_checkout_authorizations AS authorization
      JOIN auth.users AS store_account ON store_account.id = authorization.user_id
      WHERE authorization.transaction_id = txid_current()
        AND authorization.authorization_type = 'customer_registration'
        AND authorization.customer_number = NEW.custno
        AND store_account.raw_app_meta_data ->> 'spotibai_store_customer' = 'true'
    ) THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT'
    AND TG_TABLE_NAME IN ('sales', 'salesdetail')
    AND EXISTS (
      SELECT 1
      FROM public.store_checkout_authorizations AS checkout_auth
      WHERE checkout_auth.transaction_id = txid_current()
        AND checkout_auth.user_id = auth.uid()
        AND checkout_auth.authorization_type = 'checkout'
    ) THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    action_key := CASE module_key
      WHEN 'products.price' THEN 'products.priceAdd'
      WHEN 'hr.job' THEN 'hr.jobAdd'
      WHEN 'hr.dept' THEN 'hr.deptAdd'
      WHEN 'hr.emp' THEN 'hr.empAdd'
      WHEN 'hr.jh' THEN 'hr.jhAdd'
      WHEN 'sales.detail' THEN 'sales.detailAdd'
      WHEN 'sales.payment' THEN 'sales.add'
      ELSE module_key || '.add'
    END;
    IF NOT public.has_permission(action_key) THEN
      RAISE EXCEPTION 'Permission denied: %.', action_key USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  record_changed := (to_jsonb(OLD) - 'is_deleted' - 'stamp')
                    IS DISTINCT FROM
                    (to_jsonb(NEW) - 'is_deleted' - 'stamp');

  IF NEW.is_deleted IS DISTINCT FROM OLD.is_deleted THEN
    action_key := CASE module_key
      WHEN 'products.price' THEN 'products.priceDelete'
      WHEN 'hr.job' THEN 'hr.jobDelete'
      WHEN 'hr.dept' THEN 'hr.deptDelete'
      WHEN 'hr.emp' THEN 'hr.empDelete'
      WHEN 'hr.jh' THEN 'hr.jhDelete'
      WHEN 'sales.detail' THEN 'sales.detailDelete'
      WHEN 'sales.payment' THEN 'sales.delete'
      ELSE module_key || '.delete'
    END;
    IF NOT public.has_permission(action_key) THEN
      RAISE EXCEPTION 'Permission denied: %.', action_key USING ERRCODE = '42501';
    END IF;
  END IF;

  IF record_changed THEN
    action_key := CASE module_key
      WHEN 'products.price' THEN 'products.priceEdit'
      WHEN 'hr.job' THEN 'hr.jobEdit'
      WHEN 'hr.dept' THEN 'hr.deptEdit'
      WHEN 'hr.emp' THEN 'hr.empEdit'
      WHEN 'hr.jh' THEN 'hr.jhEdit'
      WHEN 'sales.detail' THEN 'sales.detailEdit'
      WHEN 'sales.payment' THEN 'sales.edit'
      ELSE module_key || '.edit'
    END;
    IF NOT public.has_permission(action_key) THEN
      RAISE EXCEPTION 'Permission denied: %.', action_key USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.has_permission(permission_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'spotibai_store_customer', 'false') <> 'true'
    AND EXISTS (
      SELECT 1
      FROM public.profiles AS profile
      WHERE profile.id = auth.uid()
        AND profile.account_status = 'active'
        AND (
          profile.role = 'superadmin'
          OR (
            COALESCE((profile.permissions ->> permission_name)::boolean, false)
            AND (
              permission_name LIKE '%.view'
              OR COALESCE(
                (profile.permissions ->> (split_part(permission_name, '.', 1) || '.view'))::boolean,
                false
              )
            )
          )
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.is_system_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'spotibai_store_customer', 'false') <> 'true'
    AND EXISTS (
      SELECT 1
      FROM public.profiles AS profile
      WHERE profile.id = auth.uid()
        AND profile.account_status = 'active'
        AND profile.role IN ('superadmin', 'admin')
    );
$$;

CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'spotibai_store_customer', 'false') <> 'true'
    AND EXISTS (
      SELECT 1
      FROM public.profiles AS profile
      WHERE profile.id = auth.uid()
        AND profile.account_status = 'active'
        AND profile.role = 'superadmin'
    );
$$;

CREATE OR REPLACE FUNCTION public.register_store_customer_account(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  signup_metadata jsonb;
  account_metadata jsonb;
  email_confirmed_at timestamptz;
  first_name text;
  last_name text;
  profile_role text;
  profile_status text;
  customer_name varchar(20);
  customer_number varchar(5);
  authorized_transaction_id bigint;
  candidate integer;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  SELECT account.raw_user_meta_data, account.raw_app_meta_data, account.email_confirmed_at
  INTO signup_metadata, account_metadata, email_confirmed_at
  FROM auth.users AS account
  WHERE account.id = p_user_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF email_confirmed_at IS NULL
    OR COALESCE(account_metadata ->> 'spotibai_store_customer', '') <> 'true' THEN
    RETURN;
  END IF;

  SELECT profile.role, profile.account_status
  INTO profile_role, profile_status
  FROM public.profiles AS profile
  WHERE profile.id = p_user_id;
  IF NOT FOUND OR profile_role <> 'user' THEN
    RAISE EXCEPTION 'Store registration requires a User profile.';
  END IF;
  IF profile_status NOT IN ('pending', 'active') THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.store_customer_links AS link
    WHERE link.user_id = p_user_id
  ) THEN
    RETURN;
  END IF;

  SELECT
    COALESCE(NULLIF(btrim(profile.first_name), ''), NULLIF(btrim(signup_metadata ->> 'first_name'), ''), 'Store'),
    COALESCE(NULLIF(btrim(profile.last_name), ''), NULLIF(btrim(signup_metadata ->> 'last_name'), ''), 'Customer')
  INTO first_name, last_name
  FROM (SELECT 1) AS source
  LEFT JOIN public.profiles AS profile ON profile.id = p_user_id;
  customer_name := left(btrim(first_name || ' ' || last_name), 20);

  PERFORM pg_advisory_xact_lock(hashtextextended('spotibai_store_customer_number', 0));

  FOR candidate IN SELECT generate_series(1, 9999) LOOP
    customer_number := NULL;
    authorized_transaction_id := NULL;
    INSERT INTO public.store_checkout_authorizations AS existing_authorization (
      transaction_id, user_id, authorization_type, customer_number
    )
    VALUES (
      txid_current(), p_user_id, 'customer_registration',
      'C' || lpad(candidate::text, 4, '0')
    )
    ON CONFLICT (transaction_id) DO UPDATE
      SET customer_number = EXCLUDED.customer_number
      WHERE existing_authorization.user_id = EXCLUDED.user_id
        AND existing_authorization.authorization_type = 'customer_registration'
    RETURNING transaction_id INTO authorized_transaction_id;
    IF authorized_transaction_id IS NULL THEN
      RAISE EXCEPTION 'Store customer registration authorization is unavailable.';
    END IF;

    INSERT INTO public.customer (custno, custname, address, payterm, is_deleted)
    VALUES ('C' || lpad(candidate::text, 4, '0'), customer_name, NULL, 'COD', false)
    ON CONFLICT (custno) DO NOTHING
    RETURNING custno INTO customer_number;

    EXIT WHEN customer_number IS NOT NULL;
  END LOOP;

  IF customer_number IS NULL THEN
    RAISE EXCEPTION 'No ERP customer numbers are available for Store registration.';
  END IF;

  INSERT INTO public.store_customer_links (user_id, custno, assigned_by)
  VALUES (p_user_id, customer_number, NULL);

  UPDATE public.profiles
  SET account_status = 'active', updated_at = now()
  WHERE id = p_user_id
    AND role = 'user'
    AND account_status = 'pending';

  DELETE FROM public.store_checkout_authorizations
  WHERE transaction_id = txid_current()
    AND user_id = p_user_id
    AND authorization_type = 'customer_registration';
END;
$$;

REVOKE ALL ON FUNCTION public.register_store_customer_account(uuid)
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.register_store_customer_after_auth_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM public.register_store_customer_account(NEW.id);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.register_store_customer_after_auth_change()
  FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS store_customer_registration_after_auth_insert ON auth.users;
CREATE TRIGGER store_customer_registration_after_auth_insert
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.register_store_customer_after_auth_change();

DROP TRIGGER IF EXISTS store_customer_registration_after_email_confirmation ON auth.users;
CREATE TRIGGER store_customer_registration_after_email_confirmation
AFTER UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.register_store_customer_after_auth_change();

