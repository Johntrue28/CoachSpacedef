-- CoachSpace — migration 7: a coach can clear an answer
-- F-06: a coach records an answer for a player as "in", "out" or "no answer"; "no answer" deletes the row.
-- Players and guardians change between in and out; they do not clear.

create policy availability_delete on public.availability for delete to authenticated
  using (public.can_answer(event_id, member_id) and public.is_team_coach(public.event_team(event_id)));
