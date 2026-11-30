import { expect, test, type Page } from '@playwright/test';

// Example data: Marta coaches "U16 Boys" (signed in at start). Eva Bakker is the guardian of Daan Bakker.
// Stacked and tab screens stay mounted on the web: act on visible matches.

const visible = (page: Page, role: Parameters<Page['getByRole']>[0], name: string | RegExp) =>
  page.getByRole(role, { name }).filter({ visible: true });

async function openNewEvent(page: Page) {
  await page.goto('/calendar');
  await visible(page, 'button', 'New event').click();
  await expect(visible(page, 'heading', 'New event')).toBeVisible();
}

/** Picks a day of next month in the event form (always in the future). */
async function pickDayNextMonth(page: Page, day: number) {
  await visible(page, 'button', 'Next month').click();
  await visible(page, 'button', new RegExp(`^\\w+ ${day} `)).click();
}

test('a coach plans a match, finds it in the month view and deletes it', async ({ page }) => {
  await openNewEvent(page);
  await visible(page, 'radio', 'Match').click();
  await page.getByLabel('Opponent').fill('Riverside U16');
  await pickDayNextMonth(page, 15);
  await page.getByLabel('Starts').fill('17:00');
  await page.getByLabel('Ends').fill('18:30');
  await page.getByLabel('Place').fill('Riverside Hall');
  await visible(page, 'button', 'Create and ask the team').click();

  await expect(visible(page, 'button', /Riverside U16/)).toBeVisible();

  await visible(page, 'radio', 'Month').click();
  await visible(page, 'button', 'Next month').click();
  await visible(page, 'button', /^\w+ 15 /).click();
  await visible(page, 'button', /Riverside U16/).click();
  await expect(visible(page, 'heading', 'Riverside U16')).toBeVisible();

  await visible(page, 'button', 'Edit event').click();
  await visible(page, 'button', 'Delete event').click();
  await visible(page, 'button', 'Yes, delete it').click();
  await expect(visible(page, 'heading', 'Calendar')).toBeVisible();
  await expect(visible(page, 'button', /Riverside U16/)).toHaveCount(0);
});

test('a form with a missing opponent and a wrong time explains what to fix', async ({ page }) => {
  await openNewEvent(page);
  await visible(page, 'radio', 'Match').click();
  await page.getByLabel('Starts').fill('25:00');
  await visible(page, 'button', 'Create and ask the team').click();
  await expect(page.getByText('Write the opponent or the tournament.')).toBeVisible();
  await expect(page.getByText('Write a time like 18:00.')).toBeVisible();
});

test('a weekly training is created for four weeks and moved from one week on', async ({ page }) => {
  await openNewEvent(page);
  await pickDayNextMonth(page, 8);
  await page.getByLabel('Place').fill('Sporthal West');
  await visible(page, 'checkbox', 'Repeats every week').click();
  await visible(page, 'radio', '4 weeks').click();
  await visible(page, 'button', 'Create and ask the team').click();

  const rows = visible(page, 'button', /Sporthal West/);
  await expect(rows).toHaveCount(4);

  // Move the second one and every one after it to 19:00.
  await rows.nth(1).click();
  await visible(page, 'button', 'Edit event').click();
  await visible(page, 'radio', 'This and the following').click();
  await page.getByLabel('Starts').fill('19:00');
  await page.getByLabel('Ends').fill('20:30');
  await visible(page, 'button', 'Save').click();
  await expect(page.getByText('19:00–20:30').filter({ visible: true })).toBeVisible();
  await visible(page, 'button', 'Back').click();

  await expect(visible(page, 'button', /18:00 · Sporthal West/)).toHaveCount(1);
  await expect(visible(page, 'button', /19:00 · Sporthal West/)).toHaveCount(3);

  // Stop the series from the third week: it shows as cancelled and the unanswered fourth disappears.
  await rows.nth(2).click();
  await visible(page, 'button', 'Edit event').click();
  await visible(page, 'button', 'Cancel this and the following').click();
  await visible(page, 'button', 'Yes, cancel').click();
  await expect(page.getByText('This event was cancelled.').filter({ visible: true })).toBeVisible();
  await visible(page, 'button', 'Back').click();
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(2)).toContainText('Cancelled');
});

test('a coach cancels an event, the team sees it cancelled, and the coach restores it', async ({ page }) => {
  await page.goto('/calendar');
  await visible(page, 'button', /Delta Basket U16/).click();
  await visible(page, 'button', 'Edit event').click();
  await visible(page, 'button', 'Cancel this event').click();
  await expect(page.getByText('Everyone in the team is told it is cancelled.')).toBeVisible();
  await visible(page, 'button', 'Yes, cancel').click();

  await expect(page.getByText('This event was cancelled.')).toBeVisible();
  await visible(page, 'button', 'Back').click();
  await expect(visible(page, 'button', /Delta Basket U16/)).toContainText('Cancelled');

  await visible(page, 'button', /Delta Basket U16/).click();
  await visible(page, 'button', 'Edit event').click();
  await visible(page, 'button', 'Restore the event').click();
  await expect(page.getByText('This event was cancelled.').filter({ visible: true })).toHaveCount(0);
  await expect(visible(page, 'heading', 'Delta Basket U16')).toBeVisible();
});

test('a coach records an answer for a player and can clear it', async ({ page }) => {
  await page.goto('/calendar');
  await visible(page, 'button', /Harbour U16/).click();
  await expect(page.getByText('In · 5')).toBeVisible();

  await visible(page, 'button', /Noah Visser/).click();
  await visible(page, 'radio', 'In').click();
  await expect(page.getByText('In · 6')).toBeVisible();

  await visible(page, 'button', /Noah Visser/).click();
  await visible(page, 'radio', 'No answer').click();
  await expect(page.getByText('In · 5')).toBeVisible();
});

test('a guardian answers for their child, then changes the answer', async ({ page }) => {
  await page.goto('/more');
  await visible(page, 'button', 'Sign out').click();
  await page.getByLabel('Email').fill('eva@example.com');
  await page.getByRole('button', { name: 'Send me the code' }).click();
  await page.getByLabel('Code').fill('123456');

  await visible(page, 'button', /Harbour U16/).click();
  await expect(page.getByText('Your answer').filter({ visible: true })).toBeVisible();

  // The slide also works from the keyboard: focus its handle and press Enter.
  const handle = visible(page, 'button', "I'm in");
  await handle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/^Daan.* is in$/).filter({ visible: true })).toBeVisible();

  await visible(page, 'button', 'Change answer').click();
  await visible(page, 'button', "I can't come").click();
  await expect(page.getByText(/^Daan.* is not coming$/).filter({ visible: true })).toBeVisible();

  // With a mouse: a click on the handle does nothing; dragging it to the end answers.
  await visible(page, 'button', 'Change answer').click();
  const knob = visible(page, 'button', "I'm in");
  await knob.click();
  await expect(page.getByText(/^Daan.* is in$/).filter({ visible: true })).toHaveCount(0);
  const box = await knob.boundingBox();
  const track = await knob.locator('xpath=../../..').boundingBox();
  if (!box || !track) throw new Error('slide not laid out');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  for (let step = 1; step <= 10; step += 1) {
    await page.mouse.move(box.x + box.width / 2 + ((track.width - box.width) * step) / 10, box.y + box.height / 2);
  }
  await page.mouse.up();
  await expect(page.getByText(/^Daan.* is in$/).filter({ visible: true })).toBeVisible();

  // Guardians do not get the coach's tools.
  await expect(visible(page, 'button', 'Edit event')).toHaveCount(0);
});
