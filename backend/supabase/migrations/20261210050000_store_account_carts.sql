CREATE TABLE IF NOT EXISTS public.store_carts (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  items jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(items) = 'array')
);

ALTER TABLE public.store_carts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_carts FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON public.store_carts TO authenticated;

DROP POLICY IF EXISTS store_carts_read_own ON public.store_carts;
CREATE POLICY store_carts_read_own ON public.store_carts
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS store_carts_insert_own ON public.store_carts;
CREATE POLICY store_carts_insert_own ON public.store_carts
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS store_carts_update_own ON public.store_carts;
CREATE POLICY store_carts_update_own ON public.store_carts
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
