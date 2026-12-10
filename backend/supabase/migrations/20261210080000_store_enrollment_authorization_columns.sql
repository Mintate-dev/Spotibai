DO $$
BEGIN
  IF to_regclass('public.store_checkout_authorizations') IS NULL THEN
    RAISE EXCEPTION 'Apply the Store checkout migration before this migration.';
  END IF;
END;
$$;

ALTER TABLE public.store_checkout_authorizations
  ADD COLUMN IF NOT EXISTS authorization_type text,
  ADD COLUMN IF NOT EXISTS customer_number varchar(5);

ALTER TABLE public.store_customer_links
  ADD COLUMN IF NOT EXISTS store_first_name varchar(80) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_last_name varchar(80) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_phone varchar(40) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS store_delivery_address varchar(240) NOT NULL DEFAULT '';

UPDATE public.store_checkout_authorizations
SET authorization_type = 'checkout'
WHERE authorization_type IS NULL;

ALTER TABLE public.store_checkout_authorizations
  ALTER COLUMN authorization_type SET DEFAULT 'checkout',
  ALTER COLUMN authorization_type SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.store_checkout_authorizations'::regclass
      AND conname = 'store_checkout_authorizations_type_check'
  ) THEN
    ALTER TABLE public.store_checkout_authorizations
      ADD CONSTRAINT store_checkout_authorizations_type_check
      CHECK (authorization_type IN ('checkout', 'customer_registration'));
  END IF;
END;
$$;

NOTIFY pgrst, 'reload schema';
