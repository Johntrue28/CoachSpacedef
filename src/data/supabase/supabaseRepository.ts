import { isAuthApiError, type Session as SupabaseSession } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

import type { Repository } from '../repository';
import { AuthError, type Member, type Role, type Session, type Sport, type Team, type TeamEvent } from '../types';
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
    guardians: [],
  };
}

function toEvent(row: EventRow): TeamEvent {
  return {
    id: row.id,
    teamId: row.team_id,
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

type TeamRow = Database['public']['Tables']['teams']['Row'];

function toTeam(row: TeamRow): Team {
  return {
    id: row.id,
    name: row.name,
    sport: row.sport as Sport,
    timezone: row.timezone,
    reminderHours: row.reminder_hours,
    chatMode: row.chat_mode === 'coaches_only' ? 'coachesOnly' : 'open',
  };
}

const fromRole: Record<Role, MemberRow['role']> = { coach: 'coach', assistantCoach: 'assistant_coach', player: 'player' };

/** Leaves a single statement's result as "not allowed" when row-level security filtered it to nothing. */
function changedOne<T>(result: Result<T[] | null>): void {
  if (list(result).length === 0) throw new Error('Not allowed');
}

async function listMine(): Promise<Team[]> {
  // Row-level security returns only the teams the person belongs to.
  const rows = list(await supabase().from('teams').select('*').is('archived_at', null).order('created_at', { ascending: true }));
  return rows.map(toTeam);
}

async function activeInviteToken(teamId: string): Promise<string | null> {
  const rows = list(
    await supabase()
      .from('team_invites')
      .select('token, expires_at')
      .eq('team_id', teamId)
      .eq('kind', 'member')
      .is('revoked_at', null)
      .is('used_at', null)
      .order('created_at', { ascending: false }),
  );
  const now = Date.now();
  return rows.find((row) => !row.expires_at || new Date(row.expires_at).getTime() > now)?.token ?? null;
}

async function newInvite(teamId: string, kind: 'member' | 'coach'): Promise<string> {
  const id = await userId();
  const row = check(
    await supabase()
      .from('team_invites')
      .insert({
        team_id: teamId,
        kind,
        created_by: id,
        expires_at: kind === 'coach' ? new Date(Date.now() + 7 * 24 * 3_600_000).toISOString() : null,
      })
      .select('token')
      .single(),
  );
  if (!row) throw new Error('The invitation was not created');
  return row.token;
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
    async update(teamId, settings) {
      const changes: Database['public']['Tables']['teams']['Update'] = {};
      if (settings.name !== undefined) changes.name = settings.name;
      if (settings.sport !== undefined) changes.sport = settings.sport;
      if (settings.reminderHours !== undefined) changes.reminder_hours = settings.reminderHours;
      if (settings.chatMode !== undefined) changes.chat_mode = settings.chatMode === 'coachesOnly' ? 'coaches_only' : 'open';
      changedOne(await supabase().from('teams').update(changes).eq('id', teamId).select('id'));
    },
    async getMe(teamId) {
      const id = await userId();
      const [mine, links, profile] = await Promise.all([
        supabase().from('members').select('*').eq('team_id', teamId).eq('user_id', id).is('left_at', null).maybeSingle(),
        supabase().from('guardians').select('member_id, members!inner(team_id, left_at)').eq('user_id', id).eq('members.team_id', teamId).is('members.left_at', null),
        supabase().from('profiles').select('display_name').eq('user_id', id).maybeSingle(),
      ]);
      const member = check(mine);
      const childIds = list(links).map((link) => link.member_id);
      if (!member && childIds.length === 0) throw new Error('Not in this team');
      return {
        userId: id,
        name: check(profile)?.display_name ?? member?.display_name ?? '',
        role: member ? roles[member.role] : 'guardian',
        memberId: member?.id,
        childIds,
      };
    },
    async listMembers(teamId) {
      const rows = list(
        await supabase()
          .from('members')
          .select('*, guardians(user_id)')
          .eq('team_id', teamId)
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
      const order: Record<Role, number> = { coach: 0, assistantCoach: 1, player: 2 };
      return rows
        .map((row) => ({
          ...toMember(row),
          guardians: row.guardians.map((guardian) => ({ userId: guardian.user_id, name: names.get(guardian.user_id) ?? '' })),
        }))
        .sort((a, b) => order[a.role] - order[b.role] || (a.number ?? 999) - (b.number ?? 999));
    },
    async addPlayer(teamId, player) {
      const row = check(
        await supabase()
          .from('members')
          .insert({ team_id: teamId, role: 'player', display_name: player.name, number: player.number, position: player.position })
          .select('id')
          .single(),
      );
      if (!row) throw new Error('The player was not added');
      return row.id;
    },
    async updateMember(memberId, changes) {
      const update: Database['public']['Tables']['members']['Update'] = {};
      if (changes.name !== undefined) update.display_name = changes.name;
      if (changes.number !== undefined) update.number = changes.number;
      if (changes.position !== undefined) update.position = changes.position;
      if (changes.role !== undefined) update.role = fromRole[changes.role];
      changedOne(await supabase().from('members').update(update).eq('id', memberId).select('id'));
    },
    async removeMember(memberId) {
      changedOne(await supabase().from('members').update({ left_at: new Date().toISOString() }).eq('id', memberId).select('id'));
    },
    async removeGuardian(memberId, guardianUserId) {
      changedOne(await supabase().from('guardians').delete().eq('member_id', memberId).eq('user_id', guardianUserId).select('member_id'));
    },
  },
  invites: {
    async getLink(teamId) {
      return (await activeInviteToken(teamId)) ?? newInvite(teamId, 'member');
    },
    async resetLink(teamId) {
      check(
        await supabase()
          .from('team_invites')
          .update({ revoked_at: new Date().toISOString() })
          .eq('team_id', teamId)
          .eq('kind', 'member')
          .is('revoked_at', null),
      );
      return newInvite(teamId, 'member');
    },
    async createCoachInvite(teamId) {
      return newInvite(teamId, 'coach');
    },
    async preview(token) {
      const [row] = list(await supabase().rpc('get_invite', { p_token: token }));
      return row ? { teamName: row.team_name, sport: row.sport as Sport, kind: row.kind } : null;
    },
    async request(token, kind, playerName) {
      const id = check(await supabase().rpc('request_to_join', { p_token: token, p_kind: kind ?? undefined, p_player_name: playerName ?? undefined }));
      return id ? 'requested' : 'joined';
    },
    async listMine() {
      const rows = list(await supabase().rpc('my_join_requests'));
      return rows.map((row) => ({
        id: row.id,
        teamId: row.team_id,
        teamName: row.team_name,
        kind: row.kind,
        playerName: row.player_name,
        requesterName: '',
        createdAt: row.created_at,
      }));
    },
    async cancel(requestId) {
      check(await supabase().from('join_requests').delete().eq('id', requestId));
    },
    async listForTeam(teamId) {
      const rows = list(await supabase().rpc('team_join_requests', { p_team: teamId }));
      return rows.map((row) => ({
        id: row.id,
        teamId,
        teamName: '',
        kind: row.kind,
        playerName: row.player_name,
        requesterName: row.requester_name,
        createdAt: row.created_at,
      }));
    },
    async decide(requestId, approve, existingMemberId) {
      check(
        await supabase().rpc('decide_join_request', {
          p_request: requestId,
          p_approve: approve,
          p_existing_member: existingMemberId ?? undefined,
        }),
      );
    },
  },
  events: {
    async listUpcoming(teamId) {
      const rows = list(
        await supabase()
          .from('events')
          .select('*')
          .eq('team_id', teamId)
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
    async list(teamId) {
      const [announcements, messages] = await Promise.all([
        supabase().from('announcements').select('*').eq('team_id', teamId).order('created_at', { ascending: false }).limit(1),
        supabase()
          .from('messages')
          .select('*')
          .eq('team_id', teamId)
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
    async send(teamId, text) {
      const id = await userId();
      check(await supabase().from('messages').insert({ team_id: teamId, author_id: id, body: text }));
    },
  },
};
