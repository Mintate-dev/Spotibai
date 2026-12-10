


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE OR REPLACE FUNCTION "public"."audit_stamp"("p_action" "text") RETURNS "text"
    LANGUAGE "sql" STABLE
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
    SELECT p_action || ' ' || public.audit_user() || ' ' ||
           to_char(now() AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM');
$$;


ALTER FUNCTION "public"."audit_stamp"("p_action" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."audit_user"() RETURNS "text"
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  SELECT COALESCE(auth.uid()::text, current_user::text);
$$;


ALTER FUNCTION "public"."audit_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."enforce_business_permissions"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
DECLARE
  module_key text := TG_ARGV[0];
  action_key text;
  record_changed boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    action_key := CASE module_key
      WHEN 'products.price' THEN 'products.priceAdd'
      WHEN 'hr.job' THEN 'hr.jobAdd'
      WHEN 'hr.dept' THEN 'hr.deptAdd'
      WHEN 'hr.emp' THEN 'hr.empAdd'
      WHEN 'hr.jh' THEN 'hr.jhAdd'
      WHEN 'sales.detail' THEN 'sales.detailAdd'
      WHEN 'sales.payment' THEN 'sales.add'
      ELSE module_key || '.add'
    END;
    IF NOT public.has_permission(action_key) THEN
      RAISE EXCEPTION 'Permission denied: %.', action_key USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  record_changed := (to_jsonb(OLD) - 'is_deleted' - 'stamp')
                    IS DISTINCT FROM
                    (to_jsonb(NEW) - 'is_deleted' - 'stamp');

  IF NEW.is_deleted IS DISTINCT FROM OLD.is_deleted THEN
    action_key := CASE module_key
      WHEN 'products.price' THEN 'products.priceDelete'
      WHEN 'hr.job' THEN 'hr.jobDelete'
      WHEN 'hr.dept' THEN 'hr.deptDelete'
      WHEN 'hr.emp' THEN 'hr.empDelete'
      WHEN 'hr.jh' THEN 'hr.jhDelete'
      WHEN 'sales.detail' THEN 'sales.detailDelete'
      WHEN 'sales.payment' THEN 'sales.delete'
      ELSE module_key || '.delete'
    END;
    IF NOT public.has_permission(action_key) THEN
      RAISE EXCEPTION 'Permission denied: %.', action_key USING ERRCODE = '42501';
    END IF;
  END IF;

  IF record_changed THEN
    action_key := CASE module_key
      WHEN 'products.price' THEN 'products.priceEdit'
      WHEN 'hr.job' THEN 'hr.jobEdit'
      WHEN 'hr.dept' THEN 'hr.deptEdit'
      WHEN 'hr.emp' THEN 'hr.empEdit'
      WHEN 'hr.jh' THEN 'hr.jhEdit'
      WHEN 'sales.detail' THEN 'sales.detailEdit'
      WHEN 'sales.payment' THEN 'sales.edit'
      ELSE module_key || '.edit'
    END;
    IF NOT public.has_permission(action_key) THEN
      RAISE EXCEPTION 'Permission denied: %.', action_key USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."enforce_business_permissions"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_auth_user_profile"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  full_name text;
  first_name text;
  last_name text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    full_name := COALESCE(
      NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'name'), ''),
      ''
    );
    first_name := COALESCE(
      NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'first_name'), ''),
      NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'given_name'), ''),
      (pg_catalog.regexp_match(full_name, '^\s*(\S+)'))[1],
      ''
    );
    last_name := COALESCE(
      NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'last_name'), ''),
      NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'family_name'), ''),
      NULLIF(pg_catalog.btrim(pg_catalog.regexp_replace(full_name, '^\s*\S+\s*', '')), ''),
      ''
    );

    INSERT INTO public.profiles (id, email, first_name, last_name, role, account_status)
    VALUES (NEW.id, NEW.email, first_name, last_name, 'user', 'pending')
    ON CONFLICT (id) DO NOTHING;
  ELSE
    UPDATE public.profiles
    SET email = NEW.email, updated_at = pg_catalog.now()
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."handle_auth_user_profile"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."has_permission"("permission_name" "text") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = auth.uid()
      AND profile.account_status = 'active'
      AND (
        profile.role = 'superadmin'
        OR (
          COALESCE((profile.permissions ->> permission_name)::boolean, false)
          AND (
            permission_name LIKE '%.view'
            OR COALESCE(
              (profile.permissions ->> (split_part(permission_name, '.', 1) || '.view'))::boolean,
              false
            )
          )
        )
      )
  );
$$;


ALTER FUNCTION "public"."has_permission"("permission_name" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_superadmin"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = auth.uid()
      AND profile.account_status = 'active'
      AND profile.role = 'superadmin'
  );
$$;


ALTER FUNCTION "public"."is_superadmin"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_system_admin"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS profile
    WHERE profile.id = auth.uid()
      AND profile.account_status = 'active'
      AND profile.role IN ('superadmin', 'admin')
  );
$$;


ALTER FUNCTION "public"."is_system_admin"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."manage_profile"("target_user_id" "uuid", "new_role" "text", "new_status" "text", "new_permissions" "jsonb", "new_first_name" "text", "new_last_name" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  caller_role text;
  target_role text;
BEGIN
  IF auth.uid() IS NULL OR target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot manage your own administrative profile.';
  END IF;

  PERFORM pg_advisory_xact_lock(73640192);

  SELECT role INTO caller_role
  FROM public.profiles
  WHERE id = auth.uid() AND account_status = 'active'
  FOR SHARE;

  SELECT role INTO target_role
  FROM public.profiles
  WHERE id = target_user_id
  FOR UPDATE;

  IF target_role IS NULL THEN
    RAISE EXCEPTION 'The target profile does not exist.';
  END IF;
  IF caller_role IS NULL OR caller_role NOT IN ('superadmin', 'admin') THEN
    RAISE EXCEPTION 'Only administrators may manage user accounts.';
  END IF;
  IF target_role = 'superadmin' THEN
    RAISE EXCEPTION 'Super Admin accounts cannot be managed by another account.';
  END IF;
  IF new_role IS NULL OR new_role NOT IN ('superadmin', 'admin', 'user') THEN
    RAISE EXCEPTION 'Invalid account role.';
  END IF;
  IF new_status IS NULL OR new_status NOT IN ('active', 'pending', 'blocked', 'disapproved') THEN
    RAISE EXCEPTION 'Invalid account status.';
  END IF;
  IF jsonb_typeof(new_permissions) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Permissions must be a JSON object.';
  END IF;
  IF length(trim(COALESCE(new_first_name, ''))) = 0
     OR length(trim(COALESCE(new_first_name, ''))) > 80
     OR length(trim(COALESCE(new_last_name, ''))) > 80 THEN
    RAISE EXCEPTION 'First name must be non-empty and names must be no longer than 80 characters.';
  END IF;
  IF NOT public.valid_spotibai_permissions(new_permissions) THEN
    RAISE EXCEPTION 'Permissions contain an unsupported key or a non-boolean value.';
  END IF;

  IF caller_role = 'admin'
     AND (target_role <> 'user' OR new_role <> 'user') THEN
    RAISE EXCEPTION 'Admins may manage User accounts only.';
  END IF;

  UPDATE public.profiles
  SET role = new_role,
      account_status = new_status,
      permissions = new_permissions,
      first_name = trim(new_first_name),
      last_name = trim(COALESCE(new_last_name, ''))
  WHERE id = target_user_id;
END;
$$;


ALTER FUNCTION "public"."manage_profile"("target_user_id" "uuid", "new_role" "text", "new_status" "text", "new_permissions" "jsonb", "new_first_name" "text", "new_last_name" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."review_applicant"("target_user_id" "uuid", "new_status" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
DECLARE
  caller_role text;
  target_role text;
  target_status text;
BEGIN
  IF auth.uid() IS NULL OR target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot review your own account.';
  END IF;

  PERFORM pg_advisory_xact_lock(73640192);

  SELECT role INTO caller_role
  FROM public.profiles
  WHERE id = auth.uid() AND account_status = 'active'
  FOR SHARE;

  SELECT role, account_status INTO target_role, target_status
  FROM public.profiles
  WHERE id = target_user_id
  FOR UPDATE;

  IF target_role IS NULL THEN
    RAISE EXCEPTION 'The selected applicant does not exist.';
  END IF;
  IF caller_role IS NULL OR caller_role NOT IN ('superadmin', 'admin') THEN
    RAISE EXCEPTION 'Only active administrators may review applicants.';
  END IF;
  IF target_role <> 'user' THEN
    RAISE EXCEPTION 'Only User accounts may be reviewed as applicants.';
  END IF;
  IF target_status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending applicants may be reviewed.';
  END IF;
  IF new_status IS NULL OR new_status NOT IN ('active', 'disapproved') THEN
    RAISE EXCEPTION 'Applicant status must be active or disapproved.';
  END IF;

  UPDATE public.profiles
  SET account_status = new_status
  WHERE id = target_user_id;
END;
$$;


ALTER FUNCTION "public"."review_applicant"("target_user_id" "uuid", "new_status" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."touch_profile_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."touch_profile_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_audit_log"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'auth', 'pg_temp'
    AS $$
DECLARE
    v_action TEXT;
    v_key    TEXT;
BEGIN
    SELECT string_agg(to_jsonb(NEW) ->> k, '|' ORDER BY ord)
      INTO v_key
      FROM unnest(TG_ARGV) WITH ORDINALITY AS t(k, ord);

    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
        VALUES (TG_TABLE_NAME, 'ADD', v_key, NULL, to_jsonb(NEW), public.audit_user());
    ELSE
        IF (to_jsonb(OLD) - 'stamp') = (to_jsonb(NEW) - 'stamp') THEN
            RETURN NULL;                             -- nothing changed, no log
        END IF;
        v_action := CASE
                      WHEN NOT OLD.is_deleted AND NEW.is_deleted THEN 'DELETE'
                      WHEN OLD.is_deleted AND NOT NEW.is_deleted THEN 'RESTORE'
                      ELSE 'EDIT'
                    END;
        INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
        VALUES (TG_TABLE_NAME, v_action, v_key, to_jsonb(OLD), to_jsonb(NEW), public.audit_user());
    END IF;
    RETURN NULL;
END;
$$;


ALTER FUNCTION "public"."trg_audit_log"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_block_hard_delete"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
    RAISE EXCEPTION 'Hard delete/truncate not allowed on %. Use UPDATE ... SET is_deleted = true.', TG_TABLE_NAME;
END;
$$;


ALTER FUNCTION "public"."trg_block_hard_delete"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_check_children"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
DECLARE
    v_n INT := 0;
BEGIN
    IF NOT (NEW.is_deleted AND NOT OLD.is_deleted) THEN
        RETURN NEW;                                  -- not a soft delete
    END IF;

    CASE TG_TABLE_NAME
        WHEN 'employee' THEN
            SELECT count(*) INTO v_n FROM (
                SELECT 1 FROM public.jobhistory WHERE empno = OLD.empno AND NOT is_deleted
                UNION ALL
                SELECT 1 FROM public.sales      WHERE empno = OLD.empno AND NOT is_deleted) c;
        WHEN 'department' THEN
            SELECT count(*) INTO v_n FROM public.jobhistory
             WHERE deptcode = OLD.deptcode AND NOT is_deleted;
        WHEN 'job' THEN
            SELECT count(*) INTO v_n FROM public.jobhistory
             WHERE jobcode = OLD.jobcode AND NOT is_deleted;
        WHEN 'customer' THEN
            SELECT count(*) INTO v_n FROM public.sales
             WHERE custno = OLD.custno AND NOT is_deleted;
        WHEN 'sales' THEN
            SELECT count(*) INTO v_n FROM (
                SELECT 1 FROM public.salesdetail WHERE transno = OLD.transno AND NOT is_deleted
                UNION ALL
                SELECT 1 FROM public.payment     WHERE transno = OLD.transno AND NOT is_deleted) c;
        WHEN 'product' THEN
            SELECT count(*) INTO v_n FROM (
                SELECT 1 FROM public.salesdetail WHERE prodcode = OLD.prodcode AND NOT is_deleted
                UNION ALL
                SELECT 1 FROM public.pricehist   WHERE prodcode = OLD.prodcode AND NOT is_deleted) c;
        ELSE
            NULL;                                    -- child tables: nothing to check
    END CASE;

    IF v_n > 0 THEN
        RAISE EXCEPTION 'Cannot delete % row: % active related record(s) still exist.', TG_TABLE_NAME, v_n;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_check_children"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_protect_audit_log"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
    RAISE EXCEPTION 'audit_log is append-only.';
END;
$$;


ALTER FUNCTION "public"."trg_protect_audit_log"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_set_stamp"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.stamp := public.audit_stamp('ADD');
    ELSIF (to_jsonb(OLD) - 'stamp') = (to_jsonb(NEW) - 'stamp') THEN
        NEW.stamp := OLD.stamp;                      -- nothing changed
    ELSIF NOT OLD.is_deleted AND NEW.is_deleted THEN
        NEW.stamp := public.audit_stamp('DELETE');
    ELSIF OLD.is_deleted AND NOT NEW.is_deleted THEN
        NEW.stamp := public.audit_stamp('RESTORE');
    ELSE
        NEW.stamp := public.audit_stamp('EDIT');
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_set_stamp"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."valid_spotibai_permissions"("permission_set" "jsonb") RETURNS boolean
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  SELECT jsonb_typeof(permission_set) = 'object'
    AND NOT EXISTS (
      SELECT 1
      FROM jsonb_each(permission_set) AS entry
      WHERE jsonb_typeof(entry.value) <> 'boolean'
         OR entry.key NOT IN (
           'customers.view', 'customers.add', 'customers.edit', 'customers.delete',
           'products.view', 'products.add', 'products.edit', 'products.delete',
           'products.priceAdd', 'products.priceEdit', 'products.priceDelete',
           'hr.view', 'hr.jobAdd', 'hr.jobEdit', 'hr.jobDelete',
           'hr.deptAdd', 'hr.deptEdit', 'hr.deptDelete',
           'hr.empAdd', 'hr.empEdit', 'hr.empDelete',
           'hr.jhView', 'hr.jhAdd', 'hr.jhEdit', 'hr.jhDelete',
           'sales.view', 'sales.add', 'sales.edit', 'sales.delete',
           'sales.detailView', 'sales.detailAdd', 'sales.detailEdit', 'sales.detailDelete',
           'reports.view', 'reports.topCustomers', 'reports.productMaster',
           'reports.topProducts', 'reports.activeEmployees', 'reports.allEmployees',
           'reports.empJobHistory', 'reports.topSales', 'reports.payment'
         )
    );
$$;


ALTER FUNCTION "public"."valid_spotibai_permissions"("permission_set" "jsonb") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."audit_log" (
    "audit_id" bigint NOT NULL,
    "table_name" character varying(30) NOT NULL,
    "action" character varying(7) NOT NULL,
    "record_key" character varying(60),
    "old_values" "jsonb",
    "new_values" "jsonb",
    "action_by" character varying(50) NOT NULL,
    "action_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "audit_log_action_check" CHECK ((("action")::"text" = ANY ((ARRAY['ADD'::character varying, 'EDIT'::character varying, 'DELETE'::character varying, 'RESTORE'::character varying])::"text"[])))
);


ALTER TABLE "public"."audit_log" OWNER TO "postgres";


ALTER TABLE "public"."audit_log" ALTER COLUMN "audit_id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."audit_log_audit_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."customer" (
    "custno" character varying(5) NOT NULL,
    "custname" character varying(20),
    "address" character varying(50),
    "payterm" character varying(3),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60),
    CONSTRAINT "pay_ck" CHECK ((("payterm")::"text" = ANY ((ARRAY['COD'::character varying, '30D'::character varying, '45D'::character varying])::"text"[])))
);


ALTER TABLE "public"."customer" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."customer_active" WITH ("security_invoker"='true') AS
 SELECT "custno",
    "custname",
    "address",
    "payterm",
    "is_deleted",
    "stamp"
   FROM "public"."customer"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."customer_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."department" (
    "deptcode" character varying(3) NOT NULL,
    "deptname" character varying(20),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60)
);


ALTER TABLE "public"."department" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."department_active" WITH ("security_invoker"='true') AS
 SELECT "deptcode",
    "deptname",
    "is_deleted",
    "stamp"
   FROM "public"."department"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."department_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."employee" (
    "empno" character varying(5) NOT NULL,
    "lastname" character varying(15),
    "firstname" character varying(15),
    "gender" character(1),
    "birthdate" "date",
    "hiredate" "date",
    "sepdate" "date",
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60),
    CONSTRAINT "gender_ck" CHECK (("gender" = ANY (ARRAY['M'::"bpchar", 'F'::"bpchar"])))
);


ALTER TABLE "public"."employee" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."employee_active" WITH ("security_invoker"='true') AS
 SELECT "empno",
    "lastname",
    "firstname",
    "gender",
    "birthdate",
    "hiredate",
    "sepdate",
    "is_deleted",
    "stamp"
   FROM "public"."employee"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."employee_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."job" (
    "jobcode" character varying(4) NOT NULL,
    "jobdesc" character varying(20),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60)
);


ALTER TABLE "public"."job" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."job_active" WITH ("security_invoker"='true') AS
 SELECT "jobcode",
    "jobdesc",
    "is_deleted",
    "stamp"
   FROM "public"."job"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."job_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."jobhistory" (
    "empno" character varying(5) NOT NULL,
    "jobcode" character varying(4) NOT NULL,
    "effdate" "date" NOT NULL,
    "salary" numeric(10,2),
    "deptcode" character varying(4),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60),
    CONSTRAINT "salary_ck" CHECK (("salary" >= 0.0))
);


ALTER TABLE "public"."jobhistory" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."jobhistory_active" WITH ("security_invoker"='true') AS
 SELECT "empno",
    "jobcode",
    "effdate",
    "salary",
    "deptcode",
    "is_deleted",
    "stamp"
   FROM "public"."jobhistory"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."jobhistory_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payment" (
    "orno" character varying(8) NOT NULL,
    "paydate" "date",
    "amount" numeric(10,2),
    "transno" character varying(8),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60)
);


ALTER TABLE "public"."payment" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."payment_active" WITH ("security_invoker"='true') AS
 SELECT "orno",
    "paydate",
    "amount",
    "transno",
    "is_deleted",
    "stamp"
   FROM "public"."payment"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."payment_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."pricehist" (
    "effdate" "date" NOT NULL,
    "prodcode" character varying(6) NOT NULL,
    "unitprice" numeric(10,2),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60),
    CONSTRAINT "unitp_ck" CHECK (("unitprice" > (0)::numeric))
);


ALTER TABLE "public"."pricehist" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."pricehist_active" WITH ("security_invoker"='true') AS
 SELECT "effdate",
    "prodcode",
    "unitprice",
    "is_deleted",
    "stamp"
   FROM "public"."pricehist"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."pricehist_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product" (
    "prodcode" character varying(6) NOT NULL,
    "description" character varying(30),
    "unit" character varying(3),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60),
    CONSTRAINT "unit_ck" CHECK ((("unit")::"text" = ANY ((ARRAY['pc'::character varying, 'ea'::character varying, 'mtr'::character varying, 'pkg'::character varying, 'ltr'::character varying])::"text"[])))
);


ALTER TABLE "public"."product" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."product_active" WITH ("security_invoker"='true') AS
 SELECT "prodcode",
    "description",
    "unit",
    "is_deleted",
    "stamp"
   FROM "public"."product"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."product_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "email" "text" NOT NULL,
    "first_name" "text" DEFAULT ''::"text" NOT NULL,
    "last_name" "text" DEFAULT ''::"text" NOT NULL,
    "phone" "text" DEFAULT ''::"text" NOT NULL,
    "avatar_path" "text",
    "role" "text" DEFAULT 'user'::"text" NOT NULL,
    "account_status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "permissions" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "profiles_account_status_check" CHECK (("account_status" = ANY (ARRAY['active'::"text", 'pending'::"text", 'blocked'::"text", 'disapproved'::"text"]))),
    CONSTRAINT "profiles_permissions_check" CHECK (("jsonb_typeof"("permissions") = 'object'::"text")),
    CONSTRAINT "profiles_role_check" CHECK (("role" = ANY (ARRAY['superadmin'::"text", 'admin'::"text", 'user'::"text"])))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."sales" (
    "transno" character varying(8) NOT NULL,
    "salesdate" "date",
    "custno" character varying(5),
    "empno" character varying(5),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60)
);


ALTER TABLE "public"."sales" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."sales_active" WITH ("security_invoker"='true') AS
 SELECT "transno",
    "salesdate",
    "custno",
    "empno",
    "is_deleted",
    "stamp"
   FROM "public"."sales"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."sales_active" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."salesdetail" (
    "transno" character varying(8) NOT NULL,
    "prodcode" character varying(6) NOT NULL,
    "quantity" numeric(10,2),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "stamp" character varying(60),
    CONSTRAINT "quantity_ck" CHECK (("quantity" >= 0.0))
);


ALTER TABLE "public"."salesdetail" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."salesdetail_active" WITH ("security_invoker"='true') AS
 SELECT "transno",
    "prodcode",
    "quantity",
    "is_deleted",
    "stamp"
   FROM "public"."salesdetail"
  WHERE (NOT "is_deleted");


ALTER VIEW "public"."salesdetail_active" OWNER TO "postgres";


ALTER TABLE ONLY "public"."audit_log"
    ADD CONSTRAINT "audit_log_pkey" PRIMARY KEY ("audit_id");



ALTER TABLE ONLY "public"."customer"
    ADD CONSTRAINT "customer_pkey" PRIMARY KEY ("custno");



ALTER TABLE ONLY "public"."department"
    ADD CONSTRAINT "department_pkey" PRIMARY KEY ("deptcode");



ALTER TABLE ONLY "public"."employee"
    ADD CONSTRAINT "employee_pkey" PRIMARY KEY ("empno");



ALTER TABLE ONLY "public"."job"
    ADD CONSTRAINT "job_pkey" PRIMARY KEY ("jobcode");



ALTER TABLE ONLY "public"."jobhistory"
    ADD CONSTRAINT "jobhistory_pkey" PRIMARY KEY ("empno", "jobcode", "effdate");



ALTER TABLE ONLY "public"."payment"
    ADD CONSTRAINT "payment_pkey" PRIMARY KEY ("orno");



ALTER TABLE ONLY "public"."pricehist"
    ADD CONSTRAINT "pricehist_pkey" PRIMARY KEY ("effdate", "prodcode");



ALTER TABLE ONLY "public"."product"
    ADD CONSTRAINT "product_pkey" PRIMARY KEY ("prodcode");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sales"
    ADD CONSTRAINT "sales_pkey" PRIMARY KEY ("transno");



ALTER TABLE ONLY "public"."salesdetail"
    ADD CONSTRAINT "salesdetail_pkey" PRIMARY KEY ("transno", "prodcode");



CREATE INDEX "profiles_role_status_idx" ON "public"."profiles" USING "btree" ("role", "account_status");



CREATE OR REPLACE TRIGGER "audit_log_protect_row" BEFORE DELETE OR UPDATE ON "public"."audit_log" FOR EACH ROW EXECUTE FUNCTION "public"."trg_protect_audit_log"();



CREATE OR REPLACE TRIGGER "audit_log_protect_truncate" BEFORE TRUNCATE ON "public"."audit_log" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_protect_audit_log"();



CREATE OR REPLACE TRIGGER "customer_aiu_audit" AFTER INSERT OR UPDATE ON "public"."customer" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('custno');



CREATE OR REPLACE TRIGGER "customer_bd_block" BEFORE DELETE ON "public"."customer" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "customer_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."customer" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "customer_bt_block" BEFORE TRUNCATE ON "public"."customer" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "customer_bu_check" BEFORE UPDATE ON "public"."customer" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "department_aiu_audit" AFTER INSERT OR UPDATE ON "public"."department" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('deptcode');



CREATE OR REPLACE TRIGGER "department_bd_block" BEFORE DELETE ON "public"."department" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "department_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."department" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "department_bt_block" BEFORE TRUNCATE ON "public"."department" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "department_bu_check" BEFORE UPDATE ON "public"."department" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "employee_aiu_audit" AFTER INSERT OR UPDATE ON "public"."employee" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('empno');



CREATE OR REPLACE TRIGGER "employee_bd_block" BEFORE DELETE ON "public"."employee" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "employee_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."employee" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "employee_bt_block" BEFORE TRUNCATE ON "public"."employee" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "employee_bu_check" BEFORE UPDATE ON "public"."employee" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "job_aiu_audit" AFTER INSERT OR UPDATE ON "public"."job" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('jobcode');



CREATE OR REPLACE TRIGGER "job_bd_block" BEFORE DELETE ON "public"."job" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "job_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."job" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "job_bt_block" BEFORE TRUNCATE ON "public"."job" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "job_bu_check" BEFORE UPDATE ON "public"."job" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "jobhistory_aiu_audit" AFTER INSERT OR UPDATE ON "public"."jobhistory" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('empno', 'jobcode', 'effdate');



CREATE OR REPLACE TRIGGER "jobhistory_bd_block" BEFORE DELETE ON "public"."jobhistory" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "jobhistory_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."jobhistory" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "jobhistory_bt_block" BEFORE TRUNCATE ON "public"."jobhistory" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "jobhistory_bu_check" BEFORE UPDATE ON "public"."jobhistory" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "payment_aiu_audit" AFTER INSERT OR UPDATE ON "public"."payment" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('orno');



CREATE OR REPLACE TRIGGER "payment_bd_block" BEFORE DELETE ON "public"."payment" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "payment_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."payment" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "payment_bt_block" BEFORE TRUNCATE ON "public"."payment" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "payment_bu_check" BEFORE UPDATE ON "public"."payment" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "pricehist_aiu_audit" AFTER INSERT OR UPDATE ON "public"."pricehist" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('effdate', 'prodcode');



CREATE OR REPLACE TRIGGER "pricehist_bd_block" BEFORE DELETE ON "public"."pricehist" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "pricehist_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."pricehist" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "pricehist_bt_block" BEFORE TRUNCATE ON "public"."pricehist" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "pricehist_bu_check" BEFORE UPDATE ON "public"."pricehist" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "product_aiu_audit" AFTER INSERT OR UPDATE ON "public"."product" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('prodcode');



CREATE OR REPLACE TRIGGER "product_bd_block" BEFORE DELETE ON "public"."product" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "product_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."product" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "product_bt_block" BEFORE TRUNCATE ON "public"."product" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "product_bu_check" BEFORE UPDATE ON "public"."product" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "profiles_touch_updated_at" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."touch_profile_updated_at"();



CREATE OR REPLACE TRIGGER "sales_aiu_audit" AFTER INSERT OR UPDATE ON "public"."sales" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('transno');



CREATE OR REPLACE TRIGGER "sales_bd_block" BEFORE DELETE ON "public"."sales" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "sales_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."sales" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "sales_bt_block" BEFORE TRUNCATE ON "public"."sales" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "salesdetail_aiu_audit" AFTER INSERT OR UPDATE ON "public"."salesdetail" FOR EACH ROW EXECUTE FUNCTION "public"."trg_audit_log"('transno', 'prodcode');



CREATE OR REPLACE TRIGGER "salesdetail_bd_block" BEFORE DELETE ON "public"."salesdetail" FOR EACH ROW EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "salesdetail_biu_stamp" BEFORE INSERT OR UPDATE ON "public"."salesdetail" FOR EACH ROW EXECUTE FUNCTION "public"."trg_set_stamp"();



CREATE OR REPLACE TRIGGER "salesdetail_bt_block" BEFORE TRUNCATE ON "public"."salesdetail" FOR EACH STATEMENT EXECUTE FUNCTION "public"."trg_block_hard_delete"();



CREATE OR REPLACE TRIGGER "salesdetail_bu_check" BEFORE UPDATE ON "public"."salesdetail" FOR EACH ROW EXECUTE FUNCTION "public"."trg_check_children"();



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."customer" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('customers');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."department" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('hr.dept');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."employee" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('hr.emp');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."job" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('hr.job');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."jobhistory" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('hr.jh');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."payment" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('sales.payment');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."pricehist" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('products.price');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."product" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('products');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."sales" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('sales');



CREATE OR REPLACE TRIGGER "spotibai_permission_guard" BEFORE INSERT OR UPDATE ON "public"."salesdetail" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_business_permissions"('sales.detail');



ALTER TABLE ONLY "public"."jobhistory"
    ADD CONSTRAINT "jobhistory_deptcode_fkey" FOREIGN KEY ("deptcode") REFERENCES "public"."department"("deptcode");



ALTER TABLE ONLY "public"."jobhistory"
    ADD CONSTRAINT "jobhistory_empno_fkey" FOREIGN KEY ("empno") REFERENCES "public"."employee"("empno");



ALTER TABLE ONLY "public"."jobhistory"
    ADD CONSTRAINT "jobhistory_jobcode_fkey" FOREIGN KEY ("jobcode") REFERENCES "public"."job"("jobcode");



ALTER TABLE ONLY "public"."payment"
    ADD CONSTRAINT "payment_transno_fkey" FOREIGN KEY ("transno") REFERENCES "public"."sales"("transno");



ALTER TABLE ONLY "public"."pricehist"
    ADD CONSTRAINT "pricehist_prodcode_fkey" FOREIGN KEY ("prodcode") REFERENCES "public"."product"("prodcode");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."sales"
    ADD CONSTRAINT "sales_custno_fkey" FOREIGN KEY ("custno") REFERENCES "public"."customer"("custno");



ALTER TABLE ONLY "public"."sales"
    ADD CONSTRAINT "sales_empno_fkey" FOREIGN KEY ("empno") REFERENCES "public"."employee"("empno");



ALTER TABLE ONLY "public"."salesdetail"
    ADD CONSTRAINT "salesdetail_prodcode_fkey" FOREIGN KEY ("prodcode") REFERENCES "public"."product"("prodcode");



ALTER TABLE ONLY "public"."salesdetail"
    ADD CONSTRAINT "salesdetail_transno_fkey" FOREIGN KEY ("transno") REFERENCES "public"."sales"("transno");



ALTER TABLE "public"."audit_log" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "audit_log_read_admin" ON "public"."audit_log" AS RESTRICTIVE FOR SELECT TO "authenticated" USING (((("action_by")::"text" = ("auth"."uid"())::"text") OR "public"."is_system_admin"()));



ALTER TABLE "public"."customer" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."department" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."employee" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."job" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."jobhistory" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."payment" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."pricehist" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "profiles_read_authorized" ON "public"."profiles" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ((("id" = "auth"."uid"()) OR "public"."is_superadmin"() OR ("public"."is_system_admin"() AND ("role" = 'user'::"text"))));



CREATE POLICY "profiles_read_authorized_allow" ON "public"."profiles" FOR SELECT TO "authenticated" USING ((("id" = "auth"."uid"()) OR "public"."is_superadmin"() OR ("public"."is_system_admin"() AND ("role" = 'user'::"text"))));



CREATE POLICY "profiles_update_self" ON "public"."profiles" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING ((("id" = "auth"."uid"()) AND ("account_status" = 'active'::"text"))) WITH CHECK ((("id" = "auth"."uid"()) AND ("account_status" = 'active'::"text")));



ALTER TABLE "public"."sales" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."salesdetail" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "spotibai_insert" ON "public"."customer" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('customers.add'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."department" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('hr.deptAdd'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."employee" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('hr.empAdd'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."job" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('hr.jobAdd'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."jobhistory" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('hr.jhAdd'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."payment" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('sales.add'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."pricehist" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('products.priceAdd'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."product" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('products.add'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."sales" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('sales.add'::"text"));



CREATE POLICY "spotibai_insert" ON "public"."salesdetail" AS RESTRICTIVE FOR INSERT TO "authenticated" WITH CHECK ("public"."has_permission"('sales.detailAdd'::"text"));



CREATE POLICY "spotibai_profiles_update_access" ON "public"."profiles" FOR UPDATE TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "spotibai_select" ON "public"."customer" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('customers.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."department" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."employee" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."job" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."jobhistory" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.jhView'::"text"));



CREATE POLICY "spotibai_select" ON "public"."payment" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('sales.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."pricehist" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('products.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."product" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('products.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."sales" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('sales.view'::"text"));



CREATE POLICY "spotibai_select" ON "public"."salesdetail" AS RESTRICTIVE FOR SELECT TO "authenticated" USING ("public"."has_permission"('sales.detailView'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."customer" FOR SELECT TO "authenticated" USING ("public"."has_permission"('customers.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."department" FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."employee" FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."job" FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."jobhistory" FOR SELECT TO "authenticated" USING ("public"."has_permission"('hr.jhView'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."payment" FOR SELECT TO "authenticated" USING ("public"."has_permission"('sales.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."pricehist" FOR SELECT TO "authenticated" USING ("public"."has_permission"('products.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."product" FOR SELECT TO "authenticated" USING ("public"."has_permission"('products.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."sales" FOR SELECT TO "authenticated" USING ("public"."has_permission"('sales.view'::"text"));



CREATE POLICY "spotibai_select_allow" ON "public"."salesdetail" FOR SELECT TO "authenticated" USING ("public"."has_permission"('sales.detailView'::"text"));



CREATE POLICY "spotibai_update" ON "public"."customer" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('customers.edit'::"text") OR "public"."has_permission"('customers.delete'::"text"))) WITH CHECK (("public"."has_permission"('customers.edit'::"text") OR "public"."has_permission"('customers.delete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."department" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('hr.deptEdit'::"text") OR "public"."has_permission"('hr.deptDelete'::"text"))) WITH CHECK (("public"."has_permission"('hr.deptEdit'::"text") OR "public"."has_permission"('hr.deptDelete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."employee" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('hr.empEdit'::"text") OR "public"."has_permission"('hr.empDelete'::"text"))) WITH CHECK (("public"."has_permission"('hr.empEdit'::"text") OR "public"."has_permission"('hr.empDelete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."job" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('hr.jobEdit'::"text") OR "public"."has_permission"('hr.jobDelete'::"text"))) WITH CHECK (("public"."has_permission"('hr.jobEdit'::"text") OR "public"."has_permission"('hr.jobDelete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."jobhistory" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('hr.jhEdit'::"text") OR "public"."has_permission"('hr.jhDelete'::"text"))) WITH CHECK (("public"."has_permission"('hr.jhEdit'::"text") OR "public"."has_permission"('hr.jhDelete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."payment" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('sales.edit'::"text") OR "public"."has_permission"('sales.delete'::"text"))) WITH CHECK (("public"."has_permission"('sales.edit'::"text") OR "public"."has_permission"('sales.delete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."pricehist" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('products.priceEdit'::"text") OR "public"."has_permission"('products.priceDelete'::"text"))) WITH CHECK (("public"."has_permission"('products.priceEdit'::"text") OR "public"."has_permission"('products.priceDelete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."product" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('products.edit'::"text") OR "public"."has_permission"('products.delete'::"text"))) WITH CHECK (("public"."has_permission"('products.edit'::"text") OR "public"."has_permission"('products.delete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."sales" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('sales.edit'::"text") OR "public"."has_permission"('sales.delete'::"text"))) WITH CHECK (("public"."has_permission"('sales.edit'::"text") OR "public"."has_permission"('sales.delete'::"text")));



CREATE POLICY "spotibai_update" ON "public"."salesdetail" AS RESTRICTIVE FOR UPDATE TO "authenticated" USING (("public"."has_permission"('sales.detailEdit'::"text") OR "public"."has_permission"('sales.detailDelete'::"text"))) WITH CHECK (("public"."has_permission"('sales.detailEdit'::"text") OR "public"."has_permission"('sales.detailDelete'::"text")));



GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT ALL ON FUNCTION "public"."audit_stamp"("p_action" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."audit_stamp"("p_action" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."audit_stamp"("p_action" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."audit_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."audit_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."audit_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."enforce_business_permissions"() TO "anon";
GRANT ALL ON FUNCTION "public"."enforce_business_permissions"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."enforce_business_permissions"() TO "service_role";



GRANT ALL ON FUNCTION "public"."handle_auth_user_profile"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_auth_user_profile"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_auth_user_profile"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."has_permission"("permission_name" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."has_permission"("permission_name" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."has_permission"("permission_name" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."is_superadmin"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."is_superadmin"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_superadmin"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."is_system_admin"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."is_system_admin"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_system_admin"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."manage_profile"("target_user_id" "uuid", "new_role" "text", "new_status" "text", "new_permissions" "jsonb", "new_first_name" "text", "new_last_name" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."manage_profile"("target_user_id" "uuid", "new_role" "text", "new_status" "text", "new_permissions" "jsonb", "new_first_name" "text", "new_last_name" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."manage_profile"("target_user_id" "uuid", "new_role" "text", "new_status" "text", "new_permissions" "jsonb", "new_first_name" "text", "new_last_name" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."review_applicant"("target_user_id" "uuid", "new_status" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."review_applicant"("target_user_id" "uuid", "new_status" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."review_applicant"("target_user_id" "uuid", "new_status" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."touch_profile_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."touch_profile_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."touch_profile_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_audit_log"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_audit_log"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_audit_log"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_block_hard_delete"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_block_hard_delete"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_block_hard_delete"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_check_children"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_check_children"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_check_children"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_protect_audit_log"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_protect_audit_log"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_protect_audit_log"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_set_stamp"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_set_stamp"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_set_stamp"() TO "service_role";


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

DROP TRIGGER IF EXISTS product_bd_block ON public.product;
CREATE TRIGGER product_bd_block
BEFORE DELETE ON public.product
FOR EACH ROW EXECUTE FUNCTION public.trg_block_product_hard_delete();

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
  SELECT * INTO product_record FROM public.product WHERE prodcode = p_prodcode FOR UPDATE;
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
  INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
  VALUES ('product', 'DELETE', product_record.prodcode, to_jsonb(product_record), NULL, public.audit_user());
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
  SELECT * INTO sale_record FROM public.sales WHERE transno = p_transno FOR UPDATE;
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
  INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
  SELECT 'salesdetail', 'DELETE', concat_ws('|', detail.transno, detail.prodcode),
         to_jsonb(detail), NULL, public.audit_user()
  FROM public.salesdetail AS detail WHERE detail.transno = p_transno;
  INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
  VALUES ('sales', 'DELETE', sale_record.transno, to_jsonb(sale_record), NULL, public.audit_user());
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

CREATE OR REPLACE FUNCTION public.trg_block_sale_hard_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_TABLE_NAME = 'sales' THEN
    IF current_setting('spotibai.sale_purge_transno', true)
        IS NOT DISTINCT FROM OLD.transno THEN
      RETURN OLD;
    END IF;
  ELSIF TG_TABLE_NAME = 'salesdetail' THEN
    IF current_setting('spotibai.sale_purge_transno', true)
        IS NOT DISTINCT FROM OLD.transno
        OR current_setting('spotibai.product_purge_prodcode', true)
        IS NOT DISTINCT FROM OLD.prodcode THEN
      RETURN OLD;
    END IF;
  END IF;
  RAISE EXCEPTION 'Hard delete is allowed only through a protected inactive product or sale purge.';
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_block_product_history_hard_delete()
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

DROP TRIGGER IF EXISTS pricehist_bd_block ON public.pricehist;
CREATE TRIGGER pricehist_bd_block
BEFORE DELETE ON public.pricehist
FOR EACH ROW EXECUTE FUNCTION public.trg_block_product_history_hard_delete();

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
  SELECT * INTO product_record FROM public.product WHERE prodcode = p_prodcode FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'The product no longer exists.' USING ERRCODE = 'P0002';
  END IF;
  IF NOT product_record.is_deleted THEN
    RAISE EXCEPTION 'Only inactive products can be permanently deleted.' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
  SELECT 'salesdetail', 'DELETE', concat_ws('|', detail.transno, detail.prodcode),
         to_jsonb(detail), NULL, public.audit_user()
  FROM public.salesdetail AS detail WHERE detail.prodcode = p_prodcode;
  INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
  SELECT 'pricehist', 'DELETE', concat_ws('|', price_record.effdate::text, price_record.prodcode),
         to_jsonb(price_record), NULL, public.audit_user()
  FROM public.pricehist AS price_record WHERE price_record.prodcode = p_prodcode;
  INSERT INTO public.audit_log (table_name, action, record_key, old_values, new_values, action_by)
  VALUES ('product', 'DELETE', product_record.prodcode, to_jsonb(product_record), NULL, public.audit_user());
  PERFORM set_config('spotibai.product_purge_prodcode', product_record.prodcode, true);
  DELETE FROM public.salesdetail WHERE prodcode = product_record.prodcode;
  DELETE FROM public.pricehist WHERE prodcode = product_record.prodcode;
  DELETE FROM public.product WHERE prodcode = product_record.prodcode;
END;
$$;

REVOKE ALL ON FUNCTION public.trg_block_sale_hard_delete() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_block_product_history_hard_delete() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.permanently_delete_inactive_product(varchar) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.permanently_delete_inactive_product(varchar) TO authenticated;



REVOKE ALL ON FUNCTION "public"."valid_spotibai_permissions"("permission_set" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."valid_spotibai_permissions"("permission_set" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."valid_spotibai_permissions"("permission_set" "jsonb") TO "service_role";



GRANT ALL ON TABLE "public"."audit_log" TO "service_role";
GRANT SELECT ON TABLE "public"."audit_log" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."audit_log_audit_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."audit_log_audit_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."audit_log_audit_id_seq" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."customer" TO "authenticated";
GRANT ALL ON TABLE "public"."customer" TO "service_role";



GRANT ALL ON TABLE "public"."customer_active" TO "authenticated";
GRANT ALL ON TABLE "public"."customer_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."department" TO "authenticated";
GRANT ALL ON TABLE "public"."department" TO "service_role";



GRANT ALL ON TABLE "public"."department_active" TO "authenticated";
GRANT ALL ON TABLE "public"."department_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."employee" TO "authenticated";
GRANT ALL ON TABLE "public"."employee" TO "service_role";



GRANT ALL ON TABLE "public"."employee_active" TO "authenticated";
GRANT ALL ON TABLE "public"."employee_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."job" TO "authenticated";
GRANT ALL ON TABLE "public"."job" TO "service_role";



GRANT ALL ON TABLE "public"."job_active" TO "authenticated";
GRANT ALL ON TABLE "public"."job_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."jobhistory" TO "authenticated";
GRANT ALL ON TABLE "public"."jobhistory" TO "service_role";



GRANT ALL ON TABLE "public"."jobhistory_active" TO "authenticated";
GRANT ALL ON TABLE "public"."jobhistory_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."payment" TO "authenticated";
GRANT ALL ON TABLE "public"."payment" TO "service_role";



GRANT ALL ON TABLE "public"."payment_active" TO "authenticated";
GRANT ALL ON TABLE "public"."payment_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."pricehist" TO "authenticated";
GRANT ALL ON TABLE "public"."pricehist" TO "service_role";



GRANT ALL ON TABLE "public"."pricehist_active" TO "authenticated";
GRANT ALL ON TABLE "public"."pricehist_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."product" TO "authenticated";
GRANT ALL ON TABLE "public"."product" TO "service_role";



GRANT ALL ON TABLE "public"."product_active" TO "authenticated";
GRANT ALL ON TABLE "public"."product_active" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "service_role";
GRANT SELECT ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("first_name") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("last_name") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("phone") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("avatar_path") ON TABLE "public"."profiles" TO "authenticated";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."sales" TO "authenticated";
GRANT ALL ON TABLE "public"."sales" TO "service_role";



GRANT ALL ON TABLE "public"."sales_active" TO "authenticated";
GRANT ALL ON TABLE "public"."sales_active" TO "service_role";



GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN,UPDATE ON TABLE "public"."salesdetail" TO "authenticated";
GRANT ALL ON TABLE "public"."salesdetail" TO "service_role";



GRANT ALL ON TABLE "public"."salesdetail_active" TO "authenticated";
GRANT ALL ON TABLE "public"."salesdetail_active" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







