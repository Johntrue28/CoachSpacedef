import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { repository, type Answer, type AnswerStatus, type EventInput, type SeriesInput } from '@/data';
import { summarize } from '@/domain/availability';
import { queryKeys } from '@/features/queryKeys';
import { useCurrentTeam } from '@/features/team/CurrentTeam';

import { loadSchedule, type Schedule } from './loadSchedule';

/** The signed-in person, the roster and the upcoming events with their answer totals. */
export function useSchedule() {
  const { team } = useCurrentTeam();
  return useQuery({ queryKey: queryKeys.schedule(team.id), queryFn: () => loadSchedule(team.id) });
}

async function loadEventDetail(id: string) {
  const event = await repository.events.get(id);
  if (!event) return { event: null, me: null, members: [], answers: [] as Answer[], lastReminder: null, summary: summarize([], []) };
  const [me, members, answers, lastReminder] = await Promise.all([
    repository.teams.getMe(event.teamId),
    repository.teams.listMembers(event.teamId),
    repository.events.listAnswers(id),
    repository.events.getLastReminder(id),
  ]);
  return { event, me, members, answers, lastReminder, summary: summarize(members, answers) };
}
export type EventDetail = Awaited<ReturnType<typeof loadEventDetail>>;

/** One event with everything its screen shows. Answers update live while the screen is open. */
export function useEventDetail(id: string) {
  const client = useQueryClient();
  useEffect(
    () => repository.events.subscribeAnswers(id, () => client.invalidateQueries({ queryKey: queryKeys.event(id) })),
    [id, client],
  );
  return useQuery({ queryKey: queryKeys.event(id), queryFn: () => loadEventDetail(id) });
}

/** The team's events starting in [from, to) (ISO), for the calendar. */
export function useEventsBetween(from: string, to: string) {
  const { team } = useCurrentTeam();
  return useQuery({
    queryKey: queryKeys.calendar(team.id, from, to),
    queryFn: () => repository.events.listBetween(team.id, from, to),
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

/** Everything that lists or shows the team's events. */
function useRefreshEvents() {
  const client = useQueryClient();
  const { team } = useCurrentTeam();
  // "This and following" changes other events too, so every open event refreshes.
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: queryKeys.schedule(team.id) }),
      client.invalidateQueries({ queryKey: queryKeys.calendarAll(team.id) }),
      client.invalidateQueries({ queryKey: queryKeys.eventAll }),
    ]);
}

export function useCreateEvent() {
  const { team } = useCurrentTeam();
  const refresh = useRefreshEvents();
  return useMutation({ mutationFn: (input: EventInput) => repository.events.create(team.id, input), onSuccess: () => refresh() });
}

export function useCreateSeries() {
  const { team } = useCurrentTeam();
  const refresh = useRefreshEvents();
  return useMutation({ mutationFn: (input: SeriesInput) => repository.events.createSeries(team.id, input), onSuccess: () => refresh() });
}

export function useUpdateEvent() {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: ({ eventId, changes }: { eventId: string; changes: Partial<EventInput> }) => repository.events.update(eventId, changes),
    onSuccess: () => refresh(),
  });
}

export function useUpdateFollowing() {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: ({ eventId, startTime, durationMinutes, place }: { eventId: string; startTime: string; durationMinutes: number; place: string }) =>
      repository.events.updateFollowing(eventId, startTime, durationMinutes, place),
    onSuccess: () => refresh(),
  });
}

export function useSetCancelled() {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: ({ eventId, cancelled }: { eventId: string; cancelled: boolean }) => repository.events.setCancelled(eventId, cancelled),
    onSuccess: () => refresh(),
  });
}

export function useCancelFollowing() {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: (eventId: string) => repository.events.cancelFollowing(eventId),
    onSuccess: () => refresh(),
  });
}

export function useRemoveEvent() {
  const client = useQueryClient();
  const { team } = useCurrentTeam();
  // Not refresh(): the deleted event's own screens are being closed, and refetching them would show "not found".
  return useMutation({
    mutationFn: (eventId: string) => repository.events.remove(eventId),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.schedule(team.id) }),
        client.invalidateQueries({ queryKey: queryKeys.calendarAll(team.id) }),
      ]),
  });
}

function withAnswer(answers: Answer[], eventId: string, memberId: string, status: AnswerStatus | null): Answer[] {
  const others = answers.filter((answer) => answer.memberId !== memberId);
  return status === null ? others : [...others, { eventId, memberId, status }];
}

/**
 * Answers "are you coming?" for a player. The answer shows at once (optimistic) on the event and on Home,
 * and is rolled back if the database refuses it (F-06).
 */
export function useSetAnswer() {
  const client = useQueryClient();
  const { team } = useCurrentTeam();
  return useMutation({
    mutationFn: ({ eventId, memberId, status }: { eventId: string; memberId: string; status: AnswerStatus | null }) =>
      repository.events.setAnswer(eventId, memberId, status),
    onMutate: async ({ eventId, memberId, status }) => {
      const eventKey = queryKeys.event(eventId);
      const scheduleKey = queryKeys.schedule(team.id);
      await Promise.all([client.cancelQueries({ queryKey: eventKey }), client.cancelQueries({ queryKey: scheduleKey })]);
      const previousEvent = client.getQueryData<EventDetail>(eventKey);
      const previousSchedule = client.getQueryData<Schedule>(scheduleKey);
      if (previousEvent?.event) {
        const answers = withAnswer(previousEvent.answers, eventId, memberId, status);
        client.setQueryData<EventDetail>(eventKey, { ...previousEvent, answers, summary: summarize(previousEvent.members, answers) });
      }
      if (previousSchedule) {
        client.setQueryData<Schedule>(scheduleKey, {
          ...previousSchedule,
          upcoming: previousSchedule.upcoming.map((item) => {
            if (item.event.id !== eventId) return item;
            const answers = withAnswer(item.answers, eventId, memberId, status);
            return { ...item, answers, summary: summarize(previousSchedule.members, answers) };
          }),
        });
      }
      return { previousEvent, previousSchedule };
    },
    onError: (_error, { eventId }, context) => {
      if (context?.previousEvent) client.setQueryData(queryKeys.event(eventId), context.previousEvent);
      if (context?.previousSchedule) client.setQueryData(queryKeys.schedule(team.id), context.previousSchedule);
    },
    onSettled: (_result, _error, { eventId }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.event(eventId) }),
        client.invalidateQueries({ queryKey: queryKeys.schedule(team.id) }),
      ]),
  });
}
