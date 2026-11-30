import { expect, test, type Page } from '@playwright/test';

// Example data: Marta coaches "U16 Boys" and "U14 Girls"; Iris Kok has asked to join U16 as guardian of Bo Kok.
// Tab screens stay mounted on the web once visited: act on the last match after switching tabs.

async function signInAs(page: Page, email: string, name?: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send me the code' }).click();
  await page.getByLabel('Code').fill('123456');
  if (name) {
    await page.getByLabel('Name').fill(name);
    await page.getByRole('button', { name: 'Continue' }).click();
  }
}

/** Opens an address inside the app without reloading: a reload starts the example data again (signed in). */
async function navigate(page: Page, path: string) {
  await page.evaluate((target) => {
    window.history.pushState({}, '', target);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, path);
}

async function signOut(page: Page) {
  await navigate(page, '/more');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
}

test('a coach switches between teams', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /U16 Boys · Coach/ }).click();
  await expect(page.getByRole('radiogroup', { name: 'Your teams' })).toBeVisible();
  await page.getByRole('radio', { name: /U14 Girls/ }).click();
  await expect(page.getByRole('button', { name: /U14 Girls · Coach/ })).toBeVisible();
  await page.getByRole('tab', { name: 'Team' }).click();
  await expect(page.getByRole('heading', { name: 'U14 Girls' }).last()).toBeVisible();
  await expect(page.getByText('Sara Mulder').last()).toBeVisible();
});

test('a coach adds, edits and removes a player', async ({ page }) => {
  await page.goto('/team');
  await page.getByRole('button', { name: 'Add player' }).click();
  await expect(page.getByRole('heading', { name: 'New player' })).toBeVisible();
  // The Team screen stays in the page behind this one, with its own "Add player": press the visible one.
  const addButton = page.getByRole('button', { name: 'Add player' }).filter({ visible: true });
  await addButton.click();
  await expect(page.getByText('Write a name.')).toBeVisible();
  await page.getByLabel('Name').fill('Bram  Visser');
  await page.getByLabel('Shirt number').fill('8');
  await page.getByRole('radio', { name: 'Forward' }).click();
  await addButton.click();

  const row = page.getByRole('button', { name: /Bram Visser, #8 · Forward · no account yet/ });
  await expect(row).toBeVisible();
  await row.click();
  await expect(page.getByRole('heading', { name: 'Edit player' })).toBeVisible();
  await page.getByLabel('Shirt number').fill('18');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('button', { name: /Bram Visser, #18/ })).toBeVisible();

  await page.getByRole('button', { name: /Bram Visser, #18/ }).click();
  await page.getByRole('button', { name: 'Remove from team' }).click();
  await expect(page.getByText('Bram Visser loses access to the team now.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Remove Bram Visser' }).click();
  await expect(page.getByRole('button', { name: /Bram Visser/ })).toHaveCount(0);
});

test('a coach approves a guardian and links them to a new player', async ({ page }) => {
  await page.goto('/team');
  await page.getByRole('button', { name: /1 person asks to join/ }).click();
  await expect(page.getByText('Iris Kok')).toBeVisible();
  await expect(page.getByText('Parent or guardian of Bo Kok')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'A new player: Bo Kok', checked: true })).toBeVisible();
  await page.getByRole('group', { name: 'Iris Kok' }).getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByText('No requests right now.')).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('button', { name: /Bo Kok, guardian: Iris Kok/ })).toBeVisible();
});

test('team settings: closing the chat to players and making a new invitation link', async ({ page }) => {
  await page.goto('/more');
  await page.getByRole('button', { name: 'Team settings' }).click();
  await expect(page.getByRole('heading', { name: 'Team settings' })).toBeVisible();
  await page.getByRole('radio', { name: 'Coaches only' }).click();
  await page.getByRole('radio', { name: '48 hours before' }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Saved')).toBeVisible();
  await page.getByRole('button', { name: 'Make a new invitation link' }).click();
  await expect(page.getByText('New link made.')).toBeVisible();
});

test('a parent joins with a link: sign in, ask, wait, get approved', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await signOut(page);

  // The link before signing in shows only the team.
  await navigate(page, '/join/u16-link');
  await expect(page.getByRole('heading', { name: 'U16 Boys' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign in to join' }).click();
  await signInAs(page, 'eline.dijkstra@example.com', 'Eline Dijkstra');

  // After signing in the app comes back to the invitation.
  await expect(page.getByRole('radiogroup', { name: 'Who are you?' })).toBeVisible();
  await page.getByRole('button', { name: 'Ask to join' }).click();
  await expect(page.getByText('Write your child’s name.')).toBeVisible();
  await page.getByLabel('Your child’s first and last name').fill('Mees Dijkstra');
  await page.getByRole('button', { name: 'Ask to join' }).click();

  await expect(page.getByRole('heading', { name: 'Waiting for the coach' })).toBeVisible();
  await expect(page.getByText('You asked to join as parent or guardian of Mees Dijkstra.')).toBeVisible();

  // The coach approves.
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signInAs(page, 'marta@example.com');
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await navigate(page, '/team/requests');
  await expect(page.getByText('Eline Dijkstra')).toBeVisible();
  const card = page.getByText('Parent or guardian of Mees Dijkstra');
  await expect(card).toBeVisible();
  await page.getByRole('group', { name: 'Eline Dijkstra' }).getByRole('button', { name: 'Approve' }).click();
  // Only Eline's request is approved; Iris's stays.
  await expect(page.getByRole('group', { name: 'Iris Kok' })).toBeVisible();
  await expect(page.getByText('Parent or guardian of Mees Dijkstra')).toHaveCount(0);

  // The parent is in, as guardian.
  await signOut(page);
  await signInAs(page, 'eline.dijkstra@example.com');
  await expect(page.getByRole('button', { name: /U16 Boys · Parent or guardian/ })).toBeVisible();
});

test('a bad link says so', async ({ page }) => {
  await page.goto('/join/not-a-real-token');
  await expect(page.getByText('This invitation is no longer valid.', { exact: false })).toBeVisible();
});
