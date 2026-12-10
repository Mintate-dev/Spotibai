-- Sales are soft-deleted for history; linked line items and payments stay attached.
-- Keep hard-delete protections in place, but allow inactivation with active children.
DROP TRIGGER IF EXISTS sales_bu_check ON public.sales;
