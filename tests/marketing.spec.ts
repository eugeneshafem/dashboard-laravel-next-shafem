import { expect, test, type Page } from '@playwright/test';

// Маркетинг: промокоди и розсилка.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const visible = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
const promo = (page: Page) => page.locator('a[href^="/promo-codes/"]:not([href$="/new"])').filter({ visible: true });
const tick = (page: Page, name: string) =>
  page
    .getByRole('checkbox', { name: `Вибрати ${name}` })
    .filter({ visible: true })
    .check();

test('промокоды: вкладки, поиск, группа', async ({ page }) => {
  await page.goto('/promo-codes?status=off');
  await expect(promo(page)).toHaveCount(2);
  await page.goto('/promo-codes?q=winter');
  await expect(promo(page)).toHaveCount(1);
  await page.goto('/promo-codes');
  await expect(async () => {
    if (isPhone(page)) {
      await visible(page, 'Група покупців').click({ timeout: 1000 });
      await visible(page, 'Опт').click({ timeout: 1000 });
    } else {
      await visible(page, /^Група/).click({ timeout: 1000 });
      await page.getByRole('option', { name: 'Опт', exact: true }).click({ timeout: 1000 });
    }
  }).toPass();
  await expect(page).toHaveURL(/group=wholesale/);
  await expect(promo(page)).toHaveCount(2);
});

test('промокоды: включение и удаление выбранных', async ({ page }) => {
  await page.goto('/promo-codes');
  const toggle = page.getByRole('switch', { name: 'Статус WINTER10' }).filter({ visible: true });
  await expect(async () => {
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false', { timeout: 1000 });
  }).toPass();
  await expect(page.getByText('Промокод вимкнено')).toBeVisible();
  await expect(page.getByText('Вимкнені (3)')).toBeVisible();
  for (const name of ['SHOWER1000', 'AUTUMN8']) await tick(page, name);
  await visible(page, isPhone(page) ? 'Видалити' : 'Видалити (2)').click();
  await expect(page.getByText('Вибрано 2 промокоди. У старих замовленнях знижка залишиться.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page.getByText('Промокоди видалено')).toBeVisible();
  await expect(page.getByText('Усі (6)')).toBeVisible();
});

test('новый промокод: ошибки, генерация, сохранение', async ({ page }) => {
  await page.goto('/promo-codes/new');
  const code = page.getByLabel('Код', { exact: true });
  await expect(async () => {
    await code.fill('winter10');
    await expect(code).toHaveValue('WINTER10', { timeout: 1000 });
  }).toPass();
  await visible(page, 'Зберегти').click();
  await expect(page.getByText('Такий промокод уже є')).toBeVisible();
  await expect(page.getByText('Вкажіть розмір знижки')).toBeVisible();
  await visible(page, 'Згенерувати').click();
  await expect(code).toHaveValue(/^[A-Z2-9]{8}$/);
  await page.getByLabel('Розмір знижки').fill('15');
  await visible(page, 'Зберегти').click();
  await expect(page.getByText('Промокод збережено')).toBeVisible();
});

test('промокод: период двумя нажатиями в одном календаре', async ({ page }) => {
  await page.goto('/promo-codes/WINTER10');
  const from = page.getByLabel('Діє з');
  const day = (name: string) => page.getByRole('button', { name, exact: true }).filter({ visible: true });
  await expect(async () => {
    await from.click();
    await expect(day('05.01.2027')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await day('05.01.2027').click();
  await day('21.01.2027').click();
  if (isPhone(page)) await visible(page, 'Застосувати').click();
  await expect(from).toHaveText('05.01.2027');
  await expect(page.getByLabel('Діє до')).toHaveText('21.01.2027');
  // Галочка снимает дату
  await page.getByRole('checkbox', { name: 'Не встановлювати' }).last().check();
  await expect(page.getByLabel('Діє до')).toHaveText('Безстроково');
});

test('рассылка: поиск, период, сортировка', async ({ page }) => {
  await page.goto('/newsletter?from=2026-12-08&to=2026-12-24');
  await expect(page.getByText('Показано 1–10 з 38')).toBeVisible();
  await visible(page, 'Скинути все').click();
  await expect(page.getByText('Показано 1–10 з 1284')).toBeVisible();
  await page.goto('/newsletter?q=IRYNA');
  await expect(page.getByText('Показано 1–1 з 1')).toBeVisible();
  await page.goto('/newsletter?dir=asc');
  await expect(page.getByText('reader1@example.com').filter({ visible: true })).toBeVisible();
});

test('рассылка: экспорт и удаление', async ({ page }) => {
  await page.goto('/newsletter');
  await expect(async () => {
    await visible(page, 'Експорт').click();
    await expect(page.getByText('Файл завантажено').first()).toBeVisible({ timeout: 1000 });
  }).toPass();
  for (const name of ['natalia@example.com', 'yulia@example.com']) await tick(page, name);
  await visible(page, isPhone(page) ? 'Видалити' : 'Видалити (2)').click();
  await expect(page.getByText('Вибрано 2 підписники. Вони більше не отримуватимуть листи.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page.getByText('Підписників видалено')).toBeVisible();
  await expect(page.getByText('Показано 1–10 з 1282')).toBeVisible();
});
