CREATE OR REPLACE FUNCTION public.trg_block_sale_hard_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_TABLE_NAME = 'sales' THEN
    IF current_setting('spotibai.sale_purge_transno', true)
        IS NOT DISTINCT FROM OLD.transno THEN
      RETURN OLD;
    END IF;
  ELSIF TG_TABLE_NAME = 'salesdetail' THEN
    IF current_setting('spotibai.sale_purge_transno', true)
        IS NOT DISTINCT FROM OLD.transno
        OR current_setting('spotibai.product_purge_prodcode', true)
        IS NOT DISTINCT FROM OLD.prodcode THEN
      RETURN OLD;
    END IF;
  END IF;

  RAISE EXCEPTION 'Hard delete is allowed only through a protected inactive product or sale purge.';
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_block_product_history_hard_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_setting('spotibai.product_purge_prodcode', true)
      IS NOT DISTINCT FROM OLD.prodcode THEN
    RETURN OLD;
  END IF;

  RAISE EXCEPTION 'Hard delete is allowed only through the protected inactive-product purge.';
END;
$$;

DROP TRIGGER IF EXISTS pricehist_bd_block ON public.pricehist;
CREATE TRIGGER pricehist_bd_block
BEFORE DELETE ON public.pricehist
FOR EACH ROW EXECUTE FUNCTION public.trg_block_product_history_hard_delete();

CREATE OR REPLACE FUNCTION public.permanently_delete_inactive_product(p_prodcode varchar(6))
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  product_record public.product%ROWTYPE;
BEGIN
  IF NOT public.has_permission('products.delete') THEN
    RAISE EXCEPTION 'Permission denied: products.delete.' USING ERRCODE = '42501';
  END IF;

  IF p_prodcode IS NULL OR btrim(p_prodcode) = '' THEN
    RAISE EXCEPTION 'A product code is required.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO product_record
  FROM public.product
  WHERE prodcode = p_prodcode
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The product no longer exists.' USING ERRCODE = 'P0002';
  END IF;
  IF NOT product_record.is_deleted THEN
    RAISE EXCEPTION 'Only inactive products can be permanently deleted.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  SELECT 'salesdetail', 'DELETE', concat_ws('|', detail.transno, detail.prodcode),
         to_jsonb(detail), NULL, public.audit_user()
  FROM public.salesdetail AS detail
  WHERE detail.prodcode = p_prodcode;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  SELECT 'pricehist', 'DELETE', concat_ws('|', price_record.effdate::text, price_record.prodcode),
         to_jsonb(price_record), NULL, public.audit_user()
  FROM public.pricehist AS price_record
  WHERE price_record.prodcode = p_prodcode;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  VALUES (
    'product', 'DELETE', product_record.prodcode, to_jsonb(product_record), NULL, public.audit_user()
  );

  PERFORM set_config('spotibai.product_purge_prodcode', product_record.prodcode, true);
  DELETE FROM public.salesdetail WHERE prodcode = product_record.prodcode;
  DELETE FROM public.pricehist WHERE prodcode = product_record.prodcode;
  DELETE FROM public.product WHERE prodcode = product_record.prodcode;
END;
$$;

REVOKE ALL ON FUNCTION public.trg_block_sale_hard_delete() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_block_product_history_hard_delete() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.permanently_delete_inactive_product(varchar) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.permanently_delete_inactive_product(varchar) TO authenticated;
