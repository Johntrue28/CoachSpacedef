import { expect, test } from '@playwright/test';

// Tab screens stay mounted on the web once visited and overlap: each test opens the screen it needs
// directly, or acts on the last (visible) match after switching tabs.

test('home shows the next event and opens it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Today' }).last()).toBeVisible();
  await expect(page.getByText('No reply').first()).toBeVisible();

  await page.getByRole('button', { name: /Harbour U16/ }).click();
  await expect(page.getByRole('heading', { name: 'Harbour U16' })).toBeVisible();

  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('tab', { name: 'Home', selected: true })).toBeVisible();
});

test('calendar lists the season by month and opens an event', async ({ page }) => {
  await page.goto('/calendar');
  await expect(page.getByRole('heading', { name: 'Calendar' })).toBeVisible();
  await page.getByRole('button', { name: /Winter Cup/ }).click();
  await expect(page.getByRole('heading', { name: 'Winter Cup' })).toBeVisible();
});

test('reminding replaces the button with the time it was sent', async ({ page }) => {
  await page.goto('/');
  const remind = page.getByRole('button', { name: /Remind \d+ player/ }).last();
  await remind.click();
  await expect(page.getByText(/Reminder sent · \d{2}:\d{2}/).last()).toBeVisible();
  await expect(remind).toBeHidden();
});

test('sending a chat message shows it and clears the field', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Chat' }).click();
  const field = page.getByPlaceholder('Message the team').last();
  await field.fill('Black kit, see you Saturday.');
  await page.getByRole('button', { name: 'Send message' }).last().click();
  await expect(page.getByText('Black kit, see you Saturday.').last()).toBeVisible();
  await expect(field).toHaveValue('');
});

test('the language changes everywhere and is remembered after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'More' }).click();
  await page.getByRole('radio', { name: 'Nederlands' }).last().click();
  await expect(page.getByRole('tab', { name: 'Agenda' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('tab', { name: 'Agenda' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Nederlands', checked: true }).last()).toBeVisible();
});
