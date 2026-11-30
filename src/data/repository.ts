import type { Answer, Member, Message, Team, TeamEvent } from './types';

/**
 * Everything the screens can ask for or change, split by product area (docs/ARCHITECTURE.md §5).
 * Screens never use this directly: they use the hooks in src/features/, which wrap it in TanStack Query.
 * Every method exists in every implementation (example data and, from phase 1, Supabase).
 * Every method is asynchronous because the real backend is.
 */
export interface TeamsRepository {
  getTeam(): Promise<Team>;
  /** The signed-in person's place in the current team. */
  getCurrentMember(): Promise<Member>;
  listMembers(): Promise<Member[]>;
}

export interface EventsRepository {
  /** Events that have not ended yet, soonest first. */
  listUpcoming(): Promise<TeamEvent[]>;
  get(id: string): Promise<TeamEvent | null>;
  listAnswers(eventId: string): Promise<Answer[]>;
  /** ISO date-time of the last reminder for the event, or null. */
  getLastReminder(eventId: string): Promise<string | null>;
  remindUnanswered(eventId: string): Promise<void>;
}

export interface MessagesRepository {
  list(): Promise<Message[]>;
  send(text: string): Promise<void>;
}

export interface Repository {
  teams: TeamsRepository;
  events: EventsRepository;
  messages: MessagesRepository;
}
