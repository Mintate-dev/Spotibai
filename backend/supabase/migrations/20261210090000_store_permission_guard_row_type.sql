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

REVOKE ALL ON FUNCTION public.enforce_business_permissions() FROM PUBLIC, anon, authenticated;
NOTIFY pgrst, 'reload schema';
