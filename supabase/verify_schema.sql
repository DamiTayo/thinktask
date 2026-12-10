-- Read-only checks to run in the Supabase SQL Editor after applying the migration.
-- Expected: rls_enabled = true for both tables.
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where relnamespace = 'public'::regnamespace and relname in ('lists', 'tasks');

-- Expected: 8 policies (4 per table).
select tablename, policyname, cmd from pg_policies
where schemaname = 'public' order by tablename, cmd;

-- Expected: anon has no rows; authenticated has only the grants listed in the migration.
select grantee, table_name, privilege_type, column_name
from information_schema.column_privileges
where table_schema = 'public' and table_name in ('lists', 'tasks')
  and grantee in ('anon', 'authenticated')
order by grantee, table_name, privilege_type, column_name;
