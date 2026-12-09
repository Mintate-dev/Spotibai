CREATE OR REPLACE FUNCTION public.audit_stamp(p_action text)
RETURNS text
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
  WITH stamp_parts AS (
    SELECT p_action AS action_label,
           public.audit_user() AS actor,
           to_char(now() AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM') AS occurred_at
  )
  SELECT action_label || ' ' ||
         left(actor, greatest(0, 60 - char_length(action_label) - char_length(occurred_at) - 2)) ||
         ' ' || occurred_at
  FROM stamp_parts;
$$;
