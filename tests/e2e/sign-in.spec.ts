import { expect, test } from '@playwright/test';

// With example data the app starts signed in as the coach. Signing out shows the sign-in screens;
// there any six-digit code works and no email is sent.

test('sign out, then a new person signs in, gives a name and creates a team', async ({ page }) => {
  await page.goto('/more');
  await page.getByRole('button', { name: 'Sign out' }).click();

  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  const email = page.getByLabel('Email');
  await email.fill('not-an-email');
  await page.getByRole('button', { name: 'Send me the code' }).click();
  await expect(page.getByText('That does not look like an email address.')).toBeVisible();

  await email.fill('Iris.Kok@Example.com');
  await page.getByRole('button', { name: 'Send me the code' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await expect(page.getByText('We sent a 6-digit code to iris.kok@example.com.')).toBeVisible();
  await expect(page.getByText(/New code in \d+ s/)).toBeVisible();

  // Six digits sign in without pressing the button.
  await page.getByLabel('Code').fill('123456');

  await expect(page.getByRole('heading', { name: 'Your name' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Write your name.')).toBeVisible();
  await page.getByLabel('Name').fill('Iris Kok');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Create your team' })).toBeVisible();
  await page.getByRole('radio', { name: 'Football' }).click();
  await expect(page.getByRole('radio', { name: 'Football', checked: true })).toBeVisible();
  await page.getByLabel('Team name').fill('JO15-1');
  await page.getByRole('button', { name: 'Create team' }).click();

  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
});

test('the code screen can go back to change the email', async ({ page }) => {
  await page.goto('/more');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByLabel('Email').fill('marta@example.com');
  await page.getByRole('button', { name: 'Send me the code' }).click();
  await page.getByRole('button', { name: 'Use another email' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
