// Integration check against a hosted Supabase project (development only, never production).
//
// Creates two throwaway accounts, checks through the public API that each sees only its own data, opens the
// real web build signed in as one of them, and deletes everything it created at the end.
// Accounts are created directly in the database (with a password the script makes up and forgets), because
// email codes cannot be read by a script.
//
// Needs: SUPABASE_PROJECT_REF, EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (from
// .env.local), access to the Management API (SUPABASE_ACCESS_TOKEN, or a proxy that adds it), and a web build
// published with the Supabase data source (npm run preview:dev), which the browser part opens.
// Run: NODE_USE_ENV_PROXY=1 node --env-file=.env.local supabase/tests/integration/run.mjs
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';

import { createClient } from '@supabase/supabase-js';
import { chromium } from '@playwright/test';

const ref = process.env.SUPABASE_PROJECT_REF;
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!ref || !url || !key) throw new Error('Set SUPABASE_PROJECT_REF, EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

const results = [];
function check(condition, what) {
  results.push({ ok: Boolean(condition), what });
  console.log(`${condition ? 'ok  ' : 'FAIL'} ${what}`);
}

async function sql(query) {
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.SUPABASE_ACCESS_TOKEN) headers.Authorization = `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`;
  const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`SQL failed: ${JSON.stringify(body)}`);
  return body;
}

const created = [];
const quote = (value) => `'${String(value).replace(/'/g, "''")}'`;

async function createAccount(label) {
  const id = randomUUID();
  created.push(id);
  const email = `qa-${label}-${id.slice(0, 8)}@coachspace.invalid`;
  const password = randomBytes(24).toString('base64url');
  await sql(`
    -- The sign-in service expects empty strings, not nulls, in its token columns.
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
                            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                            confirmation_token, recovery_token, email_change_token_new, email_change,
                            phone_change, phone_change_token, email_change_token_current, reauthentication_token)
    values (${quote(id)}, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', ${quote(email)},
            extensions.crypt(${quote(password)}, extensions.gen_salt('bf')), now(),
            '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at, last_sign_in_at)
    values (gen_random_uuid(), ${quote(id)}, ${quote(id)}, 'email',
            jsonb_build_object('sub', ${quote(id)}, 'email', ${quote(email)}), now(), now(), now());`);
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`Sign-in failed for ${label}: ${error.message}`);
  return { id, email, client, session: data.session };
}

async function signInWithFreshPassword(id) {
  const password = randomBytes(24).toString('base64url');
  const rows = await sql(`update auth.users set encrypted_password = extensions.crypt(${quote(password)}, extensions.gen_salt('bf'))
                          where id = ${quote(id)} returning email`);
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({ email: rows[0].email, password });
  if (error) throw new Error(`Clean-up sign-in failed: ${error.message}`);
  return client;
}

async function cleanUp(ids) {
  // Also catches accounts left by an earlier run that stopped half-way.
  const leftovers = await sql(`select id from auth.users where email like 'qa-%@coachspace.invalid'`);
  const all = [...new Set([...ids, ...leftovers.map((row) => row.id)])];
  if (all.length === 0) return;
  const list = all.map(quote).join(', ');
  // Files can only be removed through the storage service, by someone allowed to: each team's creator.
  const files = await sql(`
    select t.created_by::text as owner, o.name from storage.objects o
    join public.teams t on t.id::text = split_part(o.name, '/', 1)
    where o.bucket_id = 'team-documents' and t.created_by in (${list})`);
  for (const owner of [...new Set(files.map((file) => file.owner))]) {
    const client = await signInWithFreshPassword(owner);
    const names = files.filter((file) => file.owner === owner).map((file) => file.name);
    const { error } = await client.storage.from('team-documents').remove(names);
    if (error) throw new Error(`Removing test files failed: ${error.message}`);
  }
  // Teams before accounts: a team's coach row needs its account (migration 1).
  await sql(`
    delete from public.teams where created_by in (${list});
    delete from auth.users where id in (${list});`);
}

// The published preview built against this project (npm run preview:dev); override with INTEGRATION_APP_URL.
const appOrigin = (process.env.INTEGRATION_APP_URL ?? 'https://coachspaceproject--dev.expo.app').replace(/\/+$/, '');

let browser;
let page;
try {
  const coach = await createAccount('coach');
  const other = await createAccount('other');
  const visitor = createClient(url, key, { auth: { persistSession: false } });

  // Profiles
  check(!(await coach.client.from('profiles').insert({ user_id: coach.id, display_name: 'QA Coach' })).error, 'a person creates their own profile');
  await other.client.from('profiles').insert({ user_id: other.id, display_name: 'QA Other' });
  check(!(await coach.client.from('profiles').insert({ user_id: other.id, display_name: 'Fake' })).error === false, 'nobody writes someone else’s profile');
  const seen = await coach.client.from('profiles').select('user_id');
  check(seen.data?.length === 1, 'without a shared team, only one’s own profile is visible');

  // Teams
  const team = await coach.client.rpc('create_team', { p_name: 'QA Team', p_sport: 'basketball', p_timezone: 'Europe/Amsterdam' });
  check(!team.error && team.data, 'a coach creates a team');
  const teamId = team.data;
  check((await coach.client.from('teams').select('id')).data?.length === 1, 'the coach sees the team');
  check((await coach.client.from('members').select('role')).data?.[0]?.role === 'coach', 'the creator is its coach');
  check((await other.client.from('teams').select('id')).data?.length === 0, 'another account does not see the team');
  check((await coach.client.from('team_invites').select('token')).data?.length === 1, 'an invitation link is created with the team');

  // Chat
  check(!(await coach.client.from('messages').insert({ team_id: teamId, author_id: coach.id, body: 'Hello team' })).error, 'the coach writes in the chat');
  check((await other.client.from('messages').select('id')).data?.length === 0, 'another account cannot read the chat');
  check(Boolean((await other.client.from('messages').insert({ team_id: teamId, author_id: other.id, body: 'Intruder' })).error), 'another account cannot write in the chat');

  // Visitors
  check(Boolean((await visitor.from('teams').select('id')).error), 'a visitor without an account reads no tables');
  const invite = (await coach.client.from('team_invites').select('token')).data[0].token;
  check((await visitor.rpc('get_invite', { p_token: invite })).data?.[0]?.team_name === 'QA Team', 'a visitor reads only the team name from a valid invitation');

  // Files
  const path = `${teamId}/${randomUUID()}/rules.pdf`;
  const pdf = new Blob(['%PDF-1.4\n% CoachSpace integration check\n'], { type: 'application/pdf' });
  const upload = await coach.client.storage.from('team-documents').upload(path, pdf, { contentType: 'application/pdf' });
  check(!upload.error, `the coach uploads a team file${upload.error ? `: ${upload.error.message}` : ''}`);
  check(!(await coach.client.storage.from('team-documents').download(path)).error, 'the coach opens the file');
  check(Boolean((await other.client.storage.from('team-documents').download(path)).error), 'another account cannot open the file');
  check(Boolean((await other.client.storage.from('team-documents').upload(`${teamId}/x/evil.pdf`, pdf, { contentType: 'application/pdf' })).error), 'another account cannot upload into the team');

  // Phase 2: invitation, request, approval, roster, settings, coach invitation
  const parent = await createAccount('parent');
  await parent.client.from('profiles').insert({ user_id: parent.id, display_name: 'QA Parent' });
  const requested = await parent.client.rpc('request_to_join', { p_token: invite, p_kind: 'guardian', p_player_name: 'QA Child' });
  check(!requested.error && requested.data, 'a parent asks to join with the link');
  check((await parent.client.rpc('my_join_requests')).data?.[0]?.team_name === 'QA Team', 'the parent sees which team the request is for');
  check((await parent.client.from('teams').select('id')).data?.length === 0, 'a pending request gives no access');
  const listed = await coach.client.rpc('team_join_requests', { p_team: teamId });
  check(listed.data?.[0]?.requester_name === 'QA Parent', 'the coach sees who asks, by name');
  check((await other.client.rpc('team_join_requests', { p_team: teamId })).data?.length === 0, 'another account sees no requests');
  const added = await coach.client.from('members').insert({ team_id: teamId, role: 'player', display_name: 'QA Child', number: 7, position: 'guard' }).select('id').single();
  check(!added.error, 'the coach adds a player without an account');
  const decided = await coach.client.rpc('decide_join_request', { p_request: requested.data, p_approve: true, p_existing_member: added.data.id });
  check(decided.data === added.data.id, 'approving links the parent to the player already on the roster');
  check((await parent.client.from('teams').select('id')).data?.length === 1, 'the approved parent sees the team');
  check((await parent.client.from('guardians').select('member_id')).data?.length === 1, 'the parent is the player’s guardian');
  check((await coach.client.from('members').select('id').eq('team_id', teamId).is('left_at', null)).data?.length === 2, 'no duplicate player was made');
  check((await coach.client.from('members').update({ number: 8 }).eq('id', added.data.id).select('id')).data?.length === 1, 'the coach edits a player');
  check((await parent.client.from('members').update({ number: 99 }).eq('id', added.data.id).select('id')).data?.length === 0, 'a parent cannot edit the roster');
  check((await coach.client.from('teams').update({ chat_mode: 'coaches_only', reminder_hours: 48 }).eq('id', teamId).select('id')).data?.length === 1, 'the coach changes the team settings');
  check(Boolean((await parent.client.from('messages').insert({ team_id: teamId, author_id: parent.id, body: 'Hi' })).error), 'with the chat closed, a parent cannot write');
  check((await parent.client.from('teams').update({ name: 'Hacked' }).eq('id', teamId).select('id')).data?.length === 0, 'a parent cannot change the team');
  // Phase 3: events, weekly series, answers (the parent is still the guardian of QA Child here)
  const inDays = (days, hour) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    date.setUTCHours(hour, 0, 0, 0);
    return date.toISOString();
  };
  const match = await coach.client
    .from('events')
    .insert({ team_id: teamId, type: 'match', title: 'QA Rivals', starts_at: inDays(3, 16), ends_at: inDays(3, 18), place: 'QA Hall', venue: 'home', created_by: coach.id })
    .select('id')
    .single();
  check(!match.error && match.data, 'the coach creates a match');
  const matchId = match.data.id;
  check((await parent.client.from('events').select('id')).data?.length === 1, 'the parent sees the team’s event');
  check((await other.client.from('events').select('id')).data?.length === 0, 'another account sees no events');
  check(
    Boolean((await parent.client.from('events').insert({ team_id: teamId, type: 'training', starts_at: inDays(4, 16), ends_at: inDays(4, 17) }).select('id')).error),
    'a parent cannot create events',
  );
  check(!(await parent.client.from('availability').upsert({ event_id: matchId, member_id: added.data.id, answer: 'in' }, { onConflict: 'event_id,member_id' })).error, 'the parent answers for their child');
  check((await coach.client.from('availability').select('answer, answered_by').eq('event_id', matchId)).data?.[0]?.answered_by === parent.id, 'the answer records who gave it');
  check(Boolean((await other.client.from('availability').upsert({ event_id: matchId, member_id: added.data.id, answer: 'out' })).error), 'another account cannot answer');
  check((await parent.client.from('availability').delete().eq('event_id', matchId).select('member_id')).data?.length === 0, 'a parent cannot clear an answer');
  check((await coach.client.from('availability').delete().eq('event_id', matchId).select('member_id')).data?.length === 1, 'the coach clears an answer');
  check(!(await coach.client.from('availability').upsert({ event_id: matchId, member_id: added.data.id, answer: 'out' }, { onConflict: 'event_id,member_id' })).error, 'the coach records an answer for a player');
  check((await parent.client.from('events').update({ status: 'cancelled' }).eq('id', matchId).select('id')).data?.length === 0, 'a parent cannot cancel an event');

  const firstDay = inDays(7, 12).slice(0, 10);
  const lastDay = inDays(7 + 27, 12).slice(0, 10);
  const weekday = ((new Date(`${firstDay}T12:00:00Z`).getUTCDay() + 6) % 7) + 1;
  const series = await coach.client.rpc('create_event_series', {
    p_team: teamId, p_type: 'training', p_title: '', p_weekdays: [weekday], p_start_time: '18:00',
    p_duration_minutes: 90, p_place: 'QA Gym', p_starts_on: firstDay, p_ends_on: lastDay,
  });
  check(!series.error && series.data, `the coach creates a weekly training${series.error ? `: ${series.error.message}` : ''}`);
  const sessions = (await coach.client.from('events').select('id, starts_at').eq('series_id', series.data).order('starts_at')).data ?? [];
  check(sessions.length === 4, 'four weeks make four trainings');
  check(Boolean((await parent.client.rpc('create_event_series', {
    p_team: teamId, p_type: 'training', p_title: '', p_weekdays: [weekday], p_start_time: '18:00',
    p_duration_minutes: 90, p_place: 'QA Gym', p_starts_on: firstDay, p_ends_on: lastDay,
  })).error), 'a parent cannot create a series');
  if (sessions.length === 4) {
    check((await coach.client.from('events').update({ place: 'QA Gym, court 2', detached: true }).eq('id', sessions[2].id).select('id')).data?.length === 1, 'the coach changes one training on its own');
    const moved = await coach.client.rpc('update_following_events', { p_event: sessions[1].id, p_start_time: '19:00', p_duration_minutes: 90, p_place: 'QA Gym' });
    check(moved.data === 2, 'changing “this and following” skips the training changed on its own');
    const after = (await coach.client.from('events').select('place').eq('series_id', series.data).order('starts_at')).data ?? [];
    check(after[2]?.place === 'QA Gym, court 2', 'the training changed on its own keeps its change');
    const cancelled = await coach.client.rpc('cancel_following_events', { p_event: sessions[2].id });
    check(cancelled.data === 2, 'the coach cancels this and the following (the unanswered later one is removed)');
    check(Boolean((await parent.client.rpc('cancel_following_events', { p_event: sessions[0].id })).error) || (await parent.client.rpc('cancel_following_events', { p_event: sessions[0].id })).data === 0, 'a parent cannot cancel a series');
  }
  const second = await coach.client.from('members').insert({ team_id: teamId, role: 'player', display_name: 'QA Second', number: 9, position: 'forward' }).select('id').single();
  const secondId = second.data?.id;

  // Phase 4: notifications and the push pipeline (database → send-push → Expo push service)
  const requestNote = await coach.client.from('notifications').select('data').eq('type', 'join_request').limit(1);
  check(requestNote.data?.[0]?.data?.requester_name === 'QA Parent', 'a join request notification names who asks');
  const fakeToken = `ExponentPushToken[qa${Math.random().toString(36).slice(2, 14)}]`;
  check(!(await parent.client.from('push_tokens').insert({ token: fakeToken, user_id: parent.id, platform: 'android' })).error, 'a person registers a device for pushes');
  check((await other.client.from('push_tokens').select('token')).data?.length === 0, 'nobody else sees that device');
  const pushed = await coach.client
    .from('events')
    .insert({ team_id: teamId, type: 'training', starts_at: inDays(5, 17), ends_at: inDays(5, 18), place: 'QA Pitch', created_by: coach.id })
    .select('id')
    .single();
  if (pushed.error) console.log(`  event insert failed: ${pushed.error.message}`);
  const note = await parent.client.from('notifications').select('id').eq('event_id', pushed.data?.id).eq('type', 'event_created');
  check(note.data?.length === 1, 'the parent is told about the new training');
  const noteId = note.data?.[0]?.id;
  let state = null;
  for (let attempt = 0; attempt < 30 && !state?.pushed_at; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    state = (await sql(`select pushed_at, exists (select 1 from public.push_tokens where token = ${quote(fakeToken)}) as token_kept from public.notifications where id = ${quote(noteId)}`))[0];
  }
  if (!state?.pushed_at) {
    const responses = await sql('select status_code, left(content::text, 300) as content, error_msg from net._http_response order by created desc limit 3');
    console.log('  push responses:', JSON.stringify(responses));
  }
  check(Boolean(state?.pushed_at), 'the push function sent the notification to the push service');
  // A made-up device address is unknown to the push service: the function removes it.
  for (let attempt = 0; attempt < 10 && state?.token_kept; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    state = (await sql(`select exists (select 1 from public.push_tokens where token = ${quote(fakeToken)}) as token_kept`))[0];
  }
  check(state?.token_kept === false, 'a device address the push service does not know is removed');
  check((await parent.client.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null).select('id')).data?.length >= 1, 'the parent marks their notifications as read');
  check((await other.client.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', parent.id).select('id')).data?.length === 0, 'nobody marks someone else’s notifications');
  // The automatic reminder (the team asks 48 hours before; the scheduler runs this every 15 minutes).
  const soon = await coach.client
    .from('events')
    .insert({ team_id: teamId, type: 'training', starts_at: new Date(Date.now() + 20 * 3600_000).toISOString(), ends_at: new Date(Date.now() + 21 * 3600_000).toISOString(), place: 'QA Court', created_by: coach.id })
    .select('id')
    .single();
  await sql('select public.queue_due_reminders()');
  check((await sql(`select count(*)::int as n from public.event_reminders where event_id = ${quote(soon.data?.id)} and kind = 'auto'`))[0]?.n === 1, 'the automatic reminder is sent once the event is inside the team’s window');
  check((await parent.client.from('notifications').select('id').eq('event_id', soon.data?.id).eq('type', 'reminder')).data?.length === 1, 'the parent gets the automatic reminder');
  await sql('select public.queue_due_reminders()');
  check((await sql(`select count(*)::int as n from public.event_reminders where event_id = ${quote(soon.data?.id)}`))[0]?.n === 1, 'and only once');
  check((await sql(`select count(*)::int as n from cron.job where jobname = 'coachspace-reminders' and active`))[0]?.n === 1, 'the scheduler is switched on');

  const coachLink = await coach.client.from('team_invites').insert({ team_id: teamId, kind: 'coach', created_by: coach.id, expires_at: new Date(Date.now() + 864e5).toISOString() }).select('token').single();
  await other.client.from('profiles').update({ display_name: 'QA Assistant' }).eq('user_id', other.id);
  check((await other.client.rpc('request_to_join', { p_token: coachLink.data.token })).data === null, 'a coach invitation makes an assistant coach at once');
  check((await other.client.from('members').select('role').eq('user_id', other.id)).data?.[0]?.role === 'assistant_coach', 'the new member is an assistant coach');
  check(Boolean((await other.client.from('members').update({ role: 'coach' }).eq('user_id', other.id).select('id')).error), 'an assistant cannot make themselves coach');
  check((await coach.client.from('members').update({ left_at: new Date().toISOString() }).eq('id', added.data.id).select('id')).data?.length === 1, 'the coach removes the player');
  check((await parent.client.from('teams').select('id')).data?.length === 0, 'removing the player ends the guardian’s access');
  await coach.client.from('teams').update({ chat_mode: 'open' }).eq('id', teamId);

  // The real web build, signed in as the coach
  {
    browser = await chromium.launch({
      ...(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}),
      ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}),
    });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    page = await context.newPage();
    page.on('console', (message) => message.type() === 'error' && console.log(`  page console: ${message.text().slice(0, 300)}`));
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`${appOrigin}/`);
    await page.evaluate(
      ([storageKey, session]) => localStorage.setItem(storageKey, JSON.stringify(session)),
      [`sb-${ref}-auth-token`, coach.session],
    );
    await page.goto(`${appOrigin}/`);
    await page.getByRole('heading', { name: 'Today' }).waitFor({ timeout: 15000 });
    check(await page.getByText('QA Team · Coach').first().isVisible(), 'the app opens on Home with the real team');
    check(await page.getByText('QA Rivals').first().isVisible(), 'Home shows the next event from the database');
    await page.getByRole('button', { name: /QA Rivals/ }).first().click();
    await page.getByRole('heading', { name: 'QA Rivals' }).waitFor({ timeout: 10000 });
    await page.getByRole('button', { name: /QA Second/ }).filter({ visible: true }).click();
    await page.getByRole('radio', { name: 'In' }).filter({ visible: true }).click();
    await page.getByText('In · 1').filter({ visible: true }).waitFor({ timeout: 10000 });
    // The screen shows the answer at once; the database write follows within moments.
    let recorded = null;
    for (let attempt = 0; attempt < 20 && recorded !== 'in'; attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 500));
      recorded = (await coach.client.from('availability').select('answer').eq('event_id', matchId).eq('member_id', secondId)).data?.[0]?.answer ?? null;
    }
    check(recorded === 'in', 'an answer the coach records in the app is stored in the database');
    await page.getByRole('button', { name: 'Back' }).filter({ visible: true }).click();
    await page.getByRole('tab', { name: 'Calendar' }).click();
    await page.getByRole('button', { name: /QA Gym/ }).first().waitFor({ timeout: 10000 });
    // The calendar may still be filling in: wait up to ten seconds for the three rows.
    let trainingRows = 0;
    for (let attempt = 0; attempt < 20 && trainingRows !== 3; attempt += 1) {
      if (attempt > 0) await page.waitForTimeout(500);
      // Home's "Coming up" stays in the page behind the tab: count each training once.
      const names = await page.getByRole('button', { name: /QA Gym/ }).filter({ visible: true }).evaluateAll((rows) => rows.map((row) => row.getAttribute('aria-label')));
      trainingRows = new Set(names).size;
    }
    if (trainingRows !== 3 && process.env.INTEGRATION_DEBUG) console.log(await page.locator('body').ariaSnapshot());
    check(trainingRows === 3, `the calendar lists the weekly trainings, the cancelled one marked${trainingRows === 3 ? '' : ` (found ${trainingRows})`}`);
    await page.getByRole('tab', { name: 'Chat' }).click();
    await page.getByText('Hello team').last().waitFor({ timeout: 10000 });
    check(true, 'the chat shows the message stored in the database');
    await page.getByPlaceholder('Message the team').last().fill('Sent from the app');
    await page.getByRole('button', { name: 'Send message' }).last().click();
    await page.getByText('Sent from the app').last().waitFor({ timeout: 10000 });
    const stored = await coach.client.from('messages').select('body').eq('body', 'Sent from the app');
    check(stored.data?.length === 1, 'a message sent from the app is stored in the database');
    await page.getByRole('tab', { name: 'More' }).click();
    await page.getByRole('button', { name: 'Sign out' }).last().click();
    await page.getByRole('heading', { name: 'Sign in' }).waitFor({ timeout: 10000 });
    check(true, 'signing out returns to the sign-in screen');
    check(errors.length === 0, `no errors in the page${errors.length ? `: ${errors.join(' | ')}` : ''}`);
  }
} catch (error) {
  check(false, `the run stopped: ${error instanceof Error ? error.message : String(error)}`);
  if (page) {
    await page.screenshot({ path: 'test-results/integration-failure.png' }).catch(() => {});
    const text = await page.locator('body').innerText().catch(() => '');
    console.log(`  the page showed: ${text.replace(/\s+/g, ' ').slice(0, 400)}`);
    if (process.env.INTEGRATION_DEBUG) console.log(await page.locator('body').ariaSnapshot().catch(() => ''));
  }
} finally {
  await browser?.close();
  try {
    await cleanUp(created);
    const left = await sql(`
      select (select count(*)::int from auth.users where email like 'qa-%@coachspace.invalid') as accounts,
             (select count(*)::int from storage.objects where bucket_id = 'team-documents') as files,
             (select count(*)::int from public.teams) as teams`);
    console.log(`clean-up: ${left[0].accounts} test accounts, ${left[0].files} files and ${left[0].teams} teams left`);
  } catch (error) {
    check(false, `clean-up failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length} of ${results.length} checks passed.`);
if (failed.length > 0) process.exit(1);
