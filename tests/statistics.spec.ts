import { expect, test, type Page } from '@playwright/test';

// Статистика; общие вкладки и чекбоксы.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const seen = (page: Page, text: string) => page.getByText(text, { exact: true }).filter({ visible: true }).first();

test('статистика: 7 дней по умолчанию, 30 дней и свои даты', async ({ page }) => {
  await page.goto('/statistics');
  await expect(page.locator('.chart-bar')).toHaveCount(7);
  await expect(seen(page, '180\u00A0860\u00A0₴')).toBeVisible();
  await expect(seen(page, '20\u00A0096\u00A0₴')).toBeVisible();
  await page.goto('/statistics?period=30');
  await expect(page.locator('.chart-bar')).toHaveCount(30);
  await expect(seen(page, '700\u00A0810\u00A0₴')).toBeVisible();
  await page.goto('/statistics?from=2020-01-01&to=2020-01-05');
  await expect(page.getByText('За цей період даних немає')).toBeVisible();
});

test('статистика: выбор периода, все дни, подсказка графика', async ({ page }) => {
  await page.goto('/statistics');
  await expect(async () => {
    if (isPhone(page)) {
      await page.getByRole('button', { name: 'Останні 7 днів' }).filter({ visible: true }).click({ timeout: 1000 });
      await page.getByRole('button', { name: '30 днів', exact: true }).click({ timeout: 1000 });
      await page.getByRole('button', { name: 'Застосувати' }).click({ timeout: 1000 });
    } else {
      await page.getByRole('button', { name: 'Останні 7 днів' }).filter({ visible: true }).click({ timeout: 1000 });
      await page.getByRole('option', { name: 'Останні 30 днів' }).click({ timeout: 1000 });
    }
    await expect(page).toHaveURL(/period=30/, { timeout: 1000 });
  }).toPass();
  await page.getByRole('button', { name: 'Показати всі 30 днів' }).click();
  await expect(page.getByRole('button', { name: 'Згорнути', exact: true })).toBeVisible();
  const bar = page.locator('.chart-bar').nth(17);
  if (isPhone(page)) await bar.click();
  else await bar.hover();
  await expect(page.locator('.chart-hint')).toContainText('52\u00A0300\u00A0₴');
  await expect(page.locator('.chart-hint')).toContainText('Замовлень: 3');
});

test('вкладки страницы переключаются без запроса на сервер', async ({ page }) => {
  await page.goto('/pages/home');
  await page.waitForLoadState('networkidle');
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/pages/home')) requests.push(request.url());
  });
  await page.getByRole('link', { name: 'Переваги' }).click();
  await expect(page.locator('.advantage')).toHaveCount(4);
  await expect(page).toHaveURL(/tab=advantages/);
  expect(requests).toEqual([]);
  await page.goBack();
  await expect(page.getByLabel('Назва', { exact: true })).toBeVisible();
});

test('чекбоксы: курсор и вся ячейка таблицы', async ({ page }) => {
  await page.goto('/pages');
  const box = page.getByRole('checkbox', { name: 'Вибрати Контакти' }).filter({ visible: true });
  await expect(box).toHaveCSS('cursor', 'pointer');
  await page.waitForLoadState('networkidle');
  await box.scrollIntoViewIfNeeded();
  const area = (await box.boundingBox())!;
  // На ПК — почти у края строки, на телефоне — за краем квадрата
  await page.mouse.click(area.x - 8, area.y - (isPhone(page) ? 8 : 16));
  await expect(box).toBeChecked();
});

test('вкладки статусов меняют таблицу и кнопку', async ({ page }) => {
  await page.goto('/orders/statuses');
  await expect(seen(page, 'Відправлено')).toBeVisible();
  await page.getByRole('link', { name: 'Оплата', exact: true }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/kind=payment/);
  await expect(seen(page, 'Оплачено')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Додати статус' }).filter({ visible: true }).first()).toHaveAttribute(
    'href',
    '/orders/statuses/new?kind=payment',
  );
  await page.locator('.url-tabs').getByRole('link', { name: 'ТТН' }).click();
  await expect(seen(page, 'Оплачено')).toBeHidden();
  await expect(page.getByRole('link', { name: 'Додати статус' }).filter({ visible: true })).toHaveCount(0);
});
