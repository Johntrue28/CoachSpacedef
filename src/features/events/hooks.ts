import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository } from '@/data';
import { summarize } from '@/domain/availability';
import { queryKeys } from '@/features/queryKeys';
import { useCurrentTeam } from '@/features/team/CurrentTeam';

import { loadSchedule } from './loadSchedule';

/** The signed-in person, the roster and the upcoming events with their answer totals. */
export function useSchedule() {
  const { team } = useCurrentTeam();
  return useQuery({ queryKey: queryKeys.schedule(team.id), queryFn: () => loadSchedule(team.id) });
}

/** One event with everything its screen shows. */
export function useEventDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.event(id),
    queryFn: async () => {
      const event = await repository.events.get(id);
      if (!event) return { event: null, members: [], answers: [], lastReminder: null, summary: summarize([], []) };
      const [members, answers, lastReminder] = await Promise.all([
        repository.teams.listMembers(event.teamId),
        repository.events.listAnswers(id),
        repository.events.getLastReminder(id),
      ]);
      return { event, members, answers, lastReminder, summary: summarize(members, answers) };
    },
  });
}

/** When the last reminder for an event was sent, or null. */
export function useLastReminder(eventId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.reminder(eventId ?? ''),
    queryFn: () => repository.events.getLastReminder(eventId as string),
    enabled: eventId !== undefined,
  });
}

export function useRemindUnanswered() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) => repository.events.remindUnanswered(eventId),
    onSuccess: (_result, eventId) =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.reminder(eventId) }),
        client.invalidateQueries({ queryKey: queryKeys.event(eventId) }),
      ]),
  });
}
