import { expect, test } from '@playwright/test';

const isPhone = (width = 0) => width < 1000;

test('заявки: выбор, удаление, поиск и вкладки', async ({ page, viewport }) => {
  await page.goto('/requests');
  const phone = isPhone(viewport?.width);
  const row = (id: string) =>
    (phone ? page.locator('.mobile-card') : page.locator('tbody tr')).filter({ hasText: `№${id}` });
  await expect(row('252')).toBeVisible();
  for (const id of ['252', '251']) await row(id).getByRole('checkbox').click();
  await page.getByRole('button', { name: 'Видалити', exact: true }).filter({ visible: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Вибрано 2 заявки.');
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page.getByText('Заявки видалено')).toBeVisible();
  await expect(row('252')).toHaveCount(0);
  await expect(page.getByText('Показано 1–10 з 46')).toBeVisible();

  await page.getByRole('searchbox').fill('0950006208');
  await expect(row('247')).toBeVisible();
  await expect(row('250')).toHaveCount(0);
  await page.getByRole('searchbox').fill('');
  await page.getByRole('link', { name: 'В роботі' }).click();
  await expect(page).toHaveURL(/status=progress/);
  await expect(page.getByText('Показано 1–2 з 2')).toBeVisible();
});

test('заявки: смена статуса у выбранных', async ({ page, viewport }) => {
  await page.goto('/requests');
  const phone = isPhone(viewport?.width);
  const button = (name: string) => page.getByRole('button', { name, exact: true }).filter({ visible: true });
  const row = (id: string) =>
    (phone ? page.locator('.mobile-card') : page.locator('tbody tr')).filter({ hasText: `№${id}` });
  await expect(async () => {
    await button('Масові дії').first().click();
    await expect(page.getByText('Спочатку виберіть заявки').first()).toBeVisible({ timeout: 1000 });
  }).toPass();
  for (const id of ['252', '251']) await row(id).getByRole('checkbox').click();
  if (phone) {
    await button('Масові дії').last().click();
    await expect(page.getByText('Масові дії, вибрано 2')).toBeVisible();
    await button('Змінити статус').click();
    await button('Виконана').click();
  } else {
    await button('Масові дії (2)').click();
    await page.getByRole('menuitem', { name: 'Змінити статус' }).click();
    await page.getByRole('menuitem', { name: 'Виконана' }).click();
  }
  await expect(page.getByText('Статус змінено на «Виконана»')).toBeVisible();
  for (const id of ['252', '251']) {
    await expect(row(id)).toContainText('Виконана');
    await expect(row(id).getByRole('checkbox')).not.toBeChecked();
  }
});

test('заявка: статус и комментарий', async ({ page }) => {
  await page.goto('/requests/250');
  await expect(page.getByText('Є коментар')).toHaveCount(0);
  await page.getByRole('button', { name: /^Статус заявки/ }).click();
  await page.getByRole('option', { name: 'Виконана' }).click();
  await page.getByRole('button', { name: 'Зберегти' }).filter({ visible: true }).click();
  await expect(page.locator('.record-head .badge').first()).toHaveText('Виконана');
  await page.getByLabel('Коментар менеджера').fill('Передзвонити завтра');
  await page.getByRole('button', { name: 'Надіслати коментар' }).click();
  await expect(page.getByText('Передзвонити завтра')).toBeVisible();
  await expect(page.locator('.record-head')).toContainText('Є коментар');
});
