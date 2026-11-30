// CoachSpace — send-push (Supabase Edge Function, Deno).
// Called by the database for each new row in `notifications` (supabase/setup/after_migrations.sql, part 3).
// Writes the text in the reader's language, sends it to their devices through the Expo push service, marks
// the row as pushed and removes device addresses the service no longer knows (ARCHITECTURE.md §6).
// The call carries a shared secret; nobody else can make this function send anything.

import { createClient } from 'npm:@supabase/supabase-js@2';

import {
  notificationPath,
  notificationWords,
  type NotificationFacts,
  type NotificationLanguage,
  type NotificationType,
} from '../_shared/notifications.ts';

const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
  auth: { persistSession: false },
});
const webhookSecret = Deno.env.get('PUSH_WEBHOOK_SECRET') ?? '';
const expoPushUrl = 'https://exp.host/--/api/v2/push/send';

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Names of the reader's children in a team, unless the reader plays in it themselves. */
async function childrenIn(userId: string, teamId: string): Promise<string[]> {
  const { data: playing } = await supabase
    .from('members')
    .select('id')
    .eq('team_id', teamId)
    .eq('user_id', userId)
    .eq('role', 'player')
    .is('left_at', null);
  if (playing?.length) return [];
  const { data } = await supabase
    .from('guardians')
    .select('member:members!inner(display_name, team_id, left_at)')
    .eq('user_id', userId)
    .eq('member.team_id', teamId);
  return (data ?? [])
    .map((row) => row.member as unknown as { display_name: string; left_at: string | null })
    .filter((member) => member && !member.left_at)
    .map((member) => member.display_name);
}

/** How many teams the reader is in (as a member or a guardian). */
async function teamCount(userId: string): Promise<number> {
  const [members, guardians] = await Promise.all([
    supabase.from('members').select('team_id').eq('user_id', userId).is('left_at', null),
    supabase.from('guardians').select('member:members!inner(team_id, left_at)').eq('user_id', userId),
  ]);
  const teams = new Set<string>((members.data ?? []).map((row) => row.team_id));
  for (const row of guardians.data ?? []) {
    const member = row.member as unknown as { team_id: string; left_at: string | null };
    if (member && !member.left_at) teams.add(member.team_id);
  }
  return teams.size;
}

Deno.serve(async (request) => {
  if (!webhookSecret || request.headers.get('x-webhook-secret') !== webhookSecret) return reply({ error: 'forbidden' }, 403);
  let id: string | undefined;
  try {
    id = (await request.json()).id;
  } catch {
    // Handled below.
  }
  if (!id) return reply({ error: 'no notification id' }, 400);

  // Claim the row: a repeated call finds it claimed and sends nothing twice.
  const { data: row } = await supabase
    .from('notifications')
    .update({ pushed_at: new Date().toISOString() })
    .eq('id', id)
    .is('pushed_at', null)
    .select('*')
    .maybeSingle();
  if (!row) return reply({ skipped: 'already pushed or unknown' });

  const { data: tokens } = await supabase.from('push_tokens').select('token').eq('user_id', row.user_id);
  if (!tokens?.length) return reply({ sent: 0, reason: 'no devices' });

  const [profile, team, event, teams] = await Promise.all([
    supabase.from('profiles').select('language').eq('user_id', row.user_id).maybeSingle(),
    row.team_id ? supabase.from('teams').select('name, timezone').eq('id', row.team_id).maybeSingle() : Promise.resolve({ data: null }),
    row.event_id
      ? supabase.from('events').select('type, title, starts_at, place').eq('id', row.event_id).maybeSingle()
      : Promise.resolve({ data: null }),
    teamCount(row.user_id),
  ]);
  const type = row.type as NotificationType;
  const data = (row.data ?? {}) as Record<string, unknown>;
  const facts: NotificationFacts = {
    type,
    data,
    teamName: team.data?.name ?? undefined,
    showTeam: teams > 1,
    event: event.data
      ? { type: event.data.type, title: event.data.title, startsAt: event.data.starts_at, place: event.data.place }
      : undefined,
    childNames: type === 'reminder' && row.team_id ? await childrenIn(row.user_id, row.team_id) : undefined,
    authorName: typeof data.author_name === 'string' ? data.author_name : undefined,
  };
  const language = (profile.data?.language ?? 'en') as NotificationLanguage;
  const words = notificationWords(facts, language, team.data?.timezone ?? undefined);
  const url = notificationPath(type, row.event_id);

  const messages = tokens.map(({ token }) => ({
    to: token,
    title: words.title,
    body: words.body,
    sound: 'default',
    channelId: 'default',
    data: { url, notificationId: row.id },
  }));
  const response = await fetch(expoPushUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(messages),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !Array.isArray(result?.data)) {
    // Let a later call try again.
    await supabase.from('notifications').update({ pushed_at: null }).eq('id', row.id);
    return reply({ error: 'push service refused', detail: result }, 502);
  }

  const tickets = result.data as { status: string; details?: { error?: string } }[];
  const gone = tokens.filter((_token, index) => tickets[index]?.details?.error === 'DeviceNotRegistered').map(({ token }) => token);
  if (gone.length) await supabase.from('push_tokens').delete().in('token', gone);
  return reply({ sent: tickets.filter((ticket) => ticket.status === 'ok').length, removed: gone.length });
});
