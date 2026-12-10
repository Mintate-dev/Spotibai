DO $$
BEGIN
  IF to_regprocedure('public.get_store_customer_profile()') IS NULL THEN
    RAISE EXCEPTION
      'Missing public.get_store_customer_profile(). Apply the Store checkout and customer enrollment migrations before this migration.';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_store_customer_profile() TO authenticated;

NOTIFY pgrst, 'reload schema';
