import type { Repository } from '../repository';
import {
  AuthError,
  type Answer,
  type AppNotification,
  type InvitePreview,
  type JoinKind,
  type JoinRequest,
  type Member,
  type Message,
  type Profile,
  type Role,
  type Session,
  type Team,
  type TeamEvent,
} from '../types';

/**
 * Example data kept in memory, used for previews and interface tests (A-013). Nothing is saved or sent
 * anywhere: a reload starts again. All people and teams are invented. Dates are built from "now" so the
 * example never looks out of date. The rules mirror the database's where a screen depends on them.
 */

function at(daysFromToday: number, hours: number, minutes = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

/** The next training is always a few hours away, so the home screen has something to show. */
function soon(hoursFromNow: number, durationMinutes: number): { startsAt: string; endsAt: string } {
  const start = new Date(Date.now() + hoursFromNow * 3_600_000);
  start.setMinutes(0, 0, 0);
  return {
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + durationMinutes * 60_000).toISOString(),
  };
}

const teams: Team[] = [
  { id: 'team-u16', name: 'U16 Boys', sport: 'basketball', timezone: 'Europe/Amsterdam', reminderHours: 24, chatMode: 'open' },
  { id: 'team-u14', name: 'U14 Girls', sport: 'basketball', timezone: 'Europe/Amsterdam', reminderHours: 24, chatMode: 'open' },
];

interface MemberRow extends Omit<Member, 'guardians'> {
  teamId: string;
  left: boolean;
}

// Ids made while the app runs never collide with the fixed example ids above ("r-1", "m-marta"…).
let nextId = 1;
const newId = (prefix: string) => `${prefix}-new-${nextId++}`;

const row = (teamId: string, id: string, name: string, role: Role, extra: Partial<MemberRow> = {}): MemberRow => ({
  id,
  teamId,
  name,
  role,
  left: false,
  userId: role === 'player' ? undefined : `u-${id.slice(2)}`,
  ...extra,
});
const player = (teamId: string, id: string, name: string, number: number, position: string, withAccount = true) =>
  row(teamId, id, name, 'player', { number, position, userId: withAccount ? `u-${id.slice(2)}` : undefined });

const members: MemberRow[] = [
  row('team-u16', 'm-marta', 'Marta Vega', 'coach'),
  row('team-u16', 'm-tom', 'Tom Kramer', 'assistantCoach'),
  player('team-u16', 'm-noah', 'Noah Visser', 4, 'guard'),
  player('team-u16', 'm-daan', 'Daan Bakker', 5, 'guard', false),
  player('team-u16', 'm-lars', 'Lars de Boer', 7, 'guard'),
  player('team-u16', 'm-milan', 'Milan Smit', 9, 'forward'),
  player('team-u16', 'm-finn', 'Finn Mulder', 10, 'forward'),
  player('team-u16', 'm-sem', 'Sem Jansen', 11, 'forward'),
  player('team-u16', 'm-pablo', 'Pablo Ruiz', 12, 'guard'),
  player('team-u16', 'm-jesse', 'Jesse Bos', 13, 'forward'),
  player('team-u16', 'm-hugo', 'Hugo Martín', 15, 'centre'),
  player('team-u16', 'm-thijs', 'Thijs Maximiliaan van den Heuvel', 21, 'centre'),
  player('team-u16', 'm-adam', 'Adam Haddou', 23, 'guard'),
  player('team-u16', 'm-ruben', 'Rubén Castillo', 30, 'forward'),
  player('team-u16', 'm-koen', 'Koen Dekker', 33, 'centre'),
  player('team-u16', 'm-iker', 'Iker Soto', 41, 'guard'),
  row('team-u14', 'm-marta14', 'Marta Vega', 'coach', { userId: 'u-marta' }),
  player('team-u14', 'm-sara', 'Sara Mulder', 6, 'guard', false),
  player('team-u14', 'm-lotte', 'Lotte Jansen', 8, 'forward', false),
  player('team-u14', 'm-ines', 'Inés Ortega', 12, 'centre', false),
];

const guardianLinks: { memberId: string; userId: string }[] = [
  { memberId: 'm-daan', userId: 'u-eva' },
  { memberId: 'm-sara', userId: 'u-joost' },
];

const events: TeamEvent[] = [
  { id: 'e-1', teamId: 'team-u16', status: 'scheduled', type: 'training', ...soon(3, 90), place: 'Sporthal Noord, court 2', note: 'Bring both kits. We start on time.' },
  { id: 'e-2', teamId: 'team-u16', status: 'scheduled', type: 'match', title: 'Harbour U16', startsAt: at(2, 10, 30), endsAt: at(2, 12, 0), place: 'Harbour Arena', venue: 'away' },
  { id: 'e-3', teamId: 'team-u16', status: 'scheduled', type: 'training', startsAt: at(4, 18), endsAt: at(4, 19, 30), place: 'Sporthal Noord, court 2' },
  { id: 'e-4', teamId: 'team-u16', status: 'scheduled', type: 'training', startsAt: at(7, 18), endsAt: at(7, 19, 30), place: 'Sporthal Noord, court 2' },
  { id: 'e-5', teamId: 'team-u16', status: 'scheduled', type: 'match', title: 'Delta Basket U16', startsAt: at(9, 12), endsAt: at(9, 13, 30), place: 'Sporthal Noord', venue: 'home' },
  { id: 'e-6', teamId: 'team-u16', status: 'scheduled', type: 'tournament', title: 'Winter Cup', startsAt: at(16, 9), endsAt: at(16, 17), place: 'Groningen' },
  { id: 'e-7', teamId: 'team-u14', status: 'scheduled', type: 'training', startsAt: at(1, 17), endsAt: at(1, 18, 15), place: 'Sporthal Zuid' },
];

const answers: Answer[] = [
  ...['m-lars', 'm-milan', 'm-finn', 'm-jesse', 'm-thijs', 'm-adam', 'm-ruben', 'm-koen', 'm-iker'].map(
    (memberId): Answer => ({ eventId: 'e-1', memberId, status: 'in' }),
  ),
  { eventId: 'e-1', memberId: 'm-daan', status: 'out' },
  { eventId: 'e-1', memberId: 'm-pablo', status: 'out' },
  ...['m-lars', 'm-milan', 'm-finn', 'm-hugo', 'm-koen'].map((memberId): Answer => ({ eventId: 'e-2', memberId, status: 'in' })),
  { eventId: 'e-2', memberId: 'm-iker', status: 'out' },
  ...['m-lars', 'm-jesse', 'm-adam', 'm-noah'].map((memberId): Answer => ({ eventId: 'e-3', memberId, status: 'in' })),
];

const messages: (Message & { teamId: string })[] = [
  { id: 'c-0', teamId: 'team-u16', authorId: 'u-marta', kind: 'announcement', sentAt: at(-1, 20, 10), text: 'Saturday we leave at 09:15 from the club car park.' },
  { id: 'c-1', teamId: 'team-u16', authorId: 'u-tom', kind: 'message', sentAt: at(0, 9, 2), text: 'I can take four in my car on Saturday.' },
  { id: 'c-2', teamId: 'team-u16', authorId: 'u-lars', kind: 'message', sentAt: at(0, 9, 5), text: 'Can I go with Tom?' },
  { id: 'c-3', teamId: 'team-u16', authorId: 'u-marta', kind: 'message', sentAt: at(0, 9, 11), text: 'Yes. Tom takes Lars, Daan, Milan and Finn.' },
  { id: 'c-4', teamId: 'team-u16', authorId: 'u-hugo', kind: 'message', sentAt: at(0, 9, 20), text: 'Which kit, white or black?' },
];

/** Reads hand out copies, as a network would: the screens' cached data must not change underneath them. */
const copy = <T extends object>(value: T): T => ({ ...value });

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

type NotificationRow = Omit<AppNotification, 'teamName' | 'event'> & { userId: string };
const notifications: NotificationRow[] = [
  {
    id: 'n-1', userId: 'u-marta', type: 'join_request', teamId: 'team-u16', eventId: null,
    data: { request_id: 'r-1', requester_name: 'Iris Kok', kind: 'guardian', player_name: 'Bo Kok' },
    createdAt: minutesAgo(50), readAt: null,
  },
  {
    id: 'n-2', userId: 'u-eva', type: 'event_created', teamId: 'team-u16', eventId: 'e-3',
    data: {}, createdAt: minutesAgo(2 * 24 * 60), readAt: minutesAgo(2 * 24 * 60 - 30),
  },
  {
    id: 'n-3', userId: 'u-eva', type: 'event_changed', teamId: 'team-u16', eventId: 'e-2',
    data: { time_changed: true, place_changed: false }, createdAt: minutesAgo(180), readAt: null,
  },
  {
    id: 'n-4', userId: 'u-eva', type: 'reminder', teamId: 'team-u16', eventId: 'e-2',
    data: {}, createdAt: minutesAgo(25), readAt: null,
  },
];

const reminders = new Map<string, string>();
/** Events of a series changed on their own: "this and following" leaves them alone. */
const detached = new Set<string>();
const answerListeners = new Map<string, Set<() => void>>();
const answersChanged = (eventId: string) => answerListeners.get(eventId)?.forEach((listener) => listener());

const profiles = new Map<string, Profile>([
  ['u-marta', { name: 'Marta Vega' }],
  ['u-eva', { name: 'Eva Bakker' }],
  ['u-joost', { name: 'Joost Mulder' }],
  ['u-iris', { name: 'Iris Kok' }],
]);

interface Invite {
  token: string;
  teamId: string;
  kind: 'member' | 'coach';
  active: boolean;
}
const invites: Invite[] = [
  { token: 'u16-link', teamId: 'team-u16', kind: 'member', active: true },
  { token: 'u14-link', teamId: 'team-u14', kind: 'member', active: true },
];

interface RequestRow {
  id: string;
  teamId: string;
  userId: string;
  kind: JoinKind;
  playerName: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}
const requests: RequestRow[] = [
  { id: 'r-1', teamId: 'team-u16', userId: 'u-iris', kind: 'guardian', playerName: 'Bo Kok', createdAt: at(0, 8, 40), status: 'pending' },
];

// Example data starts signed in as the coach, so previews open on the app. Signing out shows the
// sign-in screens; there, any six-digit code works and nothing is sent.
let session: Session | null = { userId: 'u-marta', email: 'marta@example.com' };
const sessionListeners = new Set<(session: Session | null) => void>();
const setSession = (next: Session | null) => {
  session = next;
  sessionListeners.forEach((listener) => listener(next));
};
const looksLikeEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** Simulates a network round trip so loading states are visible and tested. */
const latency = () => new Promise<void>((resolve) => setTimeout(resolve, 150));

function me(): string {
  if (!session) throw new Error('Not signed in');
  return session.userId;
}
const active = (teamId: string) => members.filter((member) => member.teamId === teamId && !member.left);
const myRow = (teamId: string) => active(teamId).find((member) => member.userId === me());
const isCoach = (teamId: string) => {
  const mine = myRow(teamId);
  return mine?.role === 'coach' || mine?.role === 'assistantCoach';
};
const requireCoach = (teamId: string) => {
  if (!isCoach(teamId)) throw new Error('Not allowed');
};
const isTeamPerson = (teamId: string) =>
  myRow(teamId) !== undefined ||
  guardianLinks.some((link) => link.userId === me() && active(teamId).some((member) => member.id === link.memberId));
const nameOf = (userId: string) => profiles.get(userId)?.name ?? members.find((member) => member.userId === userId)?.name ?? '';
const memberById = (id: string) => {
  const found = members.find((member) => member.id === id);
  if (!found) throw new Error('No such member');
  return found;
};
const toRequest = (request: RequestRow): JoinRequest => ({
  id: request.id,
  teamId: request.teamId,
  teamName: teams.find((team) => team.id === request.teamId)?.name ?? '',
  kind: request.kind,
  playerName: request.playerName,
  requesterName: nameOf(request.userId),
  createdAt: request.createdAt,
});
const activeInvite = (token: string) => invites.find((invite) => invite.token === token && invite.active);
const roleOrder: Record<Role, number> = { coach: 0, assistantCoach: 1, player: 2 };
const eventById = (id: string) => {
  const found = events.find((event) => event.id === id);
  if (!found) throw new Error('No such event');
  return found;
};
const bySoonest = (a: TeamEvent, b: TeamEvent) => a.startsAt.localeCompare(b.startsAt);
/** The database's can_answer: a player of the event's team, until the event starts, by the player, a guardian or a coach. */
function canAnswer(event: TeamEvent, memberId: string): boolean {
  const member = members.find((candidate) => candidate.id === memberId);
  if (!member || member.left || member.role !== 'player' || member.teamId !== event.teamId) return false;
  if (event.status !== 'scheduled' || new Date(event.startsAt).getTime() <= Date.now()) return false;
  const actsFor = member.userId === me() || guardianLinks.some((link) => link.memberId === memberId && link.userId === me());
  return actsFor || isCoach(event.teamId);
}


export const demoRepository: Repository = {
  auth: {
    async getSession() {
      return session;
    },
    onSessionChange(listener) {
      sessionListeners.add(listener);
      return () => {
        sessionListeners.delete(listener);
      };
    },
    async sendCode(email) {
      await latency();
      if (!looksLikeEmail(email)) throw new AuthError('invalidEmail');
    },
    async verifyCode(email, code) {
      await latency();
      if (!/^\d{6}$/.test(code)) throw new AuthError('invalidCode');
      const known = [...profiles.entries()].find(([userId]) => `${userId.slice(2)}@example.com` === email);
      setSession({ userId: known ? known[0] : `u-${email}`, email });
    },
    async signOut() {
      setSession(null);
    },
    async getProfile() {
      await latency();
      return session ? (profiles.get(session.userId) ?? null) : null;
    },
    async saveProfile(name) {
      await latency();
      profiles.set(me(), { name });
    },
    async saveLanguage() {
      await latency();
    },
  },
  teams: {
    async listMine() {
      await latency();
      if (!session) return [];
      return teams.filter((team) => isTeamPerson(team.id)).map((team) => ({ ...team }));
    },
    async create(name, sport) {
      await latency();
      const id = newId('team');
      teams.push({ id, name, sport, timezone: 'Europe/Amsterdam', reminderHours: 24, chatMode: 'open' });
      members.push({ id: newId('m'), teamId: id, userId: me(), name: profiles.get(me())?.name ?? '', role: 'coach', left: false });
      invites.push({ token: `${id}-link`, teamId: id, kind: 'member', active: true });
      return id;
    },
    async update(teamId, settings) {
      await latency();
      requireCoach(teamId);
      const team = teams.find((candidate) => candidate.id === teamId);
      if (team) Object.assign(team, settings);
    },
    async getMe(teamId) {
      await latency();
      const mine = myRow(teamId);
      const childIds = guardianLinks
        .filter((link) => link.userId === me() && active(teamId).some((member) => member.id === link.memberId))
        .map((link) => link.memberId);
      if (!mine && childIds.length === 0) throw new Error('Not in this team');
      return { userId: me(), name: profiles.get(me())?.name ?? mine?.name ?? '', role: mine?.role ?? 'guardian', memberId: mine?.id, childIds };
    },
    async listMembers(teamId) {
      await latency();
      const coach = isCoach(teamId);
      return active(teamId)
        .sort((a, b) => roleOrder[a.role] - roleOrder[b.role] || (a.number ?? 999) - (b.number ?? 999))
        .map(({ teamId: _team, left: _left, ...member }) => ({
          ...member,
          guardians: coach
            ? guardianLinks.filter((link) => link.memberId === member.id).map((link) => ({ userId: link.userId, name: nameOf(link.userId) }))
            : [],
        }));
    },
    async addPlayer(teamId, input) {
      await latency();
      requireCoach(teamId);
      const id = newId('m');
      members.push({ id, teamId, name: input.name, role: 'player', number: input.number ?? undefined, position: input.position ?? undefined, left: false });
      return id;
    },
    async updateMember(memberId, changes) {
      await latency();
      const member = memberById(memberId);
      requireCoach(member.teamId);
      if (changes.role !== undefined && changes.role !== member.role) {
        if (myRow(member.teamId)?.role !== 'coach') throw new Error('Only the coach changes roles');
        const coaches = active(member.teamId).filter((candidate) => candidate.role === 'coach');
        if (member.role === 'coach' && coaches.length === 1) throw new Error('A team needs a coach');
        member.role = changes.role;
      }
      if (changes.name !== undefined) member.name = changes.name;
      if (changes.number !== undefined) member.number = changes.number ?? undefined;
      if (changes.position !== undefined) member.position = changes.position ?? undefined;
    },
    async removeMember(memberId) {
      await latency();
      const member = memberById(memberId);
      requireCoach(member.teamId);
      const coaches = active(member.teamId).filter((candidate) => candidate.role === 'coach');
      if (member.role === 'coach' && coaches.length === 1) throw new Error('A team needs a coach');
      member.left = true;
    },
    async removeGuardian(memberId, userId) {
      await latency();
      requireCoach(memberById(memberId).teamId);
      const index = guardianLinks.findIndex((link) => link.memberId === memberId && link.userId === userId);
      if (index >= 0) guardianLinks.splice(index, 1);
    },
  },
  invites: {
    async getLink(teamId) {
      await latency();
      requireCoach(teamId);
      const found = invites.find((invite) => invite.teamId === teamId && invite.kind === 'member' && invite.active);
      if (found) return found.token;
      const token = `${teamId}-${newId('link')}`;
      invites.push({ token, teamId, kind: 'member', active: true });
      return token;
    },
    async resetLink(teamId) {
      await latency();
      requireCoach(teamId);
      invites.filter((invite) => invite.teamId === teamId && invite.kind === 'member').forEach((invite) => (invite.active = false));
      const token = `${teamId}-${newId('link')}`;
      invites.push({ token, teamId, kind: 'member', active: true });
      return token;
    },
    async createCoachInvite(teamId) {
      await latency();
      if (myRow(teamId)?.role !== 'coach') throw new Error('Not allowed');
      const token = `${teamId}-${newId('coach')}`;
      invites.push({ token, teamId, kind: 'coach', active: true });
      return token;
    },
    async preview(token) {
      await latency();
      const invite = activeInvite(token);
      const team = invite && teams.find((candidate) => candidate.id === invite.teamId);
      return invite && team ? ({ teamName: team.name, sport: team.sport, kind: invite.kind } satisfies InvitePreview) : null;
    },
    async request(token, kind, playerName) {
      await latency();
      const invite = activeInvite(token);
      if (!invite) throw new Error('This invitation is no longer valid');
      if (invite.kind === 'coach') {
        if (myRow(invite.teamId)) throw new Error('You are already in this team');
        members.push({ id: newId('m'), teamId: invite.teamId, userId: me(), name: profiles.get(me())?.name ?? '', role: 'assistantCoach', left: false });
        invite.active = false;
        return 'joined';
      }
      if (!kind) throw new Error('Say whether you are a player or a guardian');
      if (kind === 'player' && myRow(invite.teamId)) throw new Error('You are already in this team');
      const name = (playerName ?? '').trim() || (profiles.get(me())?.name ?? '');
      const duplicate = requests.find(
        (request) => request.status === 'pending' && request.teamId === invite.teamId && request.userId === me() && request.playerName.toLowerCase() === name.toLowerCase(),
      );
      if (!duplicate) {
        requests.push({ id: newId('r'), teamId: invite.teamId, userId: me(), kind, playerName: name, createdAt: new Date().toISOString(), status: 'pending' });
      }
      return 'requested';
    },
    async listMine() {
      await latency();
      if (!session) return [];
      return requests.filter((request) => request.userId === me() && request.status === 'pending').map(toRequest);
    },
    async cancel(requestId) {
      await latency();
      const index = requests.findIndex((request) => request.id === requestId && request.userId === me() && request.status === 'pending');
      if (index >= 0) requests.splice(index, 1);
    },
    async listForTeam(teamId) {
      await latency();
      requireCoach(teamId);
      return requests.filter((request) => request.teamId === teamId && request.status === 'pending').map(toRequest);
    },
    async decide(requestId, approve, existingMemberId) {
      await latency();
      const request = requests.find((candidate) => candidate.id === requestId);
      if (!request) throw new Error('No such request');
      requireCoach(request.teamId);
      if (request.status !== 'pending') throw new Error('This request was already decided');
      if (!approve) {
        request.status = 'rejected';
        return;
      }
      let memberId = existingMemberId;
      if (memberId) {
        const existing = memberById(memberId);
        if (existing.teamId !== request.teamId || existing.role !== 'player' || existing.left) throw new Error('That player is not in this team');
        if (request.kind === 'player') {
          if (existing.userId) throw new Error('That player already has an account');
          existing.userId = request.userId;
        }
      } else {
        memberId = newId('m');
        members.push({
          id: memberId,
          teamId: request.teamId,
          name: request.playerName,
          role: 'player',
          userId: request.kind === 'player' ? request.userId : undefined,
          left: false,
        });
      }
      if (request.kind === 'guardian' && !guardianLinks.some((link) => link.memberId === memberId && link.userId === request.userId)) {
        guardianLinks.push({ memberId, userId: request.userId });
      }
      request.status = 'approved';
    },
  },
  events: {
    async listUpcoming(teamId) {
      await latency();
      const now = Date.now();
      return events.filter((event) => event.teamId === teamId && new Date(event.endsAt).getTime() > now).sort(bySoonest).map(copy);
    },
    async listBetween(teamId, from, to) {
      await latency();
      return events.filter((event) => event.teamId === teamId && event.startsAt >= from && event.startsAt < to).sort(bySoonest).map(copy);
    },
    async get(id) {
      await latency();
      const event = events.find((candidate) => candidate.id === id);
      return event ? copy(event) : null;
    },
    async create(teamId, input) {
      await latency();
      requireCoach(teamId);
      const id = newId('e');
      events.push({
        id,
        teamId,
        status: 'scheduled',
        type: input.type,
        title: input.title ?? undefined,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        place: input.place,
        venue: input.venue ?? undefined,
        note: input.note ?? undefined,
      });
      return id;
    },
    async createSeries(teamId, input) {
      await latency();
      requireCoach(teamId);
      const seriesId = newId('s');
      const [hours, minutes] = input.startTime.split(':').map(Number);
      const day = new Date(`${input.startsOn}T00:00:00`);
      const last = new Date(`${input.endsOn}T00:00:00`);
      let count = 0;
      for (; day <= last; day.setDate(day.getDate() + 1)) {
        const isoWeekday = day.getDay() === 0 ? 7 : day.getDay();
        if (!input.weekdays.includes(isoWeekday)) continue;
        const start = new Date(day);
        start.setHours(hours, minutes, 0, 0);
        events.push({
          id: newId('e'),
          teamId,
          seriesId,
          status: 'scheduled',
          type: input.type,
          title: input.title ?? undefined,
          startsAt: start.toISOString(),
          endsAt: new Date(start.getTime() + input.durationMinutes * 60_000).toISOString(),
          place: input.place,
        });
        count += 1;
      }
      if (count === 0) throw new Error('No dates match these weekdays');
      return seriesId;
    },
    async update(eventId, changes) {
      await latency();
      const event = eventById(eventId);
      requireCoach(event.teamId);
      if (changes.type !== undefined) event.type = changes.type;
      if (changes.title !== undefined) event.title = changes.title ?? undefined;
      if (changes.startsAt !== undefined) event.startsAt = changes.startsAt;
      if (changes.endsAt !== undefined) event.endsAt = changes.endsAt;
      if (changes.place !== undefined) event.place = changes.place;
      if (changes.venue !== undefined) event.venue = changes.venue ?? undefined;
      if (changes.note !== undefined) event.note = changes.note ?? undefined;
      detached.add(eventId);
    },
    async updateFollowing(eventId, startTime, durationMinutes, place) {
      await latency();
      const event = eventById(eventId);
      requireCoach(event.teamId);
      if (!event.seriesId) throw new Error('This event does not repeat');
      const [hours, minutes] = startTime.split(':').map(Number);
      const following = events.filter(
        (candidate) =>
          candidate.seriesId === event.seriesId &&
          candidate.startsAt >= event.startsAt &&
          candidate.status === 'scheduled' &&
          (!detached.has(candidate.id) || candidate.id === eventId),
      );
      for (const candidate of following) {
        const start = new Date(candidate.startsAt);
        start.setHours(hours, minutes, 0, 0);
        candidate.startsAt = start.toISOString();
        candidate.endsAt = new Date(start.getTime() + durationMinutes * 60_000).toISOString();
        candidate.place = place;
      }
      return following.length;
    },
    async setCancelled(eventId, cancelled) {
      await latency();
      const event = eventById(eventId);
      requireCoach(event.teamId);
      event.status = cancelled ? 'cancelled' : 'scheduled';
    },
    async cancelFollowing(eventId) {
      await latency();
      const event = eventById(eventId);
      requireCoach(event.teamId);
      if (!event.seriesId) throw new Error('This event does not repeat');
      // As in the database: later events nobody answered disappear; answered ones and this one show as cancelled.
      const later = events.filter((candidate) => candidate.seriesId === event.seriesId && candidate.startsAt > event.startsAt);
      const unanswered = later.filter((candidate) => !answers.some((answer) => answer.eventId === candidate.id));
      for (const candidate of unanswered) events.splice(events.indexOf(candidate), 1);
      later.filter((candidate) => !unanswered.includes(candidate)).forEach((candidate) => (candidate.status = 'cancelled'));
      event.status = 'cancelled';
      return unanswered.length + 1;
    },
    async remove(eventId) {
      await latency();
      const event = eventById(eventId);
      requireCoach(event.teamId);
      if (answers.some((answer) => answer.eventId === eventId)) throw new Error('Somebody answered: cancel it instead');
      events.splice(events.indexOf(event), 1);
    },
    async listAnswers(eventId) {
      await latency();
      return answers.filter((answer) => answer.eventId === eventId).map(copy);
    },
    async setAnswer(eventId, memberId, status) {
      await latency();
      const event = eventById(eventId);
      if (!canAnswer(event, memberId)) throw new Error('Not allowed');
      const index = answers.findIndex((answer) => answer.eventId === eventId && answer.memberId === memberId);
      if (status === null) {
        if (!isCoach(event.teamId)) throw new Error('Not allowed');
        if (index >= 0) answers.splice(index, 1);
      } else if (index >= 0) {
        answers[index] = { eventId, memberId, status };
      } else {
        answers.push({ eventId, memberId, status });
      }
      answersChanged(eventId);
    },
    subscribeAnswers(eventId, onChange) {
      const listeners = answerListeners.get(eventId) ?? new Set<() => void>();
      listeners.add(onChange);
      answerListeners.set(eventId, listeners);
      return () => {
        listeners.delete(onChange);
      };
    },
    async getLastReminder(eventId) {
      await latency();
      return reminders.get(eventId) ?? null;
    },
    async remindUnanswered(eventId) {
      await latency();
      // As in the database: the accounts that can answer for a player without an answer are told (in this
      // example only; nothing leaves the device).
      const event = eventById(eventId);
      requireCoach(event.teamId);
      const missing = active(event.teamId).filter(
        (member) => member.role === 'player' && !answers.some((answer) => answer.eventId === eventId && answer.memberId === member.id),
      );
      const people = new Set<string>();
      for (const member of missing) {
        if (member.userId) people.add(member.userId);
        guardianLinks.filter((link) => link.memberId === member.id).forEach((link) => people.add(link.userId));
      }
      const sentAt = new Date().toISOString();
      for (const userId of people) {
        notifications.push({ id: newId('n'), userId, type: 'reminder', teamId: event.teamId, eventId, data: {}, createdAt: sentAt, readAt: null });
      }
      reminders.set(eventId, sentAt);
    },
  },
  messages: {
    async list(teamId) {
      await latency();
      return messages.filter((message) => message.teamId === teamId).map(({ teamId: _team, ...message }) => message);
    },
    async send(teamId, text) {
      await latency();
      const team = teams.find((candidate) => candidate.id === teamId);
      if (team?.chatMode === 'coachesOnly' && !isCoach(teamId)) throw new Error('Only coaches can write here');
      messages.push({ id: newId('c'), teamId, authorId: me(), kind: 'message', sentAt: new Date().toISOString(), text });
    },
  },
  notifications: {
    async list() {
      await latency();
      const mine = notifications.filter((row) => row.userId === me()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return mine.map(({ userId: _user, ...row }) => {
        const event = row.eventId ? events.find((candidate) => candidate.id === row.eventId) : undefined;
        return {
          ...row,
          data: { ...row.data },
          teamName: teams.find((team) => team.id === row.teamId)?.name ?? null,
          event: event ? { type: event.type, title: event.title ?? null, startsAt: event.startsAt, place: event.place } : null,
        };
      });
    },
    async unreadCount() {
      await latency();
      return notifications.filter((row) => row.userId === me() && !row.readAt).length;
    },
    async markAllRead() {
      await latency();
      const now = new Date().toISOString();
      notifications.filter((row) => row.userId === me() && !row.readAt).forEach((row) => (row.readAt = now));
    },
    async childrenIn(teamId) {
      await latency();
      if (active(teamId).some((member) => member.userId === me() && member.role === 'player')) return [];
      return active(teamId)
        .filter((member) => guardianLinks.some((link) => link.memberId === member.id && link.userId === me()))
        .map((member) => member.name);
    },
    async savePushToken() {
      // The example data never sends pushes.
    },
    async removePushToken() {},
  },
};
