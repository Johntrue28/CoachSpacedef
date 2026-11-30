import { isAuthApiError, type Session as SupabaseSession } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

import type { Repository } from '../repository';
import { AuthError, type Member, type Role, type Session, type Team, type TeamEvent } from '../types';
import type { Database } from './database.types';

type MemberRow = Database['public']['Tables']['members']['Row'];
type EventRow = Database['public']['Tables']['events']['Row'];

type Result<T> = { data: T; error: { message: string } | null };

/** Throws the database's error, if any, and returns the data (null for "not found"). */
function check<T>(result: Result<T>): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

/** The same for lists: never null. */
function list<T>(result: Result<T[] | null>): T[] {
  return check(result) ?? [];
}

function toSession(session: SupabaseSession | null): Session | null {
  if (!session) return null;
  return { userId: session.user.id, email: session.user.email ?? '' };
}

function toAuthError(error: unknown): AuthError {
  if (isAuthApiError(error)) {
    if (error.code === 'otp_expired' || error.code === 'otp_disabled') return new AuthError('invalidCode', error.message);
    if (error.code === 'email_address_invalid' || error.code === 'validation_failed') return new AuthError('invalidEmail', error.message);
    if (error.status === 429 || error.code?.startsWith('over_')) return new AuthError('tooManyRequests', error.message);
    return new AuthError('unknown', error.message);
  }
  if (error instanceof TypeError) return new AuthError('network', error.message);
  return new AuthError('unknown', error instanceof Error ? error.message : String(error));
}

const roles: Record<MemberRow['role'], Role> = { coach: 'coach', assistant_coach: 'assistantCoach', player: 'player' };

function toMember(row: MemberRow): Member {
  return {
    id: row.id,
    userId: row.user_id ?? undefined,
    name: row.display_name,
    role: roles[row.role],
    number: row.number ?? undefined,
    position: row.position ?? undefined,
  };
}

function toEvent(row: EventRow): TeamEvent {
  return {
    id: row.id,
    type: row.type,
    title: row.title ?? undefined,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    place: row.place,
    venue: row.venue ?? undefined,
    note: row.note ?? undefined,
  };
}

async function userId(): Promise<string> {
  const { data } = await supabase().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Not signed in');
  return id;
}

async function listMine(): Promise<Team[]> {
  // Row-level security returns only the teams the person belongs to.
  const rows = list(
    await supabase().from('teams').select('id, name').is('archived_at', null).order('created_at', { ascending: true }),
  );
  return rows;
}

async function currentTeam(): Promise<Team> {
  const [team] = await listMine();
  if (!team) throw new Error('No team');
  return team;
}

/** The real backend (docs/ARCHITECTURE.md §5). Every permission is enforced by the database. */
export const supabaseRepository: Repository = {
  auth: {
    async getSession() {
      const { data } = await supabase().auth.getSession();
      return toSession(data.session);
    },
    onSessionChange(listener) {
      const { data } = supabase().auth.onAuthStateChange((_event, session) => listener(toSession(session)));
      return () => data.subscription.unsubscribe();
    },
    async sendCode(email) {
      try {
        const { error } = await supabase().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
        if (error) throw error;
      } catch (error) {
        throw toAuthError(error);
      }
    },
    async verifyCode(email, code) {
      try {
        const { error } = await supabase().auth.verifyOtp({ email, token: code, type: 'email' });
        if (error) throw error;
      } catch (error) {
        throw toAuthError(error);
      }
    },
    async signOut() {
      // This device only; other devices stay signed in.
      await supabase().auth.signOut({ scope: 'local' });
    },
    async getProfile() {
      const id = await userId();
      const row = check(await supabase().from('profiles').select('display_name').eq('user_id', id).maybeSingle());
      return row ? { name: row.display_name } : null;
    },
    async saveProfile(name, language) {
      const id = await userId();
      check(await supabase().from('profiles').upsert({ user_id: id, display_name: name, language }));
    },
    async saveLanguage(language) {
      const id = await userId();
      check(await supabase().from('profiles').update({ language }).eq('user_id', id));
    },
  },
  teams: {
    listMine,
    async create(name, sport) {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Amsterdam';
      const id = check(await supabase().rpc('create_team', { p_name: name, p_sport: sport, p_timezone: timezone }));
      if (!id) throw new Error('The team was not created');
      return id;
    },
    getTeam: currentTeam,
    async getCurrentMember() {
      const [team, id] = await Promise.all([currentTeam(), userId()]);
      const row = check(
        await supabase()
          .from('members')
          .select('*')
          .eq('team_id', team.id)
          .eq('user_id', id)
          .is('left_at', null)
          .maybeSingle(),
      );
      if (!row) throw new Error('Not a member of this team');
      return toMember(row);
    },
    async listMembers() {
      const team = await currentTeam();
      const rows = list(
        await supabase()
          .from('members')
          .select('*, guardians(user_id)')
          .eq('team_id', team.id)
          .is('left_at', null)
          .order('created_at', { ascending: true }),
      );
      // Guardian links are visible to coaches only; for anyone else this list is empty.
      const guardianIds = [...new Set(rows.flatMap((row) => row.guardians.map((guardian) => guardian.user_id)))];
      const names = new Map<string, string>();
      if (guardianIds.length > 0) {
        const profiles = list(await supabase().from('profiles').select('user_id, display_name').in('user_id', guardianIds));
        profiles.forEach((profile) => names.set(profile.user_id, profile.display_name));
      }
      return rows.map((row) => ({
        ...toMember(row),
        guardianName: row.guardians.map((guardian) => names.get(guardian.user_id)).find(Boolean),
      }));
    },
  },
  events: {
    async listUpcoming() {
      const team = await currentTeam();
      const rows = list(
        await supabase()
          .from('events')
          .select('*')
          .eq('team_id', team.id)
          .eq('status', 'scheduled')
          .gt('ends_at', new Date().toISOString())
          .order('starts_at', { ascending: true }),
      );
      return rows.map(toEvent);
    },
    async get(id) {
      const row = check(await supabase().from('events').select('*').eq('id', id).maybeSingle());
      return row ? toEvent(row) : null;
    },
    async listAnswers(eventId) {
      const rows = list(await supabase().from('availability').select('member_id, answer').eq('event_id', eventId));
      return rows.map((row) => ({ eventId, memberId: row.member_id, status: row.answer }));
    },
    async getLastReminder(eventId) {
      const rows = list(
        await supabase()
          .from('event_reminders')
          .select('sent_at')
          .eq('event_id', eventId)
          .eq('kind', 'manual')
          .order('sent_at', { ascending: false })
          .limit(1),
      );
      return rows[0]?.sent_at ?? null;
    },
    async remindUnanswered(eventId) {
      check(await supabase().rpc('remind_unanswered', { p_event: eventId }));
    },
  },
  messages: {
    async list() {
      const team = await currentTeam();
      const [announcements, messages] = await Promise.all([
        supabase().from('announcements').select('*').eq('team_id', team.id).order('created_at', { ascending: false }).limit(1),
        supabase()
          .from('messages')
          .select('*')
          .eq('team_id', team.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: true })
          .limit(200),
      ]);
      return [
        ...list(announcements).map((row) => ({
          id: row.id,
          authorId: row.author_id ?? '',
          text: row.body,
          sentAt: row.created_at,
          kind: 'announcement' as const,
        })),
        ...list(messages).map((row) => ({
          id: row.id,
          authorId: row.author_id ?? '',
          text: row.body,
          sentAt: row.created_at,
          kind: 'message' as const,
        })),
      ];
    },
    async send(text) {
      const [team, id] = await Promise.all([currentTeam(), userId()]);
      check(await supabase().from('messages').insert({ team_id: team.id, author_id: id, body: text }));
    },
  },
};
