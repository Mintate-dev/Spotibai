DROP POLICY IF EXISTS spotibai_update_allow ON public.product;

CREATE POLICY spotibai_update_allow ON public.product
  AS PERMISSIVE
  FOR UPDATE TO authenticated
  USING (
    public.has_permission('products.edit')
    OR public.has_permission('products.delete')
  )
  WITH CHECK (
    public.has_permission('products.edit')
    OR public.has_permission('products.delete')
  );
