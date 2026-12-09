ALTER TABLE public.product
  ADD COLUMN IF NOT EXISTS store_visible boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.get_store_catalog()
RETURNS TABLE (
  prodcode character varying(6),
  description character varying(30),
  unit character varying(3),
  unitprice numeric(10, 2)
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT
    p.prodcode,
    p.description,
    p.unit,
    effective_price.unitprice
  FROM public.product AS p
  CROSS JOIN LATERAL (
    SELECT ph.unitprice
    FROM public.pricehist AS ph
    WHERE ph.prodcode = p.prodcode
      AND ph.is_deleted = false
      AND ph.effdate <= CURRENT_DATE
    ORDER BY ph.effdate DESC
    LIMIT 1
  ) AS effective_price
  WHERE p.is_deleted = false
    AND p.store_visible = true
    AND effective_price.unitprice IS NOT NULL
  ORDER BY p.description NULLS LAST, p.prodcode;
$function$;

REVOKE ALL ON FUNCTION public.get_store_catalog() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_store_catalog() TO anon, authenticated;
