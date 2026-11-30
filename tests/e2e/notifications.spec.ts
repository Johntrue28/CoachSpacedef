import { expect, test, type Page } from '@playwright/test';

// Example data: Marta (coach of two teams, so titles name the team) has an unread join request; Eva (guardian of Daan) has a reminder and a change.

const visible = (page: Page, role: Parameters<Page['getByRole']>[0], name: string | RegExp) =>
  page.getByRole(role, { name }).filter({ visible: true });

test('the bell shows unread notifications, and the list opens what they are about', async ({ page }) => {
  await page.goto('/');
  await visible(page, 'button', 'Notifications, 1 new').click();
  await expect(visible(page, 'heading', 'Notifications')).toBeVisible();
  const request = visible(page, 'button', /^New, U16 Boys · Request to join, Bo Kok's parent asks to join/);
  await expect(request).toBeVisible();

  await request.click();
  await expect(visible(page, 'heading', 'Join requests')).toBeVisible();
  await visible(page, 'button', 'Back').click();

  // Opening the list marked everything as read: the dot is gone.
  await visible(page, 'button', 'Back').click();
  await expect(visible(page, 'button', 'Notifications')).toBeVisible();
});

test('a guardian is asked about their child and lands on the event', async ({ page }) => {
  await page.goto('/more');
  await visible(page, 'button', 'Sign out').click();
  await page.getByLabel('Email').fill('eva@example.com');
  await page.getByRole('button', { name: 'Send me the code' }).click();
  await page.getByLabel('Code').fill('123456');

  await visible(page, 'button', 'Notifications, 2 new').click();
  await expect(page.getByText(/^Changed: Harbour U16 on \w+ \d+ \w+ now starts at 10:30$/)).toBeVisible();
  await visible(page, 'button', /Is Daan coming\? Harbour U16/).click();
  await expect(visible(page, 'heading', 'Harbour U16')).toBeVisible();
  await expect(page.getByText('Your answer').filter({ visible: true })).toBeVisible();
});

test('notifications follow the interface language', async ({ page }) => {
  await page.goto('/more');
  await visible(page, 'radio', 'Español').click();
  await page.getByRole('tab', { name: 'Inicio' }).click();
  await visible(page, 'button', 'Avisos, 1 nuevo').click();
  await expect(page.getByText('El padre o la madre de Bo Kok pide unirse')).toBeVisible();
});
