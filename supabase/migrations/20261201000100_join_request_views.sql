-- CoachSpace — migration 6: reading join requests with names
-- A requester is not in the team yet, so a coach cannot read their profile, and the requester cannot read
-- the team. These two functions return exactly what each side needs to see, nothing more.

-- The caller's own pending requests, with the team's name (for the "waiting" screen).
create function public.my_join_requests()
returns table (id uuid, team_id uuid, team_name text, kind public.join_kind, player_name text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, r.team_id, t.name, r.kind, r.player_name, r.created_at
  from public.join_requests r join public.teams t on t.id = r.team_id
  where r.user_id = (select auth.uid()) and r.status = 'pending'
  order by r.created_at;
$$;

-- A team's pending requests with the requester's name; for its coaches only (empty for anyone else).
create function public.team_join_requests(p_team uuid)
returns table (id uuid, kind public.join_kind, player_name text, requester_name text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, r.kind, r.player_name, coalesce(p.display_name, ''), r.created_at
  from public.join_requests r left join public.profiles p on p.user_id = r.user_id
  where r.team_id = p_team and r.status = 'pending' and public.is_team_coach(p_team)
  order by r.created_at;
$$;

revoke execute on function public.my_join_requests(), public.team_join_requests(uuid) from public, anon;
grant execute on function public.my_join_requests(), public.team_join_requests(uuid) to authenticated, service_role;
