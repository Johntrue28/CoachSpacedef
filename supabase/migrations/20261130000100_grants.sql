-- CoachSpace — migration 5: table privileges
-- New Supabase projects no longer give signed-in users read or write privileges on tables created in the
-- public schema; they only get TRUNCATE, REFERENCES and TRIGGER. This migration sets the privileges the app
-- needs explicitly. Row-level security still decides which rows each person can touch.

-- Nobody but the server gets more than plain reads and writes.
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

-- A notification's read mark is the only column a person changes (as in migration 1).
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Tables added by later migrations get the same, so a missing grant cannot silently break the app.
-- Every new table must still enable row-level security (checked by supabase/tests/access_test.sql).
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges for role postgres in schema public grant all on tables to service_role;
