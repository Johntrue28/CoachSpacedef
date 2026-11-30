import { repository, type Answer, type Me, type Member, type TeamEvent } from '@/data';
import { summarize, type AvailabilitySummary } from '@/domain/availability';

export interface ScheduledEvent {
  event: TeamEvent;
  answers: Answer[];
  summary: AvailabilitySummary;
}

export interface Schedule {
  me: Me;
  members: Member[];
  upcoming: ScheduledEvent[];
}

/** The signed-in person, the roster and the upcoming events of a team with their answer totals. */
export async function loadSchedule(teamId: string): Promise<Schedule> {
  const [me, members, events] = await Promise.all([
    repository.teams.getMe(teamId),
    repository.teams.listMembers(teamId),
    repository.events.listUpcoming(teamId),
  ]);
  const answers: Answer[][] = await Promise.all(events.map((event) => repository.events.listAnswers(event.id)));
  return {
    me,
    members,
    upcoming: events.map((event, index) => ({ event, answers: answers[index], summary: summarize(members, answers[index]) })),
  };
}
