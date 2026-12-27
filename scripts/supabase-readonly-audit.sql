-- v1.1.0 — Read-only audit; run in Supabase SQL editor as authorized administrator.
-- No message contents or credentials are selected; do not make results public.
begin transaction read only;
select schemaname, tablename, rowsecurity, forcerowsecurity
from pg_tables where schemaname in ('public','storage') order by 1,2;
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname in ('public','storage') order by 1,2,3;
select table_schema, table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema in ('public','storage') and grantee in ('anon','authenticated','PUBLIC')
order by 1,2,3,4;
select n.nspname, p.proname, p.prosecdef, p.proacl
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' order by 1,2;
select pubname, schemaname, tablename from pg_publication_tables order by 1,2,3;
select id, public, file_size_limit, allowed_mime_types from storage.buckets order by 1;
rollback;
