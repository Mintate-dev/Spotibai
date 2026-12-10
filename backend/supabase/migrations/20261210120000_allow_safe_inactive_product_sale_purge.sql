CREATE OR REPLACE FUNCTION public.trg_block_product_hard_delete()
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

DROP TRIGGER IF EXISTS product_bd_block ON public.product;
CREATE TRIGGER product_bd_block
BEFORE DELETE ON public.product
FOR EACH ROW EXECUTE FUNCTION public.trg_block_product_hard_delete();

CREATE OR REPLACE FUNCTION public.trg_block_sale_hard_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_setting('spotibai.sale_purge_transno', true)
      IS NOT DISTINCT FROM OLD.transno THEN
    RETURN OLD;
  END IF;

  RAISE EXCEPTION 'Hard delete is allowed only through the protected inactive-sale purge.';
END;
$$;

DROP TRIGGER IF EXISTS sales_bd_block ON public.sales;
CREATE TRIGGER sales_bd_block
BEFORE DELETE ON public.sales
FOR EACH ROW EXECUTE FUNCTION public.trg_block_sale_hard_delete();

DROP TRIGGER IF EXISTS salesdetail_bd_block ON public.salesdetail;
CREATE TRIGGER salesdetail_bd_block
BEFORE DELETE ON public.salesdetail
FOR EACH ROW EXECUTE FUNCTION public.trg_block_sale_hard_delete();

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

  IF EXISTS (SELECT 1 FROM public.salesdetail WHERE prodcode = p_prodcode)
      OR EXISTS (SELECT 1 FROM public.pricehist WHERE prodcode = p_prodcode) THEN
    RAISE EXCEPTION 'This product has sales or price history and cannot be permanently deleted.' USING ERRCODE = '23503';
  END IF;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  VALUES (
    'product', 'DELETE', product_record.prodcode, to_jsonb(product_record), NULL, public.audit_user()
  );

  PERFORM set_config('spotibai.product_purge_prodcode', product_record.prodcode, true);
  DELETE FROM public.product WHERE prodcode = product_record.prodcode;
END;
$$;

CREATE OR REPLACE FUNCTION public.permanently_delete_inactive_sale(p_transno varchar(8))
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  sale_record public.sales%ROWTYPE;
BEGIN
  IF NOT public.has_permission('sales.delete') THEN
    RAISE EXCEPTION 'Permission denied: sales.delete.' USING ERRCODE = '42501';
  END IF;

  IF p_transno IS NULL OR btrim(p_transno) = '' THEN
    RAISE EXCEPTION 'A transaction number is required.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO sale_record
  FROM public.sales
  WHERE transno = p_transno
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The sale no longer exists.' USING ERRCODE = 'P0002';
  END IF;
  IF NOT sale_record.is_deleted THEN
    RAISE EXCEPTION 'Only inactive sales can be permanently deleted.' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (SELECT 1 FROM public.payment WHERE transno = p_transno)
      OR EXISTS (SELECT 1 FROM public.store_orders WHERE transno = p_transno) THEN
    RAISE EXCEPTION 'This sale has payment or Store-order history and cannot be permanently deleted.' USING ERRCODE = '23503';
  END IF;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  SELECT 'salesdetail', 'DELETE', concat_ws('|', detail.transno, detail.prodcode),
         to_jsonb(detail), NULL, public.audit_user()
  FROM public.salesdetail AS detail
  WHERE detail.transno = p_transno;

  INSERT INTO public.audit_log (
    table_name, action, record_key, old_values, new_values, action_by
  )
  VALUES (
    'sales', 'DELETE', sale_record.transno, to_jsonb(sale_record), NULL, public.audit_user()
  );

  PERFORM set_config('spotibai.sale_purge_transno', sale_record.transno, true);
  DELETE FROM public.salesdetail WHERE transno = sale_record.transno;
  DELETE FROM public.sales WHERE transno = sale_record.transno;
END;
$$;

REVOKE ALL ON FUNCTION public.trg_block_product_hard_delete() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_block_sale_hard_delete() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.permanently_delete_inactive_product(varchar) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.permanently_delete_inactive_sale(varchar) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.permanently_delete_inactive_product(varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.permanently_delete_inactive_sale(varchar) TO authenticated;
