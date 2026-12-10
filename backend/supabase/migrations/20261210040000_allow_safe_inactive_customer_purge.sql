CREATE OR REPLACE FUNCTION public.trg_block_customer_hard_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_setting('spotibai.customer_purge_custno', true)
      IS NOT DISTINCT FROM OLD.custno THEN
    RETURN OLD;
  END IF;

  RAISE EXCEPTION 'Hard delete is allowed only through the protected inactive-customer purge.';
END;
$$;

DROP TRIGGER IF EXISTS customer_bd_block ON public.customer;
CREATE TRIGGER customer_bd_block
BEFORE DELETE ON public.customer
FOR EACH ROW EXECUTE FUNCTION public.trg_block_customer_hard_delete();

CREATE OR REPLACE FUNCTION public.permanently_delete_inactive_customer(p_custno varchar(5))
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  customer_record public.customer%ROWTYPE;
BEGIN
  IF NOT public.has_permission('customers.delete') THEN
    RAISE EXCEPTION 'Permission denied: customers.delete.' USING ERRCODE = '42501';
  END IF;

  IF p_custno IS NULL OR btrim(p_custno) = '' THEN
    RAISE EXCEPTION 'A customer number is required.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO customer_record
  FROM public.customer
  WHERE custno = p_custno
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The customer no longer exists.' USING ERRCODE = 'P0002';
  END IF;
  IF NOT customer_record.is_deleted THEN
    RAISE EXCEPTION 'Only inactive customers can be permanently deleted.' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (SELECT 1 FROM public.sales WHERE custno = p_custno)
      OR EXISTS (SELECT 1 FROM public.store_customer_links WHERE custno = p_custno)
      OR EXISTS (SELECT 1 FROM public.store_orders WHERE custno = p_custno) THEN
    RAISE EXCEPTION 'This customer has linked sales or Store history and cannot be permanently deleted.' USING ERRCODE = '23503';
  END IF;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  VALUES (
    'customer', 'DELETE', customer_record.custno, to_jsonb(customer_record), NULL, public.audit_user()
  );

  PERFORM set_config('spotibai.customer_purge_custno', customer_record.custno, true);
  DELETE FROM public.customer WHERE custno = customer_record.custno;
END;
$$;

REVOKE ALL ON FUNCTION public.trg_block_customer_hard_delete() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.permanently_delete_inactive_customer(varchar) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.permanently_delete_inactive_customer(varchar) TO authenticated;
