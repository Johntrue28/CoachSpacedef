/** Data shapes shared by the app. They describe what a screen needs, not how it is stored. */

export type Role = 'coach' | 'assistantCoach' | 'player';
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
}

export interface Member {
  id: string;
  /** The account behind this place in the team; empty for a child without an account. */
  userId?: string;
  name: string;
  role: Role;
  number?: number;
  position?: string;
  /** Set when a guardian answers for this player. */
  guardianName?: string;
}

export interface TeamEvent {
  id: string;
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
