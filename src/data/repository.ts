import type {
  AppNotification,
  PushPlatform,
  Answer,
  AnswerStatus,
  EventInput,
  InvitePreview,
  JoinKind,
  JoinRequest,
  Me,
  Member,
  Message,
  PlayerInput,
  Profile,
  Role,
  SeriesInput,
  Session,
  Sport,
  Team,
  TeamEvent,
  TeamSettings,
} from './types';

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
  /** Every team the signed-in person belongs to (as member or guardian), oldest first. */
  listMine(): Promise<Team[]>;
  /** Creates a team with the signed-in person as its coach. Returns its id. */
  create(name: string, sport: Sport): Promise<string>;
  /** Coaches only. */
  update(teamId: string, settings: Partial<TeamSettings>): Promise<void>;
  getMe(teamId: string): Promise<Me>;
  /** Active members, coaches first. */
  listMembers(teamId: string): Promise<Member[]>;
  /** Coaches only: a roster entry without an account. Returns its id. */
  addPlayer(teamId: string, player: PlayerInput): Promise<string>;
  /** Coaches only; changing a role is for the head coach. */
  updateMember(memberId: string, changes: Partial<PlayerInput> & { role?: Role }): Promise<void>;
  /** Coaches only: the person loses access at once; past registers keep them. */
  removeMember(memberId: string): Promise<void>;
  /** Coaches only: the guardian no longer answers for this player. */
  removeGuardian(memberId: string, userId: string): Promise<void>;
}

export interface InvitesRepository {
  /** Coaches only: the team's current invitation token (made if there is none). */
  getLink(teamId: string): Promise<string>;
  /** Coaches only: stops the current link and returns a new token. */
  resetLink(teamId: string): Promise<string>;
  /** Head coach only: a one-use token, valid 7 days, that makes its user an assistant coach. */
  createCoachInvite(teamId: string): Promise<string>;
  /** Works without an account. Null when the link is not valid. */
  preview(token: string): Promise<InvitePreview | null>;
  /** "requested": a coach must approve. "joined": a coach invitation, in at once. */
  request(token: string, kind: JoinKind | null, playerName: string | null): Promise<'requested' | 'joined'>;
  /** The signed-in person's own pending requests. */
  listMine(): Promise<JoinRequest[]>;
  cancel(requestId: string): Promise<void>;
  /** Coaches only: pending requests of a team. */
  listForTeam(teamId: string): Promise<JoinRequest[]>;
  /** Coaches only. On approval, existingMemberId links the request to a player already on the roster. */
  decide(requestId: string, approve: boolean, existingMemberId: string | null): Promise<void>;
}

export interface EventsRepository {
  /** Events of a team that have not ended yet (cancelled ones included), soonest first. */
  listUpcoming(teamId: string): Promise<TeamEvent[]>;
  /** Events of a team starting in [from, to), soonest first, cancelled ones included. ISO date-times. */
  listBetween(teamId: string, from: string, to: string): Promise<TeamEvent[]>;
  get(id: string): Promise<TeamEvent | null>;
  /** Coaches only. Returns the new event's id. */
  create(teamId: string, input: EventInput): Promise<string>;
  /** Coaches only: a weekly series and its events. Returns the series id. */
  createSeries(teamId: string, input: SeriesInput): Promise<string>;
  /** Coaches only: changes this event; an event of a series is then left out of "this and following". */
  update(eventId: string, changes: Partial<EventInput>): Promise<void>;
  /** Coaches only: time, length and place of this and the later events of its series. Returns how many. */
  updateFollowing(eventId: string, startTime: string, durationMinutes: number, place: string): Promise<number>;
  /** Coaches only: cancel (true) or restore (false). */
  setCancelled(eventId: string, cancelled: boolean): Promise<void>;
  /**
   * Coaches only: cancels this event and ends its series here. Later events nobody has answered are removed;
   * answered ones show as cancelled. Returns how many removed, plus this one.
   */
  cancelFollowing(eventId: string): Promise<number>;
  /** Coaches only: for a mistake; only an event nobody answered. */
  remove(eventId: string): Promise<void>;
  listAnswers(eventId: string): Promise<Answer[]>;
  /** The player, a guardian or a coach answers; null (coaches only) clears the answer. Until the event starts. */
  setAnswer(eventId: string, memberId: string, status: AnswerStatus | null): Promise<void>;
  /** Calls back when anyone's answer to this event changes. Returns a function that stops listening. */
  subscribeAnswers(eventId: string, onChange: () => void): () => void;
  /** ISO date-time of the last reminder for the event, or null. */
  getLastReminder(eventId: string): Promise<string | null>;
  remindUnanswered(eventId: string): Promise<void>;
}

export interface MessagesRepository {
  list(teamId: string): Promise<Message[]>;
  send(teamId: string, text: string): Promise<void>;
}

export interface NotificationsRepository {
  /** The signed-in person's latest notifications, newest first, from every team. */
  list(): Promise<AppNotification[]>;
  unreadCount(): Promise<number>;
  /** Marks every notification as read (the list was opened). */
  markAllRead(): Promise<void>;
  /** Children of the signed-in person in a team (as guardian), unless they are a player there themselves. */
  childrenIn(teamId: string): Promise<string[]>;
  /** This device's push address, kept until sign-out. */
  savePushToken(token: string, platform: PushPlatform): Promise<void>;
  removePushToken(token: string): Promise<void>;
}

export interface Repository {
  auth: AuthRepository;
  teams: TeamsRepository;
  invites: InvitesRepository;
  events: EventsRepository;
  messages: MessagesRepository;
  notifications: NotificationsRepository;
}
