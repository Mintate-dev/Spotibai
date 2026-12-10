-- Restore permissive write policies required alongside the restrictive
-- permission policies. The restrictive policies remain the authorization gate.
DO $$
DECLARE
  item record;
BEGIN
  FOR item IN
    SELECT * FROM (VALUES
      ('customer',    'customers.add',     'customers.edit',     'customers.delete'),
      ('department',  'hr.deptAdd',        'hr.deptEdit',        'hr.deptDelete'),
      ('employee',    'hr.empAdd',         'hr.empEdit',         'hr.empDelete'),
      ('job',         'hr.jobAdd',         'hr.jobEdit',         'hr.jobDelete'),
      ('jobhistory',  'hr.jhAdd',          'hr.jhEdit',          'hr.jhDelete'),
      ('payment',     'sales.add',         'sales.edit',         'sales.delete'),
      ('pricehist',   'products.priceAdd', 'products.priceEdit', 'products.priceDelete'),
      ('product',     'products.add',      'products.edit',      'products.delete'),
      ('sales',       'sales.add',         'sales.edit',         'sales.delete'),
      ('salesdetail', 'sales.detailAdd',   'sales.detailEdit',   'sales.detailDelete')
    ) AS write_permissions(table_name, insert_permission, update_permission, delete_permission)
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', item.table_name);
    EXECUTE format('DROP POLICY IF EXISTS spotibai_insert_access ON public.%I', item.table_name);
    EXECUTE format(
      'CREATE POLICY spotibai_insert_access ON public.%I FOR INSERT TO authenticated WITH CHECK (true)',
      item.table_name
    );
    EXECUTE format('DROP POLICY IF EXISTS spotibai_insert ON public.%I', item.table_name);
    EXECUTE format(
      'CREATE POLICY spotibai_insert ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (public.has_permission(%L))',
      item.table_name, item.insert_permission
    );

    EXECUTE format('DROP POLICY IF EXISTS spotibai_update_access ON public.%I', item.table_name);
    EXECUTE format(
      'CREATE POLICY spotibai_update_access ON public.%I FOR UPDATE TO authenticated USING (true) WITH CHECK (true)',
      item.table_name
    );
    EXECUTE format('DROP POLICY IF EXISTS spotibai_update ON public.%I', item.table_name);
    EXECUTE format(
      'CREATE POLICY spotibai_update ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.has_permission(%L) OR public.has_permission(%L)) WITH CHECK (public.has_permission(%L) OR public.has_permission(%L))',
      item.table_name,
      item.update_permission,
      item.delete_permission,
      item.update_permission,
      item.delete_permission
    );
  END LOOP;
END;
$$;
