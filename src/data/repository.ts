import type { Answer, Member, Message, Profile, Session, Sport, Team, TeamEvent } from './types';

/**
 * Everything the screens can ask for or change, split by product area (docs/ARCHITECTURE.md §5).
 * Screens never use this directly: they use the hooks in src/features/, which wrap it in TanStack Query.
 * Every method exists in every implementation (example data and, from phase 1, Supabase).
 * Every method is asynchronous because the real backend is.
 */
export interface AuthRepository {
  getSession(): Promise<Session | null>;
  /** Calls the listener whenever the person signs in or out. Returns a function that stops listening. */
  onSessionChange(listener: (session: Session | null) => void): () => void;
  /** Sends a six-digit sign-in code by email. Throws AuthError. */
  sendCode(email: string): Promise<void>;
  /** Signs in with the code. Throws AuthError. */
  verifyCode(email: string, code: string): Promise<void>;
  signOut(): Promise<void>;
  /** The signed-in person's profile, or null before they gave their name. */
  getProfile(): Promise<Profile | null>;
  saveProfile(name: string, language: string): Promise<void>;
  saveLanguage(language: string): Promise<void>;
}

export interface TeamsRepository {
  /** Every team the signed-in person belongs to, oldest first. */
  listMine(): Promise<Team[]>;
  /** Creates a team with the signed-in person as its coach. Returns its id. */
  create(name: string, sport: Sport): Promise<string>;
  /** The team being shown (for now the first of listMine; a switcher comes in phase 2). */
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
  auth: AuthRepository;
  teams: TeamsRepository;
  events: EventsRepository;
  messages: MessagesRepository;
}
