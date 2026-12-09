CREATE OR REPLACE FUNCTION public.trg_set_stamp() RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.stamp := public.audit_stamp('ADD');
    ELSIF (to_jsonb(OLD) - 'stamp') = (to_jsonb(NEW) - 'stamp') THEN
        NEW.stamp := OLD.stamp;
    ELSIF NOT OLD.is_deleted AND NEW.is_deleted THEN
        NEW.stamp := public.audit_stamp('DELETE');
    ELSIF OLD.is_deleted AND NOT NEW.is_deleted THEN
        NEW.stamp := public.audit_stamp('RESTORE');
    ELSIF TG_TABLE_NAME = 'product' THEN
        IF OLD.store_visible IS DISTINCT FROM NEW.store_visible THEN
            NEW.stamp := 'EDIT ' || to_char(now() AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM');
        ELSE
            NEW.stamp := public.audit_stamp('EDIT');
        END IF;
    ELSE
        NEW.stamp := public.audit_stamp('EDIT');
    END IF;
    RETURN NEW;
END;
$$;
