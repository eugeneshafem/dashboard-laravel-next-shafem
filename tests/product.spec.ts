import { expect, test, type Page } from '@playwright/test';

// «Сторінка товару»: сохранение, копия, характеристики, опции, супутні товари.
const PAGE = '/products/AQ-1042';
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
/** Видимая и доступная кнопка: закреплённая шапка до прокрутки спрятана. */
const press = (page: Page, name: string | RegExp, exact = true) =>
  page.getByRole('button', { name, exact }).filter({ visible: true }).first().click();
const rows = (page: Page, title: string) =>
  page
    .locator('section, .card')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    .locator('[data-sort-id]')
    .filter({ visible: true });

test('ошибки полей, затем сохранение', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('textbox', { name: 'Назва', exact: true }).fill('');
  await press(page, 'Зберегти');
  await expect(page.getByText('Вкажіть назву товару')).toBeVisible();
  await page.getByRole('textbox', { name: 'Назва', exact: true }).fill('Нова назва');
  await press(page, 'Зберегти');
  await expect(page.getByText('Товар збережено')).toBeVisible();
});

test('несохранённые изменения перед копированием', async ({ page }) => {
  // Под нагрузкой поле заполняется раньше, чем страница начинает его слушать
  await expect(async () => {
    await page.goto(PAGE);
    await page.getByRole('textbox', { name: 'Назва', exact: true }).fill('Нова назва');
    await press(page, 'Дублювати товар');
    await expect(page.getByText('Зберегти зміни перед копіюванням?')).toBeVisible({ timeout: 2000 });
  }).toPass();
  await press(page, 'Не зберігати');
  await expect(page).toHaveURL(/new\?copy=AQ-1042/);
  await expect(page.getByRole('textbox', { name: 'Код товару' })).toHaveValue('AQ-1042-1');
  await expect(page.getByText('Товар скопійовано')).toBeVisible();
});

test('характеристика с новым значением', async ({ page }) => {
  await page.goto(PAGE);
  await expect(rows(page, 'Характеристики')).toHaveCount(6);
  await press(page, 'Додати характеристику');
  if (!isPhone(page)) await press(page, /^Характеристика: /, false);
  await press(page, 'Матеріал');
  if (!isPhone(page)) await press(page, /^Матеріал: /, false);
  await press(page, 'Додати нове значення');
  await page.getByRole('textbox', { name: 'Нове значення' }).filter({ visible: true }).fill('Скло');
  await page.keyboard.press('Enter');
  await expect(rows(page, 'Характеристики')).toHaveCount(7);
  await expect(page.getByRole('button', { name: 'Матеріал: Скло' }).filter({ visible: true })).toBeVisible();
});

test('два значения опции и порядок строк', async ({ page }) => {
  await page.goto(PAGE);
  await press(page, 'Додати опцію');
  if (!isPhone(page)) await press(page, /^Опція: /, false);
  await press(page, 'Розмір піддона');
  if (!isPhone(page)) await press(page, /^Розмір піддона: /, false);
  for (const name of ['80 × 80', '90 × 90'])
    await page.getByRole('checkbox', { name, exact: true }).filter({ visible: true }).click();
  await press(page, 'Додати вибрані (2)');
  await expect(rows(page, 'Опції')).toHaveCount(6);

  const first = rows(page, 'Характеристики').first();
  await expect(first).toContainText('Розмір');
  await first.getByRole('button', { name: /^Змінити порядок/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(first).toContainText('Висота');
});

test('строку можно перетащить', async ({ page }) => {
  await page.goto(PAGE);
  const list = rows(page, 'Характеристики');
  await list.first().scrollIntoViewIfNeeded();
  const from = (await list.first().getByRole('button').first().boundingBox())!;
  const to = (await list.nth(2).boundingBox())!;
  await page.mouse.move(from.x + 4, from.y + 4);
  await page.mouse.down();
  await page.mouse.move(from.x + 4, to.y + to.height - 4, { steps: 12 });
  await page.mouse.up();
  await expect(list.nth(2)).toContainText('Розмір');
});

test('супутні товари и главная категория', async ({ page }) => {
  await page.goto(PAGE);
  if (isPhone(page)) await press(page, 'Додати товар');
  await press(page, 'Додати: Душові двері розсувні 100 см');
  if (isPhone(page)) await press(page, 'Готово (4)');
  await expect(rows(page, 'Супутні товари')).toHaveCount(4);
  await press(page, 'Зробити головною');
  await expect(page.locator('li').filter({ hasText: 'Квадратні' }).last()).toContainText('Головна');
});
