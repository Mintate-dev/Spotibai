ALTER TABLE public.store_customer_links
  ADD COLUMN IF NOT EXISTS store_first_name varchar(80) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_last_name varchar(80) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_phone varchar(40) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_delivery_address varchar(240) NOT NULL DEFAULT '';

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
      FROM public.store_checkout_authorizations AS customer_auth
      WHERE customer_auth.transaction_id = txid_current()
        AND customer_auth.authorization_type = 'customer_registration'
        AND customer_auth.customer_number = NEW.custno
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

CREATE OR REPLACE FUNCTION public.audit_store_customer_link()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  old_link jsonb;
  new_link jsonb;
  log_action varchar(7);
  affected_user uuid;
  affected_customer varchar(5);
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.custno IS NOT DISTINCT FROM NEW.custno THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    affected_user := NEW.user_id;
    affected_customer := NEW.custno;
    new_link := jsonb_build_object('user_id', NEW.user_id, 'custno', NEW.custno);
    log_action := 'ADD';
  ELSIF TG_OP = 'UPDATE' THEN
    affected_user := NEW.user_id;
    affected_customer := NEW.custno;
    old_link := jsonb_build_object('user_id', OLD.user_id, 'custno', OLD.custno);
    new_link := jsonb_build_object('user_id', NEW.user_id, 'custno', NEW.custno);
    log_action := 'EDIT';
  ELSE
    affected_user := OLD.user_id;
    affected_customer := OLD.custno;
    old_link := jsonb_build_object('user_id', OLD.user_id, 'custno', OLD.custno);
    log_action := 'DELETE';
  END IF;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  VALUES (
    'store_customer_links',
    log_action,
    affected_user::text || '|' || affected_customer,
    old_link,
    new_link,
    public.audit_user()
  );
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.audit_store_customer_link() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS store_customer_links_audit ON public.store_customer_links;
CREATE TRIGGER store_customer_links_audit
AFTER INSERT OR UPDATE OR DELETE ON public.store_customer_links
FOR EACH ROW EXECUTE FUNCTION public.audit_store_customer_link();

CREATE OR REPLACE FUNCTION public.ensure_store_customer_link_internal(
  p_user_id uuid,
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_delivery_address text,
  p_allow_pending boolean,
  p_update_profile boolean,
  p_create_if_missing boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_email text;
  account_metadata jsonb;
  signup_metadata jsonb;
  account_confirmed_at timestamptz;
  account_profile public.profiles%ROWTYPE;
  existing_customer public.customer%ROWTYPE;
  customer_number varchar(5);
  historical_customer_number varchar(5);
  historical_customer_count integer;
  candidate integer;
  authorized_transaction_id bigint;
  first_name text;
  last_name text;
  phone text;
  delivery_address text;
  existing_link boolean;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in to complete Store enrollment.' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended('store-customer-user:' || p_user_id::text, 0)
  );

  SELECT account.email, account.raw_app_meta_data, account.raw_user_meta_data,
         account.email_confirmed_at
  INTO account_email, account_metadata, signup_metadata, account_confirmed_at
  FROM auth.users AS account
  WHERE account.id = p_user_id;
  IF NOT FOUND OR account_confirmed_at IS NULL THEN
    RAISE EXCEPTION 'Confirm your Spotibai account before Store enrollment.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO account_profile
  FROM public.profiles AS profile
  WHERE profile.id = p_user_id;
  IF NOT FOUND
    OR (account_profile.account_status <> 'active'
      AND NOT (
        p_allow_pending
        AND account_metadata ->> 'spotibai_store_customer' = 'true'
        AND account_profile.role = 'user'
        AND account_profile.account_status = 'pending'
      )) THEN
    RAISE EXCEPTION 'Your Spotibai account is not eligible for Store enrollment.' USING ERRCODE = '42501';
  END IF;

  IF account_metadata ->> 'spotibai_store_customer' = 'true'
    AND account_profile.role <> 'user' THEN
    RAISE EXCEPTION 'This Store account cannot access ERP roles.' USING ERRCODE = '42501';
  END IF;

  first_name := COALESCE(
    NULLIF(btrim(p_first_name), ''),
    NULLIF(btrim(account_profile.first_name), ''),
    NULLIF(btrim(signup_metadata ->> 'first_name'), ''),
    'Store'
  );
  last_name := COALESCE(
    NULLIF(btrim(p_last_name), ''),
    NULLIF(btrim(account_profile.last_name), ''),
    NULLIF(btrim(signup_metadata ->> 'last_name'), ''),
    'Customer'
  );
  IF length(first_name) > 80 OR length(last_name) > 80 THEN
    RAISE EXCEPTION 'Store profile names must be no longer than 80 characters.' USING ERRCODE = '22023';
  END IF;

  IF p_update_profile THEN
    phone := btrim(COALESCE(p_phone, ''));
    delivery_address := btrim(COALESCE(p_delivery_address, ''));
  ELSE
    phone := COALESCE(NULLIF(btrim(p_phone), ''), NULLIF(btrim(account_profile.phone), ''), '');
    delivery_address := COALESCE(
      NULLIF(btrim(p_delivery_address), ''),
      NULLIF(btrim(signup_metadata ->> 'delivery_address'), ''),
      ''
    );
  END IF;

  IF length(phone) > 40
    OR (phone <> '' AND length(regexp_replace(phone, '[^0-9]', '', 'g')) NOT BETWEEN 7 AND 20)
    OR length(delivery_address) > 240 THEN
    RAISE EXCEPTION 'Enter a valid phone number and delivery address.' USING ERRCODE = '22023';
  END IF;

  SELECT link.custno
  INTO customer_number
  FROM public.store_customer_links AS link
  WHERE link.user_id = p_user_id;
  existing_link := FOUND;

  IF existing_link THEN
    SELECT customer.* INTO existing_customer
    FROM public.customer AS customer
    WHERE customer.custno = customer_number
      AND NOT customer.is_deleted
    FOR SHARE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Your ERP customer relationship needs administrator review.' USING ERRCODE = '42501';
    END IF;

    IF p_update_profile THEN
      UPDATE public.store_customer_links AS link
      SET store_first_name = first_name,
          store_last_name = last_name,
          store_phone = phone,
          store_delivery_address = delivery_address
      WHERE link.user_id = p_user_id;
    END IF;
  ELSE
    SELECT count(DISTINCT order_record.custno), min(order_record.custno)
    INTO historical_customer_count, historical_customer_number
    FROM public.store_orders AS order_record
    WHERE order_record.user_id = p_user_id;

    IF historical_customer_count > 1 THEN
      RAISE EXCEPTION 'Your previous orders are associated with more than one ERP customer. Contact Spotibai support to verify the correct account.' USING ERRCODE = '42501';
    ELSIF historical_customer_count = 1 THEN
      SELECT customer.* INTO existing_customer
      FROM public.customer AS customer
      WHERE customer.custno = historical_customer_number
        AND NOT customer.is_deleted
      FOR SHARE;
      IF NOT FOUND OR EXISTS (
        SELECT 1
        FROM public.store_customer_links AS other_link
        WHERE other_link.custno = historical_customer_number
          AND other_link.user_id <> p_user_id
      ) THEN
        RAISE EXCEPTION 'Your previous ERP customer relationship needs administrator review.' USING ERRCODE = '42501';
      END IF;
      customer_number := historical_customer_number;
    ELSIF NOT p_create_if_missing THEN
      RAISE EXCEPTION 'Complete Store enrollment before updating customer information.' USING ERRCODE = '42501';
    ELSE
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
        VALUES (
          'C' || lpad(candidate::text, 4, '0'),
          left(btrim(first_name || ' ' || last_name), 20),
          NULL,
          'COD',
          false
        )
        ON CONFLICT (custno) DO NOTHING
        RETURNING custno INTO customer_number;
        EXIT WHEN customer_number IS NOT NULL;
      END LOOP;

      IF customer_number IS NULL THEN
        RAISE EXCEPTION 'No ERP customer numbers are available for Store enrollment.';
      END IF;
      DELETE FROM public.store_checkout_authorizations
      WHERE transaction_id = txid_current()
        AND user_id = p_user_id
        AND authorization_type = 'customer_registration';
    END IF;

    INSERT INTO public.store_customer_links (
      user_id, custno, assigned_by, store_first_name, store_last_name,
      store_phone, store_delivery_address
    )
    VALUES (
      p_user_id, customer_number, NULL, first_name, last_name, phone, delivery_address
    );

    IF account_metadata ->> 'spotibai_store_customer' = 'true'
      AND account_profile.account_status = 'pending' THEN
      UPDATE public.profiles
      SET account_status = 'active', updated_at = now()
      WHERE id = p_user_id
        AND role = 'user'
        AND account_status = 'pending';
    END IF;
  END IF;

  SELECT customer.* INTO existing_customer
  FROM public.customer AS customer
  WHERE customer.custno = customer_number
    AND NOT customer.is_deleted;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Your ERP customer relationship needs administrator review.' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'enrolled', true,
    'eligible', true,
    'customer_number', customer_number,
    'customer_name', existing_customer.custname,
    'payment_term', existing_customer.payterm,
    'first_name', first_name,
    'last_name', last_name,
    'phone', phone,
    'delivery_address', delivery_address,
    'email', account_email
  );
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_store_customer_link_internal(
  uuid, text, text, text, text, boolean, boolean, boolean
) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.register_store_customer_account(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_metadata jsonb;
  email_confirmed_at timestamptz;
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

  PERFORM public.ensure_store_customer_link_internal(
    p_user_id, NULL, NULL, NULL, NULL, true, false, true
  );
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
  store_first_name varchar(80);
  store_last_name varchar(80);
  store_phone varchar(40);
  delivery_address text;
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

  SELECT * INTO account_profile
  FROM public.profiles AS profile
  WHERE profile.id = account_id
    AND profile.account_status = 'active';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Your Spotibai account is not active.' USING ERRCODE = '42501';
  END IF;

  SELECT link.custno, customer.custname, customer.payterm,
         customer.custno IS NOT NULL AND NOT customer.is_deleted,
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
       store_first_name, store_last_name, store_phone, delivery_address
  FROM public.store_customer_links AS link
  LEFT JOIN public.customer AS customer ON customer.custno = link.custno
  WHERE link.user_id = account_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'enrolled', false,
      'eligible', false,
      'first_name', account_profile.first_name,
      'last_name', account_profile.last_name,
      'phone', account_profile.phone,
      'delivery_address', ''
    );
  END IF;

  RETURN jsonb_build_object(
    'enrolled', true,
    'eligible', COALESCE(customer_is_active, false),
    'customer_number', customer_number,
    'customer_name', customer_name,
    'payment_term', payment_term,
    'first_name', COALESCE(NULLIF(store_first_name, ''), account_profile.first_name),
    'last_name', COALESCE(NULLIF(store_last_name, ''), account_profile.last_name),
    'phone', COALESCE(NULLIF(store_phone, ''), account_profile.phone),
    'delivery_address', COALESCE(delivery_address, ''),
    'email', account_profile.email,
    'store_only', COALESCE(account_metadata ->> 'spotibai_store_customer' = 'true', false)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.ensure_store_customer_for_self()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_id uuid := auth.uid();
BEGIN
  IF account_id IS NULL
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'spotibai_store_customer', 'false') <> 'true' THEN
    RAISE EXCEPTION 'Complete Store enrollment to create your customer account.' USING ERRCODE = '42501';
  END IF;

  RETURN public.ensure_store_customer_link_internal(
    account_id, NULL, NULL, NULL, NULL, false, false, true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.enroll_store_customer(
  p_first_name text,
  p_last_name text,
  p_phone text DEFAULT '',
  p_delivery_address text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_id uuid := auth.uid();
BEGIN
  IF account_id IS NULL
    OR NULLIF(btrim(p_first_name), '') IS NULL
    OR NULLIF(btrim(p_last_name), '') IS NULL
    OR length(btrim(p_first_name)) > 80
    OR length(btrim(p_last_name)) > 80 THEN
    RAISE EXCEPTION 'Enter a first and last name to complete Store enrollment.' USING ERRCODE = '22023';
  END IF;

  RETURN public.ensure_store_customer_link_internal(
    account_id,
    p_first_name,
    p_last_name,
    p_phone,
    p_delivery_address,
    false,
    true,
    true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.update_store_customer_profile(
  p_first_name text,
  p_last_name text,
  p_phone text DEFAULT '',
  p_delivery_address text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_id uuid := auth.uid();
BEGIN
  IF account_id IS NULL
    OR NULLIF(btrim(p_first_name), '') IS NULL
    OR NULLIF(btrim(p_last_name), '') IS NULL
    OR length(btrim(p_first_name)) > 80
    OR length(btrim(p_last_name)) > 80
    OR length(COALESCE(p_phone, '')) > 40
    OR (COALESCE(p_phone, '') <> ''
      AND length(regexp_replace(p_phone, '[^0-9]', '', 'g')) NOT BETWEEN 7 AND 20)
    OR length(COALESCE(p_delivery_address, '')) > 240 THEN
    RAISE EXCEPTION 'Enter valid Store profile information.' USING ERRCODE = '22023';
  END IF;

  PERFORM public.ensure_store_customer_link_internal(
    account_id,
    p_first_name,
    p_last_name,
    p_phone,
    p_delivery_address,
    false,
    true,
    false
  );
  RETURN public.get_store_customer_profile();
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
BEGIN
  IF account_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = account_id AND account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Sign in with an active account to continue.' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.store_customer_links WHERE user_id = account_id
  ) THEN
    IF COALESCE(auth.jwt() -> 'app_metadata' ->> 'spotibai_store_customer', 'false') = 'true' THEN
      PERFORM public.ensure_store_customer_link_internal(
        account_id, NULL, NULL, NULL, NULL, false, false, true
      );
    ELSE
      RAISE EXCEPTION 'Complete Store enrollment before checkout.' USING ERRCODE = '42501';
    END IF;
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
    AND NOT customer.is_deleted;

  IF result IS NULL THEN
    RAISE EXCEPTION 'Your ERP customer relationship needs administrator review.' USING ERRCODE = '42501';
  END IF;
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.place_store_order(
  p_order jsonb,
  p_idempotency_key uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  account_id uuid := auth.uid();
  account_profile public.profiles%ROWTYPE;
  store_profile public.store_customer_links%ROWTYPE;
  customer_record public.customer%ROWTYPE;
  existing_order public.store_orders%ROWTYPE;
  item jsonb;
  product_code text;
  item_quantity integer;
  product_description text;
  product_unit text;
  current_unit_price numeric(10, 2);
  line_total numeric(14, 2);
  calculated_total numeric(14, 2) := 0;
  calculated_quantity integer := 0;
  line_count integer;
  distinct_line_count integer;
  reference_number bigint;
  order_number varchar(8);
  selected_term text;
  selected_method text;
  selected_payment_status text;
  full_name text;
  order_terms text;
  request_hash text;
  snapshot jsonb := '[]'::jsonb;
  new_order public.store_orders%ROWTYPE;
BEGIN
  IF account_id IS NULL OR p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'Sign in and submit a valid order request.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO account_profile
  FROM public.profiles
  WHERE id = account_id AND account_status = 'active';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sign in with an active account to place an order.' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.store_customer_links WHERE user_id = account_id
  ) THEN
    IF COALESCE(auth.jwt() -> 'app_metadata' ->> 'spotibai_store_customer', 'false') = 'true' THEN
      PERFORM public.ensure_store_customer_link_internal(
        account_id, NULL, NULL, NULL, NULL, false, false, true
      );
    ELSE
      RAISE EXCEPTION 'Complete Store enrollment before checkout.' USING ERRCODE = '42501';
    END IF;
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended(account_id::text || ':' || p_idempotency_key::text, 0)
  );

  IF p_order IS NULL OR jsonb_typeof(p_order) <> 'object'
    OR COALESCE(jsonb_typeof(p_order->'items'), '') <> 'array'
    OR jsonb_array_length(p_order->'items') < 1
    OR jsonb_array_length(p_order->'items') > 100
    OR COALESCE(p_order->>'terms_accepted', 'false') <> 'true' THEN
    RAISE EXCEPTION 'Review the order and accept the terms before submitting.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO store_profile
  FROM public.store_customer_links AS link
  WHERE link.user_id = account_id
  FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Complete Store enrollment before checkout.' USING ERRCODE = '42501';
  END IF;

  SELECT customer.* INTO customer_record
  FROM public.customer AS customer
  WHERE customer.custno = store_profile.custno
    AND NOT customer.is_deleted
  FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Your ERP customer relationship needs administrator review.' USING ERRCODE = '42501';
  END IF;

  selected_term := upper(trim(COALESCE(p_order->>'payment_term', '')));
  IF selected_term NOT IN ('COD', '30D', '45D')
    OR customer_record.payterm IS NULL
    OR customer_record.payterm NOT IN ('COD', '30D', '45D')
    OR (selected_term = '45D' AND customer_record.payterm <> '45D')
    OR (selected_term = '30D' AND customer_record.payterm NOT IN ('30D', '45D')) THEN
    RAISE EXCEPTION 'The selected payment terms are not available for this ERP customer.' USING ERRCODE = '22023';
  END IF;

  IF length(trim(COALESCE(p_order->>'phone', ''))) < 5
    OR length(trim(COALESCE(p_order->>'phone', ''))) > 40
    OR length(regexp_replace(COALESCE(p_order->>'phone', ''), '[^0-9]', '', 'g')) NOT BETWEEN 7 AND 20
    OR trim(COALESCE(p_order->>'address', '')) = ''
    OR length(trim(p_order->>'address')) > 250
    OR trim(COALESCE(p_order->>'city', '')) = ''
    OR length(trim(p_order->>'city')) > 100
    OR trim(COALESCE(p_order->>'province', '')) = ''
    OR length(trim(p_order->>'province')) > 100
    OR trim(COALESCE(p_order->>'postal_code', '')) = ''
    OR length(trim(p_order->>'postal_code')) > 20
    OR length(trim(COALESCE(p_order->>'instructions', ''))) > 500 THEN
    RAISE EXCEPTION 'Enter complete and valid delivery information.' USING ERRCODE = '22023';
  END IF;

  SELECT count(*), count(DISTINCT value->>'productCode')
    INTO line_count, distinct_line_count
  FROM jsonb_array_elements(p_order->'items');
  IF line_count <> distinct_line_count THEN
    RAISE EXCEPTION 'Each product may appear only once in the order.' USING ERRCODE = '22023';
  END IF;

  request_hash := md5(jsonb_build_object(
    'items', p_order->'items',
    'payment_term', selected_term,
    'phone', trim(p_order->>'phone'),
    'address', trim(p_order->>'address'),
    'city', trim(p_order->>'city'),
    'province', trim(p_order->>'province'),
    'postal_code', trim(p_order->>'postal_code'),
    'instructions', trim(COALESCE(p_order->>'instructions', '')),
    'terms_accepted', true
  )::text);

  SELECT * INTO existing_order
  FROM public.store_orders
  WHERE user_id = account_id AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF existing_order.request_fingerprint <> request_hash THEN
      RAISE EXCEPTION 'This order request has already been used with different details.' USING ERRCODE = '22023';
    END IF;
    RETURN to_jsonb(existing_order);
  END IF;

  FOR item IN
    SELECT value
    FROM jsonb_array_elements(p_order->'items')
    ORDER BY value->>'productCode'
  LOOP
    IF jsonb_typeof(item->'productCode') <> 'string'
      OR jsonb_typeof(item->'quantity') <> 'number'
      OR (item - 'productCode' - 'quantity') <> '{}'::jsonb THEN
      RAISE EXCEPTION 'The cart contains an invalid product or quantity.' USING ERRCODE = '22023';
    END IF;

    product_code := trim(item->>'productCode');
    IF product_code = '' OR length(product_code) > 6 THEN
      RAISE EXCEPTION 'The cart contains an invalid product code.' USING ERRCODE = '22023';
    END IF;
    item_quantity := (item->>'quantity')::numeric;
    IF item_quantity < 1 OR item_quantity > 99
      OR item_quantity::numeric <> (item->>'quantity')::numeric THEN
      RAISE EXCEPTION 'Each product quantity must be a whole number from 1 to 99.' USING ERRCODE = '22023';
    END IF;

    SELECT product.description, product.unit
      INTO product_description, product_unit
    FROM public.product AS product
    WHERE product.prodcode = product_code
      AND product.store_visible
      AND NOT product.is_deleted
    FOR SHARE OF product;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'A product in your cart is no longer available.' USING ERRCODE = '22023';
    END IF;

    SELECT price.unitprice INTO current_unit_price
    FROM public.pricehist AS price
    WHERE price.prodcode = product_code
      AND NOT price.is_deleted
      AND price.effdate <= CURRENT_DATE
      AND price.unitprice > 0
    ORDER BY price.effdate DESC
    LIMIT 1
    FOR SHARE;
    IF NOT FOUND OR current_unit_price IS NULL OR current_unit_price <= 0 THEN
      RAISE EXCEPTION 'A product in your cart does not have a valid current price.' USING ERRCODE = '22023';
    END IF;

    line_total := current_unit_price * item_quantity;
    calculated_total := calculated_total + line_total;
    calculated_quantity := calculated_quantity + item_quantity;
    snapshot := snapshot || jsonb_build_array(jsonb_build_object(
      'product_code', product_code,
      'description', product_description,
      'unit', product_unit,
      'quantity', item_quantity,
      'unit_price', current_unit_price,
      'subtotal', line_total
    ));
  END LOOP;

  IF calculated_total <= 0 OR calculated_total > 999999999999.99 THEN
    RAISE EXCEPTION 'The order total is outside the supported range.' USING ERRCODE = '22003';
  END IF;

  selected_method := CASE WHEN selected_term = 'COD' THEN 'cash_on_delivery' ELSE 'invoice_terms' END;
  selected_payment_status := CASE WHEN selected_term = 'COD' THEN 'awaiting_payment' ELSE 'unpaid' END;
  full_name := trim(
    COALESCE(NULLIF(store_profile.store_first_name, ''), account_profile.first_name)
    || ' ' ||
    COALESCE(NULLIF(store_profile.store_last_name, ''), account_profile.last_name)
  );
  IF full_name = '' THEN
    full_name := customer_record.custname;
  END IF;
  order_terms := 'Your order is subject to product availability and the prices verified when it is submitted. '
    || CASE selected_term
      WHEN 'COD' THEN 'Payment is due to the delivery provider when your order is delivered. No payment is collected when you place this order.'
      WHEN '30D' THEN 'Payment is due within 30 days of the invoice date. No payment is collected when you place this order.'
      ELSE 'Payment is due within 45 days of the invoice date. No payment is collected when you place this order.'
    END
    || ' Placing an order does not constitute payment or a charge.';

  INSERT INTO public.store_checkout_authorizations (transaction_id, user_id)
  VALUES (txid_current(), account_id);

  reference_number := nextval('public.store_order_reference_seq');
  IF reference_number > 999999 THEN
    RAISE EXCEPTION 'Store order reference capacity has been reached.' USING ERRCODE = '54000';
  END IF;
  order_number := 'SO' || lpad(reference_number::text, 6, '0');
  INSERT INTO public.sales (transno, salesdate, custno, empno, is_deleted)
  VALUES (order_number, CURRENT_DATE, customer_record.custno, NULL, false);

  FOR item IN SELECT value FROM jsonb_array_elements(snapshot) LOOP
    INSERT INTO public.salesdetail (transno, prodcode, quantity, unitprice, is_deleted)
    VALUES (
      order_number,
      item->>'product_code',
      (item->>'quantity')::numeric,
      (item->>'unit_price')::numeric,
      false
    );
  END LOOP;

  UPDATE public.store_customer_links
  SET store_phone = trim(p_order->>'phone'),
      store_delivery_address = trim(p_order->>'address')
  WHERE user_id = account_id;

  INSERT INTO public.store_orders (
    transno, user_id, custno, idempotency_key, request_fingerprint,
    payment_term, payment_method, payment_status, contact_name, contact_email,
    contact_phone, delivery_address, city, province, postal_code,
    delivery_instructions, items_snapshot, total_quantity, order_total,
    terms_accepted, terms_accepted_at, terms_text
  )
  VALUES (
    order_number, account_id, customer_record.custno, p_idempotency_key, request_hash,
    selected_term, selected_method, selected_payment_status, full_name, account_profile.email,
    trim(p_order->>'phone'), trim(p_order->>'address'), trim(p_order->>'city'),
    trim(p_order->>'province'), trim(p_order->>'postal_code'),
    trim(COALESCE(p_order->>'instructions', '')), snapshot, calculated_quantity,
    calculated_total, true, now(), order_terms
  )
  RETURNING * INTO new_order;

  DELETE FROM public.store_checkout_authorizations
  WHERE transaction_id = txid_current()
    AND user_id = account_id;

  RETURN to_jsonb(new_order);
END;
$$;

REVOKE ALL ON FUNCTION public.get_store_customer_profile() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ensure_store_customer_for_self() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.enroll_store_customer(text, text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.update_store_customer_profile(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_store_customer_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_store_customer_for_self() TO authenticated;
GRANT EXECUTE ON FUNCTION public.enroll_store_customer(text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_store_customer_profile(text, text, text, text) TO authenticated;
