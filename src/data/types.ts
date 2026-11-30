/** Data shapes shared by the app. They describe what a screen needs, not how it is stored. */

export type Role = 'coach' | 'assistantCoach' | 'player';
/** What a person is in one team: a member role, or a guardian acting for one or more players. */
export type TeamRole = Role | 'guardian';
export type ChatMode = 'open' | 'coachesOnly';
export type JoinKind = 'player' | 'guardian';
export type EventType = 'training' | 'match' | 'tournament';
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
  type: EventType;
  /** Opponent or tournament name. Trainings have none. */
  title?: string;
  /** ISO 8601 date-times. */
  startsAt: string;
  endsAt: string;
  place: string;
  venue?: 'home' | 'away';
  note?: string;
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
