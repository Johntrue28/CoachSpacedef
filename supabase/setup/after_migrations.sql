-- CoachSpace — run once per Supabase project, after the migrations, from the SQL editor.
-- These use Supabase-only features, so they are not part of the migrations and are not covered by
-- the local tests. See docs/SETUP_SUPABASE.md.

-- 1. Live updates: chat messages and answers.
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.availability;

-- 2. Automatic reminders: check every 15 minutes.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('coachspace-reminders', '*/15 * * * *', $$select public.queue_due_reminders()$$);

-- 3. Push notifications: every new notification row calls the send-push Edge Function.
--    Before running this part, store two values in the project's Vault (never in this repository):
--      select vault.create_secret('<a long random value>', 'push_webhook_secret');
--      select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
--    and give the function the same secret: Edge Functions → Secrets → PUSH_WEBHOOK_SECRET.
--    Deploy the function with: supabase functions deploy send-push --no-verify-jwt
create extension if not exists pg_net with schema extensions;

create or replace function public.push_new_notification() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_url text := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url');
  v_secret text := (select decrypted_secret from vault.decrypted_secrets where name = 'push_webhook_secret');
begin
  -- Only people with a device registered can get a push; the others just see the row in the app.
  if v_url is not null and v_secret is not null
     and exists (select 1 from public.push_tokens where user_id = new.user_id) then
    begin
      perform net.http_post(
        url := v_url || '/functions/v1/send-push',
        body := jsonb_build_object('id', new.id),
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', v_secret)
      );
    exception when others then
      -- A push that cannot be queued must never stop what caused it; the row stays unpushed.
      raise warning 'send-push not queued for notification %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;
revoke execute on function public.push_new_notification() from public, anon, authenticated;

drop trigger if exists notifications_push on public.notifications;
create trigger notifications_push after insert on public.notifications
  for each row execute function public.push_new_notification();
