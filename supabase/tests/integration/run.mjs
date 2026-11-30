// Integration check against a hosted Supabase project (development only, never production).
//
// Creates two throwaway accounts, checks through the public API that each sees only its own data, opens the
// real web build signed in as one of them, and deletes everything it created at the end.
// Accounts are created directly in the database (with a password the script makes up and forgets), because
// email codes cannot be read by a script.
//
// Needs: SUPABASE_PROJECT_REF, EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (from
// .env.local), access to the Management API (SUPABASE_ACCESS_TOKEN, or a proxy that adds it), and a web build
// made with the Supabase data source in ./dist-supabase (npm run build:web:supabase).
// Run: NODE_USE_ENV_PROXY=1 node --env-file=.env.local supabase/tests/integration/run.mjs
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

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

const appOrigin = 'http://coachspace.test';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };

/** Answers the app's own requests from the build on disk, so only Supabase traffic goes over the network. */
async function serveBuild(context, dir) {
  await context.route(`${appOrigin}/**`, async (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    let file = join(dir, path);
    if (!extname(path)) file = existsSync(`${file}.html`) ? `${file}.html` : join(dir, 'index.html');
    try {
      await route.fulfill({ body: await readFile(file), contentType: types[extname(file)] ?? 'application/octet-stream' });
    } catch {
      await route.fulfill({ status: 404, body: '' });
    }
  });
}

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

  // The real web build, signed in as the coach
  if (existsSync('dist-supabase/index.html')) {
    browser = await chromium.launch({
      ...(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}),
      ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}),
    });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await serveBuild(context, 'dist-supabase');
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
    check(await page.getByText('QA Team · Coach').isVisible(), 'the app opens on Home with the real team');
    check(await page.getByText('No events yet').isVisible(), 'a new team shows the empty Home');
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
  } else {
    console.log('skip: no dist-supabase build, the browser part was not run');
  }
} catch (error) {
  check(false, `the run stopped: ${error instanceof Error ? error.message : String(error)}`);
  if (page) {
    await page.screenshot({ path: 'test-results/integration-failure.png' }).catch(() => {});
    const text = await page.locator('body').innerText().catch(() => '');
    console.log(`  the page showed: ${text.replace(/\s+/g, ' ').slice(0, 400)}`);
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
