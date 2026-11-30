import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository } from '@/data';
import { summarize } from '@/domain/availability';
import { queryKeys } from '@/features/queryKeys';

import { loadSchedule } from './loadSchedule';

/** The team, the signed-in member and the upcoming events with their answer totals. */
export function useSchedule() {
  return useQuery({ queryKey: queryKeys.schedule, queryFn: loadSchedule });
}

/** One event with everything its screen shows. */
export function useEventDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.event(id),
    queryFn: async () => {
      const [team, event, members, answers, lastReminder] = await Promise.all([
        repository.teams.getTeam(),
        repository.events.get(id),
        repository.teams.listMembers(),
        repository.events.listAnswers(id),
        repository.events.getLastReminder(id),
      ]);
      return { team, event, members, answers, lastReminder, summary: summarize(members, answers) };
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
