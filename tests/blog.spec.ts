import { expect, test, type Page } from '@playwright/test';

// Блог: статті та теги.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const visible = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
const posts = (page: Page) => page.locator('a[href^="/blog/"][aria-label^="Редагувати"]').filter({ visible: true });
const tick = (page: Page, name: string) =>
  page
    .getByRole('checkbox', { name: `Вибрати ${name}` })
    .filter({ visible: true })
    .check();

test('статьи: вкладки, поиск, тег, сортировка', async ({ page }) => {
  await page.goto('/blog?status=draft');
  await expect(posts(page)).toHaveCount(1);
  await page.goto('/blog?q=змішувач');
  await expect(posts(page)).toHaveCount(2);
  await page.goto('/blog?from=2027-01-01&to=2027-01-31');
  await expect(posts(page)).toHaveCount(1);
  await page.goto('/blog?dir=asc');
  await expect(posts(page).first()).toHaveAttribute('href', '/blog/1');
  await page.goto('/blog');
  await expect(async () => {
    if (isPhone(page)) {
      if (!(await page.locator('#filter-tag').isVisible())) await visible(page, 'Фільтри').click({ timeout: 1000 });
      await page.locator('#filter-tag').click({ timeout: 1000 });
    } else {
      await visible(page, /^Тег/).click({ timeout: 1000 });
      await page.getByRole('option', { name: 'Вибір сантехніки' }).click({ timeout: 1000 });
    }
  }).toPass();
  if (isPhone(page)) {
    await page.getByRole('dialog').getByText('Вибір сантехніки', { exact: true }).click();
    await visible(page, 'Застосувати').click();
  }
  await expect(page).toHaveURL(/tag=choice/);
  await expect(posts(page)).toHaveCount(6);
});

test('статьи: включение, копия и удаление', async ({ page }) => {
  await page.goto('/blog');
  const toggle = page
    .getByRole('switch', { name: 'Показувати на сайті: Скло 6 чи 8 мм: у чому різниця' })
    .filter({ visible: true });
  await expect(async () => {
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false', { timeout: 1000 });
  }).toPass();
  await expect(page.getByText('Статтю вимкнено')).toBeVisible();
  await expect(page.getByText('Вимкнені (4)')).toBeVisible();
  await tick(page, 'Скло 6 чи 8 мм: у чому різниця');
  await visible(page, isPhone(page) ? 'Дублювати' : 'Дублювати вибрані').click();
  await expect(page.getByText('Статтю скопійовано')).toBeVisible();
  await expect(page.getByText('Усі (25)')).toBeVisible();
  await visible(page, 'Видалити «Скло 6 чи 8 мм: у чому різниця, копія 1»').click();
  await expect(page.getByText('«Скло 6 чи 8 мм: у чому різниця, копія 1» зникне із сайту.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page.getByText('Статтю видалено')).toBeVisible();
  await expect(page.getByText('Усі (24)')).toBeVisible();
});

test('страница статьи: теги, языки, сохранение, копия', async ({ page }) => {
  await page.goto('/blog/23');
  await expect(page.getByLabel('Назва', { exact: true })).toHaveValue('Як вибрати душову кабіну для маленької ванної');
  const search = page.getByLabel('Знайти тег');
  await expect(async () => {
    await search.fill('');
    await search.fill('диз');
    await expect(page.locator('.category-picker li')).toHaveCount(1, { timeout: 1000 });
  }).toPass();
  await page.getByRole('checkbox', { name: 'Дизайн' }).check();
  // После прокрутки кнопки есть и в закреплённой строке
  await visible(page, /^Англійська/)
    .first()
    .click();
  await expect(page.getByLabel('Назва', { exact: true })).toHaveValue('');
  await visible(page, 'Зберегти').first().click();
  await expect(page.getByText('Статтю збережено')).toBeVisible();
  await visible(page, 'Дублювати').first().click();
  await expect(page).toHaveURL(/\/blog\/new\?copy=23/);
  await expect(page.getByLabel('Назва', { exact: true })).toHaveValue(/копія 1$/);
});

test('новая статья: без названия не сохраняется', async ({ page }) => {
  await page.goto('/blog/new');
  await expect(async () => {
    await visible(page, 'Зберегти').click();
    await expect(page.getByText('Вкажіть назву статті')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByLabel('Назва', { exact: true }).fill('Нова кабіна');
  await visible(page, 'Зберегти').click();
  await expect(page).toHaveURL(/\/blog$/);
});

test('теги: добавление, порядок, удаление', async ({ page }) => {
  await page.goto('/blog/tags');
  const rows = page.locator('.tag-row');
  await expect(async () => {
    if (isPhone(page)) await visible(page, 'Додати тег').click({ timeout: 1000 });
    const name = page.getByLabel('Назва', { exact: true }).filter({ visible: true });
    await name.fill('Монтаж', { timeout: 1000 });
    await visible(page, isPhone(page) ? 'Додати' : 'Додати тег').click({ timeout: 1000 });
    await expect(page.getByText('Такий тег уже є').filter({ visible: true })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByLabel('Назва', { exact: true }).filter({ visible: true }).fill('Сантехніка для дому');
  await visible(page, isPhone(page) ? 'Додати' : 'Додати тег').click();
  await expect(page.getByText('Тег «Сантехніка для дому» додано')).toBeVisible();
  await expect(rows).toHaveCount(15);

  await page.getByRole('button', { name: /^Змінити порядок: Ремонт ванної/ }).press('ArrowDown');
  await expect(rows.first()).toContainText('Планування');

  await visible(page, 'Видалити: Вибір сантехніки').click();
  await expect(page.getByText('Він є у 6 статтях. Статті залишаться на сайті.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(rows).toHaveCount(14);
});

test('теги: строка тянется за курсором', async ({ page }) => {
  test.skip(isPhone(page), 'мышь — только на компьютере');
  await page.goto('/blog/tags');
  const rows = page.locator('.tags-board li .tag-row');
  await expect(async () => {
    const from = (await page.getByRole('button', { name: /^Змінити порядок: Ремонт ванної/ }).boundingBox())!;
    await page.mouse.move(from.x + 5, from.y + 5);
    await page.mouse.down();
    await page.mouse.move(from.x + 5, from.y + 70, { steps: 6 });
    await page.mouse.move(from.x + 5, from.y + 112, { steps: 6 });
    await page.mouse.up();
    await expect(rows.nth(2)).toContainText('Ремонт ванної', { timeout: 1500 });
  }).toPass();
});

test('страница тега: сохранение и удаление', async ({ page }) => {
  await page.goto('/blog/tags/choice');
  await expect(async () => {
    await visible(page, 'Зберегти').click();
    await expect(page.getByText('Тег збережено').first()).toBeVisible({ timeout: 1000 });
  }).toPass();
  await visible(page, 'Видалити').click();
  await expect(page.getByText('Статті залишаться на сайті.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page).toHaveURL(/\/blog\/tags$/);
});
