DO $$
BEGIN
  IF to_regclass('public.store_customer_links') IS NULL
    OR to_regclass('public.store_checkout_authorizations') IS NULL
    OR to_regclass('public.store_orders') IS NULL
    OR to_regclass('public.customer') IS NULL
    OR to_regclass('public.profiles') IS NULL
    OR to_regprocedure(
      'public.ensure_store_customer_link_internal(uuid,text,text,text,text,boolean,boolean,boolean)'
    ) IS NULL THEN
    RAISE EXCEPTION 'Apply the Store customer enrollment migrations before this migration.';
  END IF;
END;
$$;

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

ALTER TABLE public.store_customer_links
  ADD COLUMN IF NOT EXISTS store_first_name varchar(80) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_last_name varchar(80) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_phone varchar(40) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_delivery_address varchar(240) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_account_type text,
  ADD COLUMN IF NOT EXISTS store_organization_name varchar(20);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.store_customer_links'::regclass
      AND conname = 'store_customer_links_account_type_check'
  ) THEN
    ALTER TABLE public.store_customer_links
      ADD CONSTRAINT store_customer_links_account_type_check
      CHECK (store_account_type IS NULL OR store_account_type IN ('self', 'organization'));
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
  IF TG_OP = 'INSERT' AND TG_TABLE_NAME = 'customer' THEN
    IF EXISTS (
      SELECT 1
      FROM public.store_checkout_authorizations AS customer_auth
      WHERE customer_auth.transaction_id = txid_current()
        AND customer_auth.authorization_type = 'customer_registration'
        AND customer_auth.customer_number = NEW.custno
    ) THEN
      RETURN NEW;
    END IF;
  END IF;

  IF TG_OP = 'UPDATE' AND TG_TABLE_NAME = 'customer' THEN
    IF OLD.custno = NEW.custno
      AND OLD.is_deleted IS NOT DISTINCT FROM NEW.is_deleted
      AND (to_jsonb(OLD) - 'custname' - 'address' - 'payterm' - 'stamp')
          IS NOT DISTINCT FROM
          (to_jsonb(NEW) - 'custname' - 'address' - 'payterm' - 'stamp')
      AND EXISTS (
        SELECT 1
        FROM public.store_checkout_authorizations AS customer_auth
        JOIN auth.users AS store_account
          ON store_account.id = customer_auth.user_id
        JOIN public.store_customer_links AS store_link
          ON store_link.user_id = customer_auth.user_id
         AND store_link.custno = OLD.custno
        WHERE customer_auth.transaction_id = txid_current()
          AND customer_auth.authorization_type = 'customer_registration'
          AND customer_auth.customer_number = OLD.custno
          AND customer_auth.user_id = auth.uid()
          AND (
            store_account.raw_app_meta_data ->> 'spotibai_store_customer' = 'true'
            OR public.has_permission('customers.add')
          )
      ) THEN
      RETURN NEW;
    END IF;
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

CREATE OR REPLACE FUNCTION public.enroll_store_customer(
  p_account_type text,
  p_first_name text,
  p_last_name text,
  p_organization_name text,
  p_phone text,
  p_delivery_address text,
  p_payment_term text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_id uuid := auth.uid();
  account_metadata jsonb;
  email_confirmed_at timestamptz;
  account_profile public.profiles%ROWTYPE;
  selected_name text;
  selected_first_name text;
  selected_last_name text;
  selected_organization text;
  selected_phone text;
  selected_address text;
  selected_term text;
  v_customer_number varchar(5);
BEGIN
  IF account_id IS NULL THEN
    RAISE EXCEPTION 'Sign in to complete Store enrollment.' USING ERRCODE = '42501';
  END IF;

  SELECT account.raw_app_meta_data, account.email_confirmed_at
  INTO account_metadata, email_confirmed_at
  FROM auth.users AS account
  WHERE account.id = account_id;
  IF NOT FOUND OR email_confirmed_at IS NULL THEN
    RAISE EXCEPTION 'Confirm your account before Store enrollment.' USING ERRCODE = '42501';
  END IF;

  SELECT profile.* INTO account_profile
  FROM public.profiles AS profile
  WHERE profile.id = account_id
    AND profile.account_status = 'active';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Your account is not eligible for Store enrollment.' USING ERRCODE = '42501';
  END IF;

  IF account_metadata ->> 'spotibai_store_customer' = 'true' THEN
    IF account_profile.role <> 'user' THEN
      RAISE EXCEPTION 'This Store-only account cannot access ERP roles.' USING ERRCODE = '42501';
    END IF;
  ELSIF NOT public.has_permission('customers.add') THEN
    RAISE EXCEPTION 'Customer-add permission is required for dashboard enrollment.' USING ERRCODE = '42501';
  END IF;

  IF p_account_type IS NULL OR p_account_type NOT IN ('self', 'organization') THEN
    RAISE EXCEPTION 'Choose self or organization for the Store account type.' USING ERRCODE = '22023';
  END IF;

  selected_first_name := btrim(COALESCE(p_first_name, ''));
  selected_last_name := btrim(COALESCE(p_last_name, ''));
  selected_organization := btrim(COALESCE(p_organization_name, ''));
  IF p_account_type = 'self' THEN
    IF selected_first_name = '' OR selected_last_name = ''
      OR length(selected_first_name || ' ' || selected_last_name) > 20 THEN
      RAISE EXCEPTION 'Enter a first and last name with a combined length of at most 20 characters.' USING ERRCODE = '22023';
    END IF;
    selected_name := selected_first_name || ' ' || selected_last_name;
    selected_organization := NULL;
  ELSE
    IF selected_organization = '' OR length(selected_organization) > 20 THEN
      RAISE EXCEPTION 'Enter an organization name of at most 20 characters.' USING ERRCODE = '22023';
    END IF;
    selected_name := selected_organization;
  END IF;

  selected_phone := btrim(COALESCE(p_phone, ''));
  selected_address := btrim(COALESCE(p_delivery_address, ''));
  selected_term := upper(btrim(COALESCE(p_payment_term, '')));
  IF length(selected_phone) > 40
    OR length(regexp_replace(selected_phone, '[^0-9]', '', 'g')) NOT BETWEEN 7 AND 20 THEN
    RAISE EXCEPTION 'Enter a required phone number containing 7 to 20 digits and no more than 40 characters.' USING ERRCODE = '22023';
  END IF;
  IF selected_address = '' OR length(selected_address) > 50 THEN
    RAISE EXCEPTION 'Enter an address of at most 50 characters.' USING ERRCODE = '22023';
  END IF;
  IF selected_term NOT IN ('COD', '30D', '45D') THEN
    RAISE EXCEPTION 'Choose COD, 30D, or 45D payment terms.' USING ERRCODE = '22023';
  END IF;

  -- The helper preserves the existing one-login-per-customer and historical-order checks.
  PERFORM public.ensure_store_customer_link_internal(
    account_id,
    CASE WHEN p_account_type = 'self' THEN selected_first_name ELSE selected_organization END,
    CASE WHEN p_account_type = 'self' THEN selected_last_name ELSE '' END,
    selected_phone,
    selected_address,
    false,
    true,
    true
  );

  SELECT link.custno
  INTO v_customer_number
  FROM public.store_customer_links AS link
  WHERE link.user_id = account_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Store enrollment did not create a customer link.' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.store_checkout_authorizations (
    transaction_id, user_id, authorization_type, customer_number
  )
  VALUES (txid_current(), account_id, 'customer_registration', v_customer_number);

  UPDATE public.customer AS customer
  SET custname = selected_name,
      address = selected_address,
      payterm = selected_term
  WHERE customer.custno = v_customer_number
    AND NOT customer.is_deleted;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Your ERP customer relationship needs administrator review.' USING ERRCODE = '42501';
  END IF;

  UPDATE public.store_customer_links AS link
  SET store_account_type = p_account_type,
      store_organization_name = selected_organization,
      store_first_name = CASE WHEN p_account_type = 'self' THEN selected_first_name ELSE '' END,
      store_last_name = CASE WHEN p_account_type = 'self' THEN selected_last_name ELSE '' END,
      store_phone = selected_phone,
      store_delivery_address = selected_address
  WHERE link.user_id = account_id
    AND link.custno = v_customer_number;

  DELETE FROM public.store_checkout_authorizations
  WHERE transaction_id = txid_current()
    AND user_id = account_id
    AND authorization_type = 'customer_registration'
    AND customer_number = v_customer_number;

  RETURN jsonb_build_object(
    'enrolled', true,
    'eligible', true,
    'account_type', p_account_type,
    'customer_number', v_customer_number,
    'customer_name', selected_name,
    'organization_name', selected_organization,
    'payment_term', selected_term,
    'first_name', CASE WHEN p_account_type = 'self' THEN selected_first_name ELSE NULL END,
    'last_name', CASE WHEN p_account_type = 'self' THEN selected_last_name ELSE NULL END,
    'phone', selected_phone,
    'delivery_address', selected_address,
    'email', account_profile.email
  );
END;
$$;

REVOKE ALL ON FUNCTION public.enroll_store_customer(
  text, text, text, text, text, text, text
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enroll_store_customer(
  text, text, text, text, text, text, text
) TO authenticated;

REVOKE ALL ON FUNCTION public.enroll_store_customer(text, text, text, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ensure_store_customer_for_self()
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.register_store_customer_account(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_metadata jsonb;
  email_confirmed_at timestamptz;
  profile_role text;
  profile_status text;
BEGIN
  SELECT account.raw_app_meta_data, account.email_confirmed_at
  INTO account_metadata, email_confirmed_at
  FROM auth.users AS account
  WHERE account.id = p_user_id;

  IF NOT FOUND
    OR email_confirmed_at IS NULL
    OR account_metadata ->> 'spotibai_store_customer' IS DISTINCT FROM 'true' THEN
    RETURN;
  END IF;

  SELECT profile.role, profile.account_status
  INTO profile_role, profile_status
  FROM public.profiles AS profile
  WHERE profile.id = p_user_id;

  IF NOT FOUND OR profile_role <> 'user'
    OR profile_status NOT IN ('pending', 'active') THEN
    RETURN;
  END IF;

  UPDATE public.profiles
  SET account_status = 'active', updated_at = now()
  WHERE id = p_user_id
    AND role = 'user'
    AND account_status = 'pending';
END;
$$;

REVOKE ALL ON FUNCTION public.register_store_customer_account(uuid)
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_store_customer_profile()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_id uuid := auth.uid();
  account_profile public.profiles%ROWTYPE;
  account_metadata jsonb;
  email_confirmed_at timestamptz;
  customer_number varchar(5);
  customer_name varchar(20);
  payment_term varchar(3);
  customer_is_active boolean;
  account_type text;
  organization_name varchar(20);
  store_first_name varchar(80);
  store_last_name varchar(80);
  store_phone varchar(40);
  delivery_address text;
  is_store_only boolean;
BEGIN
  IF account_id IS NULL THEN
    RAISE EXCEPTION 'Sign in to view your Store account.' USING ERRCODE = '42501';
  END IF;

  SELECT account.raw_app_meta_data, account.email_confirmed_at
  INTO account_metadata, email_confirmed_at
  FROM auth.users AS account
  WHERE account.id = account_id;
  IF NOT FOUND OR email_confirmed_at IS NULL THEN
    RAISE EXCEPTION 'Confirm your Spotibai account before using Store checkout.' USING ERRCODE = '42501';
  END IF;
  is_store_only := account_metadata ->> 'spotibai_store_customer' = 'true';

  SELECT * INTO account_profile
  FROM public.profiles AS profile
  WHERE profile.id = account_id
    AND profile.account_status = 'active';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Your Spotibai account is not active.' USING ERRCODE = '42501';
  END IF;

  SELECT link.custno, customer.custname, customer.payterm,
         customer.custno IS NOT NULL AND NOT customer.is_deleted,
         link.store_account_type, link.store_organization_name,
         link.store_first_name, link.store_last_name, link.store_phone,
         COALESCE(
           NULLIF(link.store_delivery_address, ''),
           (
             SELECT order_record.delivery_address
             FROM public.store_orders AS order_record
             WHERE order_record.user_id = account_id
             ORDER BY order_record.created_at DESC
             LIMIT 1
           ),
           ''
         )
  INTO customer_number, customer_name, payment_term, customer_is_active,
       account_type, organization_name, store_first_name, store_last_name,
       store_phone, delivery_address
  FROM public.store_customer_links AS link
  LEFT JOIN public.customer AS customer ON customer.custno = link.custno
  WHERE link.user_id = account_id;

  IF NOT FOUND OR (is_store_only AND account_type IS NULL) THEN
    RETURN jsonb_build_object(
      'enrolled', false,
      'eligible', COALESCE(is_store_only, false),
      'account_type', account_type,
      'organization_name', organization_name,
      'first_name', COALESCE(NULLIF(store_first_name, ''), account_profile.first_name),
      'last_name', COALESCE(NULLIF(store_last_name, ''), account_profile.last_name),
      'phone', COALESCE(NULLIF(store_phone, ''), account_profile.phone),
      'delivery_address', COALESCE(delivery_address, ''),
      'email', account_profile.email,
      'store_only', is_store_only
    );
  END IF;

  RETURN jsonb_build_object(
    'enrolled', true,
    'eligible', COALESCE(customer_is_active, false),
    'account_type', account_type,
    'organization_name', organization_name,
    'customer_number', customer_number,
    'customer_name', customer_name,
    'payment_term', payment_term,
    'first_name', COALESCE(NULLIF(store_first_name, ''), account_profile.first_name),
    'last_name', COALESCE(NULLIF(store_last_name, ''), account_profile.last_name),
    'phone', COALESCE(NULLIF(store_phone, ''), account_profile.phone),
    'delivery_address', COALESCE(delivery_address, ''),
    'email', account_profile.email,
    'store_only', is_store_only
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_store_checkout_context()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  result jsonb;
  account_id uuid := auth.uid();
  is_store_only boolean;
BEGIN
  IF account_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = account_id AND account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Sign in with an active account to continue.' USING ERRCODE = '42501';
  END IF;

  SELECT account.raw_app_meta_data ->> 'spotibai_store_customer' = 'true'
  INTO is_store_only
  FROM auth.users AS account
  WHERE account.id = account_id;

  IF is_store_only AND NOT EXISTS (
    SELECT 1
    FROM public.store_customer_links AS link
    WHERE link.user_id = account_id
      AND link.store_account_type IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Complete Store enrollment before checkout.' USING ERRCODE = '42501';
  END IF;

  SELECT jsonb_build_object(
    'user_id', profile.id,
    'email', profile.email,
    'first_name', COALESCE(NULLIF(link.store_first_name, ''), profile.first_name),
    'last_name', COALESCE(NULLIF(link.store_last_name, ''), profile.last_name),
    'phone', COALESCE(NULLIF(link.store_phone, ''), profile.phone),
    'customer_number', customer.custno,
    'customer_name', customer.custname,
    'payment_term', customer.payterm,
    'account_type', link.store_account_type,
    'organization_name', link.store_organization_name,
    'delivery', jsonb_build_object(
      'address', COALESCE(
        NULLIF(link.store_delivery_address, ''),
        (
          SELECT orders.delivery_address
          FROM public.store_orders AS orders
          WHERE orders.user_id = account_id
          ORDER BY orders.created_at DESC
          LIMIT 1
        ),
        ''
      ),
      'city', (
        SELECT orders.city FROM public.store_orders AS orders
        WHERE orders.user_id = account_id ORDER BY orders.created_at DESC LIMIT 1
      ),
      'province', (
        SELECT orders.province FROM public.store_orders AS orders
        WHERE orders.user_id = account_id ORDER BY orders.created_at DESC LIMIT 1
      ),
      'postal_code', (
        SELECT orders.postal_code FROM public.store_orders AS orders
        WHERE orders.user_id = account_id ORDER BY orders.created_at DESC LIMIT 1
      ),
      'instructions', (
        SELECT orders.delivery_instructions FROM public.store_orders AS orders
        WHERE orders.user_id = account_id ORDER BY orders.created_at DESC LIMIT 1
      )
    )
  )
  INTO result
  FROM public.profiles AS profile
  JOIN public.store_customer_links AS link ON link.user_id = profile.id
  JOIN public.customer AS customer ON customer.custno = link.custno
  WHERE profile.id = account_id
    AND profile.account_status = 'active'
    AND NOT customer.is_deleted
    AND (NOT COALESCE(is_store_only, false) OR link.store_account_type IS NOT NULL);

  IF result IS NULL THEN
    RAISE EXCEPTION 'Complete Store enrollment before checkout or contact Spotibai support.' USING ERRCODE = '42501';
  END IF;
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_store_order_enrollment_choice()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM auth.users AS account
    WHERE account.id = NEW.user_id
      AND account.raw_app_meta_data ->> 'spotibai_store_customer' = 'true'
  ) AND NOT EXISTS (
    SELECT 1
    FROM public.store_customer_links AS link
    WHERE link.user_id = NEW.user_id
      AND link.custno = NEW.custno
      AND link.store_account_type IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Complete Store enrollment before placing an order.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_store_order_enrollment_choice()
  FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS store_order_enrollment_choice_guard ON public.store_orders;
CREATE TRIGGER store_order_enrollment_choice_guard
BEFORE INSERT ON public.store_orders
FOR EACH ROW EXECUTE FUNCTION public.enforce_store_order_enrollment_choice();

NOTIFY pgrst, 'reload schema';
