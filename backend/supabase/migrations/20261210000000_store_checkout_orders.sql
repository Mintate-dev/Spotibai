-- Authenticated Store checkout using the existing ERP sales tables.
-- Apply only after reviewing against the target project's current schema.

DO $$
DECLARE
  required_table text;
BEGIN
  FOREACH required_table IN ARRAY ARRAY[
    'customer', 'employee', 'sales', 'salesdetail', 'product', 'pricehist', 'profiles'
  ] LOOP
    IF to_regclass(format('public.%I', required_table)) IS NULL THEN
      RAISE EXCEPTION 'Required table public.% is missing.', required_table;
    END IF;
  END LOOP;

  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'product'
      AND column_name = 'store_visible'
  ) THEN
    RAISE EXCEPTION 'Apply the existing public Store catalog migration before enabling checkout.';
  END IF;
END;
$$;

CREATE SEQUENCE IF NOT EXISTS public.store_order_reference_seq;

DO $$
DECLARE
  current_max bigint;
BEGIN
  SELECT COALESCE(MAX(substring(transno FROM 3)::bigint), 0)
    INTO current_max
  FROM public.sales
  WHERE transno ~ '^SO[0-9]{6}$';

  PERFORM setval(
    'public.store_order_reference_seq',
    GREATEST(current_max, 1),
    current_max > 0
  );
END;
$$;

ALTER TABLE public.salesdetail
  ADD COLUMN IF NOT EXISTS unitprice numeric(10, 2);

-- Backfill this migration-owned data while keeping audit and stamp triggers enabled.
ALTER TABLE public.salesdetail DISABLE TRIGGER spotibai_permission_guard;

UPDATE public.salesdetail AS detail
SET unitprice = (
  SELECT price.unitprice
  FROM public.pricehist AS price
  JOIN public.sales AS sale ON sale.transno = detail.transno
  WHERE price.prodcode = detail.prodcode
    AND price.effdate <= sale.salesdate
    AND NOT price.is_deleted
  ORDER BY price.effdate DESC
  LIMIT 1
)
WHERE detail.unitprice IS NULL
  AND EXISTS (
    SELECT 1
    FROM public.pricehist AS price
    JOIN public.sales AS sale ON sale.transno = detail.transno
    WHERE price.prodcode = detail.prodcode
      AND price.effdate <= sale.salesdate
      AND NOT price.is_deleted
  );

ALTER TABLE public.salesdetail ENABLE TRIGGER spotibai_permission_guard;

CREATE TABLE IF NOT EXISTS public.store_customer_links (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  custno varchar(5) NOT NULL UNIQUE REFERENCES public.customer (custno),
  assigned_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  assigned_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.store_customer_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_customer_links FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.store_checkout_authorizations (
  transaction_id bigint PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE
);
ALTER TABLE public.store_checkout_authorizations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_checkout_authorizations FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.store_orders (
  transno varchar(8) PRIMARY KEY REFERENCES public.sales (transno),
  user_id uuid NOT NULL REFERENCES auth.users (id),
  custno varchar(5) NOT NULL REFERENCES public.customer (custno),
  idempotency_key uuid NOT NULL,
  request_fingerprint text NOT NULL,
  order_status text NOT NULL DEFAULT 'confirmed'
    CHECK (order_status IN ('confirmed', 'cancelled')),
  payment_term varchar(3) NOT NULL CHECK (payment_term IN ('COD', '30D', '45D')),
  payment_method text NOT NULL
    CHECK (payment_method IN ('cash_on_delivery', 'invoice_terms')),
  payment_status text NOT NULL
    CHECK (payment_status IN ('awaiting_payment', 'unpaid', 'partially_paid', 'paid')),
  contact_name text NOT NULL,
  contact_email text NOT NULL,
  contact_phone text NOT NULL,
  delivery_address text NOT NULL,
  city text NOT NULL,
  province text NOT NULL,
  postal_code text NOT NULL,
  delivery_instructions text NOT NULL DEFAULT '',
  items_snapshot jsonb NOT NULL CHECK (jsonb_typeof(items_snapshot) = 'array'),
  total_quantity integer NOT NULL CHECK (total_quantity > 0),
  order_total numeric(14, 2) NOT NULL CHECK (order_total > 0),
  terms_accepted boolean NOT NULL CHECK (terms_accepted),
  terms_accepted_at timestamptz NOT NULL,
  terms_text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT store_orders_user_idempotency_key UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS store_orders_user_created_idx
  ON public.store_orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS store_orders_custno_idx
  ON public.store_orders (custno, created_at DESC);

ALTER TABLE public.store_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_orders FROM PUBLIC, anon;
GRANT SELECT ON public.store_orders TO authenticated;

DROP POLICY IF EXISTS store_orders_read_own_or_sales ON public.store_orders;
CREATE POLICY store_orders_read_own_or_sales ON public.store_orders
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('sales.view'));

CREATE OR REPLACE FUNCTION public.refresh_store_order_payment_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  affected_transno varchar(8);
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.transno IS DISTINCT FROM NEW.transno AND OLD.transno IS NOT NULL THEN
      affected_transno := OLD.transno;
      UPDATE public.store_orders AS order_record
      SET payment_status = CASE
        WHEN totals.amount >= order_record.order_total THEN 'paid'
        WHEN totals.amount > 0 THEN 'partially_paid'
        WHEN order_record.payment_term = 'COD' THEN 'awaiting_payment'
        ELSE 'unpaid'
      END
      FROM (
        SELECT COALESCE(SUM(payment.amount), 0) AS amount
        FROM public.payment AS payment
        WHERE payment.transno = affected_transno AND NOT payment.is_deleted
      ) AS totals
      WHERE order_record.transno = affected_transno;
    END IF;
  END IF;

  affected_transno := NEW.transno;
  IF affected_transno IS NOT NULL THEN
    UPDATE public.store_orders AS order_record
    SET payment_status = CASE
      WHEN totals.amount >= order_record.order_total THEN 'paid'
      WHEN totals.amount > 0 THEN 'partially_paid'
      WHEN order_record.payment_term = 'COD' THEN 'awaiting_payment'
      ELSE 'unpaid'
    END
    FROM (
      SELECT COALESCE(SUM(payment.amount), 0) AS amount
      FROM public.payment AS payment
      WHERE payment.transno = affected_transno AND NOT payment.is_deleted
    ) AS totals
    WHERE order_record.transno = affected_transno;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS store_order_payment_status_refresh ON public.payment;
CREATE TRIGGER store_order_payment_status_refresh
AFTER INSERT OR UPDATE ON public.payment
FOR EACH ROW EXECUTE FUNCTION public.refresh_store_order_payment_status();

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
    AND NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'store_orders'
    ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.store_orders;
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
    AND TG_TABLE_NAME IN ('sales', 'salesdetail')
    AND EXISTS (
      SELECT 1
      FROM public.store_checkout_authorizations AS checkout_auth
      WHERE checkout_auth.transaction_id = txid_current()
        AND checkout_auth.user_id = auth.uid()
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

CREATE OR REPLACE FUNCTION public.admin_list_store_customer_links()
RETURNS TABLE (
  custno varchar(5),
  user_id uuid,
  email text,
  first_name text,
  last_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_system_admin() THEN
    RAISE EXCEPTION 'System administrator access is required.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT link.custno, profile.id, profile.email, profile.first_name, profile.last_name
  FROM public.store_customer_links AS link
  JOIN public.profiles AS profile ON profile.id = link.user_id
  ORDER BY link.custno;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_store_customer_link(
  p_custno varchar(5),
  p_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_system_admin() THEN
    RAISE EXCEPTION 'System administrator access is required.' USING ERRCODE = '42501';
  END IF;

  IF p_custno IS NULL OR NOT EXISTS (
    SELECT 1
    FROM public.customer AS customer
    WHERE customer.custno = p_custno AND NOT customer.is_deleted
  ) THEN
    RAISE EXCEPTION 'Select an active ERP customer.' USING ERRCODE = '22023';
  END IF;

  IF p_user_id IS NULL THEN
    DELETE FROM public.store_customer_links WHERE custno = p_custno;
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = p_user_id AND profile.account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'The linked account must be active.' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.store_customer_links AS link
    WHERE link.user_id = p_user_id AND link.custno <> p_custno
  ) THEN
    RAISE EXCEPTION 'This account is already linked to another ERP customer. Remove its existing link first.' USING ERRCODE = '23505';
  END IF;

  INSERT INTO public.store_customer_links (user_id, custno, assigned_by, assigned_at)
  VALUES (p_user_id, p_custno, auth.uid(), now())
  ON CONFLICT (user_id) DO UPDATE
    SET custno = EXCLUDED.custno,
        assigned_by = EXCLUDED.assigned_by,
        assigned_at = EXCLUDED.assigned_at;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_store_checkout_context()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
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

  SELECT jsonb_build_object(
    'user_id', profile.id,
    'email', profile.email,
    'first_name', profile.first_name,
    'last_name', profile.last_name,
    'phone', profile.phone,
    'customer_number', customer.custno,
    'customer_name', customer.custname,
    'payment_term', customer.payterm,
    'delivery', COALESCE((
      SELECT jsonb_build_object(
        'address', orders.delivery_address,
        'city', orders.city,
        'province', orders.province,
        'postal_code', orders.postal_code,
        'instructions', orders.delivery_instructions
      )
      FROM public.store_orders AS orders
      WHERE orders.user_id = account_id
      ORDER BY orders.created_at DESC
      LIMIT 1
    ), '{}'::jsonb)
  )
  INTO result
  FROM public.profiles AS profile
  JOIN public.store_customer_links AS link ON link.user_id = profile.id
  JOIN public.customer AS customer ON customer.custno = link.custno
  WHERE profile.id = account_id
    AND profile.account_status = 'active'
    AND NOT customer.is_deleted;

  IF result IS NULL THEN
    RAISE EXCEPTION 'Your account is not linked to an active ERP customer. Contact Spotibai support.' USING ERRCODE = '42501';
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

  SELECT customer.* INTO customer_record
  FROM public.customer AS customer
  JOIN public.store_customer_links AS link ON link.custno = customer.custno
  WHERE link.user_id = account_id
    AND NOT customer.is_deleted
  FOR SHARE OF customer;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Your account is not linked to an active ERP customer.' USING ERRCODE = '42501';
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
  full_name := trim(account_profile.first_name || ' ' || account_profile.last_name);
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

  UPDATE public.profiles
  SET phone = trim(p_order->>'phone')
  WHERE id = account_id;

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

REVOKE ALL ON FUNCTION public.admin_list_store_customer_links() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_set_store_customer_link(varchar, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_store_checkout_context() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.place_store_order(jsonb, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.refresh_store_order_payment_status() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_business_permissions() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_store_customer_links() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_store_customer_link(varchar, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_store_checkout_context() TO authenticated;
GRANT EXECUTE ON FUNCTION public.place_store_order(jsonb, uuid) TO authenticated;
