import type { Repository } from '../repository';
import { AuthError, type Answer, type Member, type Message, type Profile, type Session, type Team, type TeamEvent } from '../types';

/**
 * Example data kept in memory, used for previews and interface tests (A-013). Nothing is saved or sent
 * anywhere: a reload starts again. All people and teams are invented. Dates are built from "now" so the
 * example never looks out of date.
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

const teams: Team[] = [{ id: 'team-u16', name: 'U16 Boys' }];

const members: Member[] = [
  { id: 'm-marta', userId: 'u-marta', name: 'Marta Vega', role: 'coach' },
  { id: 'm-tom', userId: 'u-tom', name: 'Tom Kramer', role: 'assistantCoach' },
  { id: 'm-noah', userId: 'u-noah', name: 'Noah Visser', role: 'player', number: 4, position: 'Guard' },
  { id: 'm-daan', name: 'Daan Bakker', role: 'player', number: 5, position: 'Guard', guardianName: 'Eva Bakker' },
  { id: 'm-lars', userId: 'u-lars', name: 'Lars de Boer', role: 'player', number: 7, position: 'Guard' },
  { id: 'm-milan', userId: 'u-milan', name: 'Milan Smit', role: 'player', number: 9, position: 'Forward' },
  { id: 'm-finn', userId: 'u-finn', name: 'Finn Mulder', role: 'player', number: 10, position: 'Forward' },
  { id: 'm-sem', userId: 'u-sem', name: 'Sem Jansen', role: 'player', number: 11, position: 'Forward' },
  { id: 'm-pablo', userId: 'u-pablo', name: 'Pablo Ruiz', role: 'player', number: 12, position: 'Guard' },
  { id: 'm-jesse', userId: 'u-jesse', name: 'Jesse Bos', role: 'player', number: 13, position: 'Forward' },
  { id: 'm-hugo', userId: 'u-hugo', name: 'Hugo Martín', role: 'player', number: 15, position: 'Centre' },
  { id: 'm-thijs', userId: 'u-thijs', name: 'Thijs Maximiliaan van den Heuvel', role: 'player', number: 21, position: 'Centre' },
  { id: 'm-adam', userId: 'u-adam', name: 'Adam Haddou', role: 'player', number: 23, position: 'Guard' },
  { id: 'm-ruben', userId: 'u-ruben', name: 'Rubén Castillo', role: 'player', number: 30, position: 'Forward' },
  { id: 'm-koen', userId: 'u-koen', name: 'Koen Dekker', role: 'player', number: 33, position: 'Centre' },
  { id: 'm-iker', userId: 'u-iker', name: 'Iker Soto', role: 'player', number: 41, position: 'Guard' },
];

const events: TeamEvent[] = [
  { id: 'e-1', type: 'training', ...soon(3, 90), place: 'Sporthal Noord, court 2', note: 'Bring both kits. We start on time.' },
  { id: 'e-2', type: 'match', title: 'Harbour U16', startsAt: at(2, 10, 30), endsAt: at(2, 12, 0), place: 'Harbour Arena', venue: 'away' },
  { id: 'e-3', type: 'training', startsAt: at(4, 18), endsAt: at(4, 19, 30), place: 'Sporthal Noord, court 2' },
  { id: 'e-4', type: 'training', startsAt: at(7, 18), endsAt: at(7, 19, 30), place: 'Sporthal Noord, court 2' },
  { id: 'e-5', type: 'match', title: 'Delta Basket U16', startsAt: at(9, 12), endsAt: at(9, 13, 30), place: 'Sporthal Noord', venue: 'home' },
  { id: 'e-6', type: 'tournament', title: 'Winter Cup', startsAt: at(16, 9), endsAt: at(16, 17), place: 'Groningen' },
];

const answers: Answer[] = [
  ...['m-lars', 'm-milan', 'm-finn', 'm-jesse', 'm-thijs', 'm-adam', 'm-ruben', 'm-koen', 'm-iker'].map(
    (memberId): Answer => ({ eventId: 'e-1', memberId, status: 'in' }),
  ),
  { eventId: 'e-1', memberId: 'm-daan', status: 'out' },
  { eventId: 'e-1', memberId: 'm-pablo', status: 'out' },
  ...['m-lars', 'm-milan', 'm-finn', 'm-hugo', 'm-koen'].map(
    (memberId): Answer => ({ eventId: 'e-2', memberId, status: 'in' }),
  ),
  { eventId: 'e-2', memberId: 'm-iker', status: 'out' },
  ...['m-lars', 'm-jesse', 'm-adam', 'm-noah'].map((memberId): Answer => ({ eventId: 'e-3', memberId, status: 'in' })),
];

const messages: Message[] = [
  { id: 'c-0', authorId: 'u-marta', kind: 'announcement', sentAt: at(-1, 20, 10), text: 'Saturday we leave at 09:15 from the club car park.' },
  { id: 'c-1', authorId: 'u-tom', kind: 'message', sentAt: at(0, 9, 2), text: 'I can take four in my car on Saturday.' },
  { id: 'c-2', authorId: 'u-lars', kind: 'message', sentAt: at(0, 9, 5), text: 'Can I go with Tom?' },
  { id: 'c-3', authorId: 'u-marta', kind: 'message', sentAt: at(0, 9, 11), text: 'Yes. Tom takes Lars, Daan, Milan and Finn.' },
  { id: 'c-4', authorId: 'u-hugo', kind: 'message', sentAt: at(0, 9, 20), text: 'Which kit, white or black?' },
];

const reminders = new Map<string, string>();

// Example data starts signed in as the coach, so previews open on the app. Signing out shows the
// sign-in screens; there, any six-digit code works and nothing is sent.
let session: Session | null = { userId: 'u-marta', email: 'marta@example.com' };
const profiles = new Map<string, Profile>([['u-marta', { name: 'Marta Vega' }]]);
// The teams each account belongs to. Every example screen shows the first team's data.
const teamsOf = new Map<string, string[]>([['u-marta', ['team-u16']]]);
const sessionListeners = new Set<(session: Session | null) => void>();
const setSession = (next: Session | null) => {
  session = next;
  sessionListeners.forEach((listener) => listener(next));
};
const looksLikeEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** Simulates a network round trip so loading states are visible and tested. */
const latency = () => new Promise<void>((resolve) => setTimeout(resolve, 150));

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
      setSession({ userId: email === 'marta@example.com' ? 'u-marta' : `u-${email}`, email });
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
      if (session) profiles.set(session.userId, { name });
    },
    async saveLanguage() {
      await latency();
    },
  },
  teams: {
    async listMine() {
      await latency();
      const mine = session ? (teamsOf.get(session.userId) ?? []) : [];
      return teams.filter((team) => mine.includes(team.id));
    },
    async create(name) {
      await latency();
      const id = `team-${teams.length + 1}`;
      teams.push({ id, name });
      if (session) teamsOf.set(session.userId, [...(teamsOf.get(session.userId) ?? []), id]);
      return id;
    },
    async getTeam() {
      await latency();
      return teams[0];
    },
    async getCurrentMember() {
      await latency();
      return members[0];
    },
    async listMembers() {
      await latency();
      return [...members];
    },
  },
  events: {
    async listUpcoming() {
      await latency();
      const now = Date.now();
      return events
        .filter((event) => new Date(event.endsAt).getTime() > now)
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    },
    async get(id) {
      await latency();
      return events.find((event) => event.id === id) ?? null;
    },
    async listAnswers(eventId) {
      await latency();
      return answers.filter((answer) => answer.eventId === eventId);
    },
    async getLastReminder(eventId) {
      await latency();
      return reminders.get(eventId) ?? null;
    },
    async remindUnanswered(eventId) {
      await latency();
      // Example data only records the moment; nobody receives anything.
      reminders.set(eventId, new Date().toISOString());
    },
  },
  messages: {
    async list() {
      await latency();
      return [...messages];
    },
    async send(text) {
      await latency();
      messages.push({
        id: `c-${messages.length}`,
        authorId: session?.userId ?? '',
        kind: 'message',
        sentAt: new Date().toISOString(),
        text,
      });
    },
  },
};
