-- CoachSpace — migration 8: names in notifications
-- A notification's text is written later, in the reader's language (the app's list and the push function).
-- Some texts need a name the reader may not be allowed to look up afterwards: a coach cannot read the
-- profile of someone who is not in the team yet, and a decided request leaves the coach's request list.
-- This trigger copies those names into the row's data when it is created.

create function public.on_notification_inserted() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_request public.join_requests;
begin
  if new.type = 'join_request' and new.data ? 'request_id' then
    select * into v_request from public.join_requests where id = (new.data ->> 'request_id')::uuid;
    if v_request.id is not null then
      new.data := new.data || jsonb_build_object(
        'requester_name', (select display_name from public.profiles where user_id = v_request.user_id),
        'kind', v_request.kind,
        'player_name', v_request.player_name
      );
    end if;
  elsif new.type = 'announcement' and new.data ? 'announcement_id' then
    new.data := new.data || jsonb_build_object(
      'author_name', (
        select p.display_name from public.announcements a join public.profiles p on p.user_id = a.author_id
        where a.id = (new.data ->> 'announcement_id')::uuid
      )
    );
  end if;
  return new;
end;
$$;

create trigger notifications_before_insert before insert on public.notifications
  for each row execute function public.on_notification_inserted();

revoke execute on function public.on_notification_inserted() from public, anon, authenticated;
