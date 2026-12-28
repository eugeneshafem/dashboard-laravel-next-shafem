import { expect, test, type Page } from '@playwright/test';

// Характеристики, опції, бренди і фільтри: общий список и страницы записей.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const visible = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
const save = (page: Page) => visible(page, 'Зберегти').click();
const firstRow = (page: Page) => page.locator('[data-sort-id]').filter({ visible: true }).first();
const names = (page: Page) =>
  page
    .locator('[data-sort-id]')
    .filter({ visible: true })
    .evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.sortId));

const LISTS = [
  { href: '/products/attributes', first: 'Розмір', copied: 'Характеристику скопійовано', all: 10 },
  { href: '/products/options', first: 'Колір профілю', copied: 'Опцію скопійовано', all: 5 },
  { href: '/products/brands', first: 'AquaLine', copied: 'Бренд скопійовано', all: 6 },
];

for (const { href, first, copied, all } of LISTS) {
  test(`${href}: копия, удаление, поиск`, async ({ page }) => {
    await page.goto(href);
    await expect(page.getByText(`Усі (${all})`)).toBeVisible();
    await firstRow(page).getByRole('checkbox').check();
    await visible(page, isPhone(page) ? 'Дублювати' : 'Дублювати вибрані').click();
    await expect(page.getByText(copied)).toBeVisible();
    await expect(page.getByText(`Усі (${all + 1})`)).toBeVisible();
    await expect(page.getByText(`${first}, копія 1`).filter({ visible: true }).first()).toBeVisible();
    await visible(page, `Видалити «${first}, копія 1»`).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
    await expect(page.getByText(`Усі (${all})`)).toBeVisible();
    await page.getByRole('searchbox').filter({ visible: true }).fill(first.slice(0, 4));
    await expect(page.locator('[data-sort-id]').filter({ visible: true })).toHaveCount(1);
  });
}

test('порядок строк: стрелки и перетаскивание', async ({ page }) => {
  await page.goto('/products/attributes');
  const handle = () => firstRow(page).getByRole('button', { name: /^Змінити порядок/ });
  const order = async () => (await names(page)).slice(0, 2);
  await expect(async () => {
    await handle().focus();
    await page.keyboard.press('ArrowDown');
    expect(await order()).toEqual(['height', 'size']);
  }).toPass();
  const from = (await handle().boundingBox())!;
  const next = (await page.locator('[data-sort-id="size"]').filter({ visible: true }).boundingBox())!;
  // Ровно на одну строку вниз
  const down = next.height;
  const flying = page.locator('.drag-row');
  const drag = async () => {
    await page.mouse.move(from.x + 8, from.y + 8);
    await page.mouse.down();
    await page.mouse.move(from.x + 8, from.y + 14);
    const start = (await flying.boundingBox())!;
    await page.mouse.move(from.x + 38, from.y + 14 + down, { steps: 8 });
    // Копия строки едет ровно за курсором, порядок до отпускания не меняется
    const box = (await flying.boundingBox())!;
    expect(Math.abs(box.x - start.x - 30)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.y - start.y - down)).toBeLessThanOrEqual(1);
    await expect(page.locator('.drag-place')).toBeVisible();
    expect(await order()).toEqual(['height', 'size']);
  };
  await drag();
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(flying).toHaveCount(0);
  expect(await order()).toEqual(['height', 'size']);
  await drag();
  await page.mouse.up();
  await expect(flying).toHaveCount(0);
  expect(await order()).toEqual(['size', 'height']);
});

test('характеристика: тип прячет значения, новое значение, ошибка названия', async ({ page }) => {
  await page.goto('/products/attributes/glass-thickness');
  await page.getByRole('textbox', { name: 'Нове значення' }).fill('10 мм');
  await page.getByRole('button', { name: 'Додати', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Значення: 10 мм' })).toHaveValue('10 мм');
  await page.getByRole('button', { name: 'Тип', exact: true }).click();
  await page
    .getByRole(isPhone(page) ? 'button' : 'option', { name: /^Число/ })
    .filter({ visible: true })
    .click();
  await expect(page.getByRole('textbox', { name: 'Нове значення' })).toHaveCount(0);
  const name = page.getByRole('textbox', { name: 'Назва', exact: true });
  await name.fill('');
  await save(page);
  await expect(page.getByText('Вкажіть назву характеристики')).toBeVisible();
  await name.fill('Скло');
  await save(page);
  await expect(page.getByText('Характеристику збережено')).toBeVisible();
});

test('опция: код цвета проверяется, у кнопок его нет', async ({ page }) => {
  await page.goto('/products/options/profile-color');
  const code = page.getByRole('textbox', { name: 'Код кольору' });
  await code.first().fill('#12');
  await save(page);
  await expect(page.getByText('Наприклад, #C9CCCF')).toBeVisible();
  await code.first().fill('c9cccf');
  await save(page);
  await expect(page.getByText('Опцію збережено')).toBeVisible();
  await expect(code.first()).toHaveValue('#C9CCCF');
  await page.goto('/products/options/glass');
  await expect(code).toHaveCount(0);
});

test('копия открывается выключенной, с вопросом о несохранённом', async ({ page }) => {
  await page.goto('/products/brands/aqualine');
  await visible(page, 'Дублювати').click();
  await expect(page.getByText('Бренд скопійовано')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Назва', exact: true })).toHaveValue('AquaLine, копія 1');
  await expect(page.getByRole('textbox', { name: 'URL' }).filter({ visible: true })).toHaveValue('aqualine-1');
  await expect(page.getByText('На сайті не показується')).toBeVisible();
  await page.goto('/products/brands/aqualine');
  await page.getByRole('textbox', { name: 'Назва', exact: true }).fill('Aqua');
  await visible(page, 'Дублювати').click();
  await expect(page.getByText('Зберегти зміни перед копіюванням?')).toBeVisible();
});

test('число товаров бренда — как в макете', async ({ page }) => {
  await page.goto('/products/brands');
  for (const [id, count] of Object.entries({ aqualine: 62, nordbad: 41, glassero: 37, stelmax: 28, dushera: 21 })) {
    const row = page.locator(`[data-sort-id="${id}"]`).filter({ visible: true });
    await expect(row.getByText(String(count), { exact: true })).toBeVisible();
  }
});

test('логотип бренда: удалить', async ({ page }) => {
  await page.goto('/products/brands/aqualine');
  await page.getByRole('button', { name: 'Видалити логотип' }).click();
  await expect(page.getByRole('button', { name: 'Додати логотип' })).toBeVisible();
});

test('фильтры: синхронизация один раз добавляет новые', async ({ page }) => {
  await page.goto('/products/filters');
  await visible(page, 'Синхронізація').click();
  await expect(page.getByText('Додано нових: 2')).toBeVisible();
  await expect(page.getByText('Усі (12)')).toBeVisible();
  await visible(page, 'Синхронізація').click();
  await expect(page.getByText('Додано нових: 0')).toBeVisible();
  await expect(page.getByText('Усі (12)')).toBeVisible();
  await page.goto('/products/filters?source=option');
  await expect(page.locator('[data-sort-id]').filter({ visible: true })).toHaveCount(2);
  await page.goto('/products/filters?category=trays');
  await expect(page.locator('[data-sort-id]').filter({ visible: true })).toHaveCount(7);
});
