import type { NotificationType } from '../../supabase/functions/_shared/notifications';

export type { NotificationType };
/** Data shapes shared by the app. They describe what a screen needs, not how it is stored. */

export type Role = 'coach' | 'assistantCoach' | 'player';
/** What a person is in one team: a member role, or a guardian acting for one or more players. */
export type TeamRole = Role | 'guardian';
export type ChatMode = 'open' | 'coachesOnly';
export type JoinKind = 'player' | 'guardian';
export type EventType = 'training' | 'match' | 'tournament';
export type EventStatus = 'scheduled' | 'cancelled';
export type Venue = 'home' | 'away';
export type AnswerStatus = 'in' | 'out';

export type Sport = 'basketball' | 'football' | 'tennis' | 'other';

/** A signed-in account. */
export interface Session {
  userId: string;
  email: string;
}

export interface Profile {
  name: string;
}

export interface Team {
  id: string;
  name: string;
  sport: Sport;
  /** IANA time zone recurring events are built in. */
  timezone: string;
  /** Hours before an event when the automatic reminder goes out; null = off. */
  reminderHours: number | null;
  chatMode: ChatMode;
}

/** What a coach can change in Team settings. */
export type TeamSettings = Pick<Team, 'name' | 'sport' | 'reminderHours' | 'chatMode'>;

export interface Guardian {
  userId: string;
  name: string;
}

export interface Member {
  id: string;
  /** The account behind this place in the team; empty for a child without an account. */
  userId?: string;
  name: string;
  role: Role;
  number?: number;
  /** A position key from src/domain/sports.ts, or free text. */
  position?: string;
  /** The accounts that answer for this player. Visible to coaches only; empty for everyone else. */
  guardians: Guardian[];
}

/** The signed-in person as seen in one team. */
export interface Me {
  userId: string;
  name: string;
  role: TeamRole;
  /** Their own place in the team; none for a guardian who is not also a member. */
  memberId?: string;
  /** The players they answer for as a guardian. */
  childIds: string[];
}

export interface PlayerInput {
  name: string;
  number: number | null;
  position: string | null;
}

/** What a person sees from an invitation link before joining. */
export interface InvitePreview {
  teamName: string;
  sport: Sport;
  kind: 'member' | 'coach';
}

export interface JoinRequest {
  id: string;
  teamId: string;
  teamName: string;
  kind: JoinKind;
  /** The player's name: the requester's own, or their child's. */
  playerName: string;
  requesterName: string;
  createdAt: string;
}

export interface TeamEvent {
  id: string;
  teamId: string;
  /** Set for an event that belongs to a weekly series. */
  seriesId?: string;
  status: EventStatus;
  type: EventType;
  /** Opponent or tournament name. Trainings have none. */
  title?: string;
  /** ISO 8601 date-times. */
  startsAt: string;
  endsAt: string;
  place: string;
  venue?: Venue;
  note?: string;
}

/** What a coach fills in for one event. Times are ISO date-times. */
export interface EventInput {
  type: EventType;
  /** Opponent or tournament name; none for a training. */
  title: string | null;
  startsAt: string;
  endsAt: string;
  place: string;
  venue: Venue | null;
  note: string | null;
}

/** A weekly repeating event, built in the team's time zone by the database. */
export interface SeriesInput {
  type: EventType;
  title: string | null;
  /** ISO weekdays: 1 = Monday … 7 = Sunday. */
  weekdays: number[];
  /** "HH:MM", local to the team. */
  startTime: string;
  durationMinutes: number;
  place: string;
  /** "YYYY-MM-DD". */
  startsOn: string;
  endsOn: string;
}

export interface Answer {
  eventId: string;
  memberId: string;
  status: AnswerStatus;
}

export interface Message {
  id: string;
  /** Account id of the author. */
  authorId: string;
  text: string;
  sentAt: string;
  kind: 'message' | 'announcement';
}

/** Why signing in failed, in terms the interface can explain. */
export type AuthErrorKind = 'invalidEmail' | 'invalidCode' | 'tooManyRequests' | 'network' | 'unknown';

export class AuthError extends Error {
  constructor(public readonly kind: AuthErrorKind, message?: string) {
    super(message ?? kind);
    this.name = 'AuthError';
  }
}


/** One row of the notification list, with what is needed to write its text. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  teamId: string | null;
  teamName: string | null;
  eventId: string | null;
  event: { type: EventType; title: string | null; startsAt: string; place: string } | null;
  data: Record<string, unknown>;
  createdAt: string;
  readAt: string | null;
}

export type PushPlatform = 'ios' | 'android' | 'web';
