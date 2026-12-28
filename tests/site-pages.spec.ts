import { expect, test, type Page } from '@playwright/test';

// Сторінки: список, «Головна» и обычная страница.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const visible = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
const pages = (page: Page) => page.locator('a[href^="/pages/"][aria-label^="Редагувати"]').filter({ visible: true });
const box = (page: Page, name: string) =>
  page.getByRole('checkbox', { name: `Вибрати ${name}` }).filter({ visible: true });
const blocks = (page: Page) => page.locator('.sortable-blocks > ul > li');

/** Кнопка из шапки страницы. В закреплённой строке есть такая же, она гаснет 200 мс, поэтому нажатие повторяется. */
const press = (page: Page, name: string, check: () => Promise<void>) =>
  expect(async () => {
    await visible(page, name).first().click({ timeout: 1000 });
    await check();
  }).toPass();

test('страницы: вкладки, поиск, сортировка', async ({ page }) => {
  await page.goto('/pages?status=draft');
  await expect(pages(page)).toHaveCount(1);
  await page.goto('/pages?q=dostavka');
  await expect(pages(page)).toHaveCount(1);
  await page.goto('/pages?q=немає');
  await expect(visible(page, 'Скинути фільтри')).toBeVisible();
  await page.goto('/pages?dir=asc');
  await expect(pages(page).first()).toHaveAttribute('href', '/pages/vacancies');
});

test('страницы: «Головну» нельзя выбрать и удалить, остальные копируются и удаляются', async ({ page }) => {
  await page.goto('/pages');
  await expect(box(page, 'Головна')).toHaveCount(0);
  await expect(visible(page, 'Видалити «Головна»')).toHaveCount(0);
  const toggle = page.getByRole('switch', { name: 'Показувати на сайті: Гарантія' }).filter({ visible: true });
  await expect(async () => {
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false', { timeout: 1000 });
  }).toPass();
  await expect(page.getByText('Сторінку вимкнено')).toBeVisible();
  await box(page, 'Гарантія').check();
  await visible(page, isPhone(page) ? 'Дублювати' : 'Дублювати вибрані').click();
  await expect(page.getByText('Сторінку скопійовано')).toBeVisible();
  await expect(page.getByText('Усі (11)')).toBeVisible();
  await visible(page, 'Видалити «Вакансії»').click();
  await expect(page.getByText('«Вакансії» зникне із сайту. Посилання на неї перестануть працювати.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page.getByText('Сторінку видалено')).toBeVisible();
  await expect(page.getByText('Усі (10)')).toBeVisible();
});

test('«Головна»: слайды открываются по одному, данные сохраняются между вкладками', async ({ page }) => {
  await page.goto('/pages/home?tab=banner');
  const title = page.getByLabel('Заголовок', { exact: true });
  await expect(async () => {
    await visible(page, 'Розгорнути: Безкоштовна доставка від 10 000 ₴').click({ timeout: 1000 });
    await expect(title).toHaveValue('Безкоштовна доставка від 10 000 ₴', { timeout: 1000 });
  }).toPass();
  await expect(title).toHaveCount(1);
  await title.fill('Літні знижки');
  await visible(page, 'Додати слайд').click();
  await expect(blocks(page)).toHaveCount(3);
  await expect(title).toHaveValue('');
  await page.getByRole('link', { name: 'Переваги' }).click();
  await expect(page.locator('.advantage')).toHaveCount(4);
  await visible(page, 'Додати перевагу').click();
  await expect(page.locator('.advantage')).toHaveCount(5);
  await page.getByRole('link', { name: 'Банер' }).click();
  await expect(blocks(page).nth(1)).toContainText('Літні знижки');
  await expect(visible(page, 'Видалити')).toHaveCount(0);
  await press(page, 'Зберегти', () =>
    expect(page.getByText('Сторінку збережено').first()).toBeVisible({ timeout: 1000 }),
  );
});

test('«Головна»: открытый слайд перетягивается и открывается снова', async ({ page }) => {
  test.skip(isPhone(page), 'мышь — только на компьютере');
  await page.goto('/pages/home?tab=banner');
  await expect(async () => {
    const handle = page.getByRole('button', { name: /^Змінити порядок: Душові кабіни/ });
    const from = (await handle.boundingBox())!;
    await page.mouse.move(from.x + 5, from.y + 5);
    await page.mouse.down();
    await page.mouse.move(from.x + 5, from.y + 50, { steps: 6 });
    await page.mouse.move(from.x + 5, from.y + 85, { steps: 6 });
    await page.mouse.up();
    await expect(blocks(page).nth(1)).toContainText('Душові кабіни', { timeout: 1500 });
  }).toPass();
  await expect(page.getByLabel('Заголовок', { exact: true })).toHaveValue('Душові кабіни зі знижкою до 15 %');
});

test('«Головна»: фото компании добавляются и удаляются', async ({ page }) => {
  await page.goto('/pages/home?tab=about');
  const photos = page.locator('.photo-tiles img');
  await expect(photos).toHaveCount(3);
  await expect(async () => {
    await visible(page, 'Видалити фото 3').click({ timeout: 1000 });
    await expect(photos).toHaveCount(2, { timeout: 1000 });
  }).toPass();
});

test('новая страница: ошибка названия возвращает на первую вкладку', async ({ page }) => {
  await page.goto('/pages/new?tab=seo');
  await expect(async () => {
    await visible(page, 'Зберегти').first().click();
    await expect(page.getByText('Вкажіть назву сторінки')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByLabel('Назва', { exact: true }).fill('Гарантія на скло');
  await visible(page, 'Зберегти').first().click();
  await expect(page).toHaveURL(/\/pages$/);
});

test('обычная страница: кнопки, копия, удаление', async ({ page }) => {
  await page.goto('/pages/delivery');
  const links = page.locator('.buttons-field li').filter({ visible: true });
  await expect(async () => {
    await visible(page, 'Додати кнопку').click();
    await expect(links).not.toHaveCount(1, { timeout: 1000 });
  }).toPass();
  // С несохранёнными правками копия сначала предлагает сохранить их
  await press(page, 'Зберегти', () =>
    expect(page.getByText('Сторінку збережено').first()).toBeVisible({ timeout: 1000 }),
  );
  await press(page, 'Дублювати', () => expect(page).toHaveURL(/\/pages\/new\?copy=delivery/, { timeout: 3000 }));
  await expect(page.getByLabel('Назва', { exact: true })).toHaveValue(/копія 1$/);
  await page.goto('/pages/vacancies');
  await expect(async () => {
    await visible(page, 'Видалити').first().click({ timeout: 1000 });
    await expect(page.getByText('Видалити сторінку?')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page).toHaveURL(/\/pages$/);
});
