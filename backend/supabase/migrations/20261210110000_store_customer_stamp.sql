DO $$
BEGIN
  IF to_regclass('public.customer') IS NULL
    OR to_regclass('public.store_checkout_authorizations') IS NULL
    OR to_regclass('public.audit_log') IS NULL
    OR to_regprocedure('public.audit_user()') IS NULL
    OR to_regprocedure('public.audit_stamp(text)') IS NULL
    OR to_regprocedure('public.trg_set_stamp()') IS NULL THEN
    RAISE EXCEPTION 'Apply the ERP audit and Store checkout migrations before this migration.';
  END IF;
END;
$$;

UPDATE public.customer AS customer
SET stamp = (
  SELECT 'ADD system ' || to_char(
    audit_log.action_at AT TIME ZONE 'Asia/Manila',
    'YYYY-MM-DD HH12:MI AM'
  )
  FROM public.audit_log AS audit_log
  WHERE audit_log.table_name = 'customer'
    AND audit_log.action = 'ADD'
    AND audit_log.record_key = customer.custno
    AND to_char(audit_log.action_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM')
      = substring(customer.stamp FROM '(\d{4}-\d{2}-\d{2} \d{2}:\d{2} [AP]M)$')
  ORDER BY audit_log.action_at
  LIMIT 1
)
FROM public.store_customer_links AS link
JOIN auth.users AS account ON account.id = link.user_id
WHERE link.custno = customer.custno
  AND customer.stamp ~ '^EDIT [0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{1,12} \d{4}-\d{2}-\d{2} \d{2}:\d{2} [AP]M$'
  AND substring(customer.stamp FROM '^EDIT ([0-9a-f-]+) ')
    = left(account.id::text, length(substring(customer.stamp FROM '^EDIT ([0-9a-f-]+) ')))
  AND EXISTS (
    SELECT 1
    FROM public.audit_log AS audit_log
    WHERE audit_log.table_name = 'customer'
      AND audit_log.action = 'ADD'
      AND audit_log.record_key = customer.custno
      AND to_char(audit_log.action_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM')
        = substring(customer.stamp FROM '(\d{4}-\d{2}-\d{2} \d{2}:\d{2} [AP]M)$')
  );

CREATE OR REPLACE FUNCTION public.audit_stamp(p_action text)
RETURNS text
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  WITH stamp_parts AS (
    SELECT
      p_action AS action_label,
      CASE
        WHEN public.audit_user() ~* '^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$'
          THEN 'system'
        ELSE public.audit_user()
      END AS actor,
      to_char(now() AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM') AS occurred_at
  )
  SELECT action_label || ' ' ||
         left(actor, greatest(0, 60 - char_length(action_label) - char_length(occurred_at) - 2)) ||
         ' ' || occurred_at
  FROM stamp_parts;
$$;

CREATE OR REPLACE FUNCTION public.trg_set_stamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.stamp := public.audit_stamp('ADD');
  ELSIF TG_TABLE_NAME = 'customer'
    AND OLD.stamp LIKE 'ADD %'
    AND pg_catalog.age(OLD.xmin) = '0'::pg_catalog.xid
    AND EXISTS (
      SELECT 1
      FROM public.store_checkout_authorizations AS authorization
      WHERE authorization.transaction_id = pg_catalog.txid_current()
        AND authorization.user_id = auth.uid()
        AND authorization.authorization_type = 'customer_registration'
        AND authorization.customer_number = OLD.custno
    ) THEN
    NEW.stamp := OLD.stamp;
  ELSIF (to_jsonb(OLD) - 'stamp') = (to_jsonb(NEW) - 'stamp') THEN
    NEW.stamp := OLD.stamp;
  ELSIF NOT OLD.is_deleted AND NEW.is_deleted THEN
    NEW.stamp := public.audit_stamp('DELETE');
  ELSIF OLD.is_deleted AND NOT NEW.is_deleted THEN
    NEW.stamp := public.audit_stamp('RESTORE');
  ELSIF TG_TABLE_NAME = 'product' THEN
    IF OLD.store_visible IS DISTINCT FROM NEW.store_visible THEN
      NEW.stamp := 'EDIT ' || to_char(now() AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM');
    ELSE
      NEW.stamp := public.audit_stamp('EDIT');
    END IF;
  ELSE
    NEW.stamp := public.audit_stamp('EDIT');
  END IF;
  RETURN NEW;
END;
$$;

