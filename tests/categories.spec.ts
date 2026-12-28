import { expect, test, type Page } from '@playwright/test';

// «Категорії»: добавление, порядок, вложенность, удаление, страница категории.
const LIST = '/products/categories';
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const row = (page: Page, id: string) => page.locator(`[data-tree-id="${id}"]`);
const order = (page: Page) =>
  page.locator('[data-tree-id]').evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.treeId));

test('новая категория встаёт внутрь выбранной', async ({ page }) => {
  await page.goto(LIST);
  if (isPhone(page)) await page.getByRole('button', { name: 'Додати категорію' }).filter({ visible: true }).click();
  // На телефоне форма в нижней панели, на ПК — в карточке слева
  const form = isPhone(page) ? page.getByRole('dialog') : page.locator('form');
  const add = form.getByRole('button', { name: /^Додати( категорію)?$/ });
  await add.click();
  await expect(page.getByText('Вкажіть назву категорії').filter({ visible: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Назва' }).filter({ visible: true }).fill('Кутові');
  await page
    .getByRole('button', { name: /Батьківська категорія|Немає/ })
    .filter({ visible: true })
    .click();
  await page.getByRole('option', { name: 'Душові двері' }).click();
  await add.click();
  await expect(page.getByText('Категорію «Кутові» додано')).toBeVisible();
  await expect(page.getByText('Усі (15)')).toBeVisible();
  const ids = await order(page);
  expect(ids[ids.indexOf('hinged') + 1]).toMatch(/^new-/);
});

test('перетаскивание вправо делает подкатегорию', async ({ page }) => {
  await page.goto(LIST);
  const handle = row(page, 'trays').getByRole('button', { name: /^Змінити порядок/ });
  await handle.scrollIntoViewIfNeeded();
  // Повтор: под нагрузкой нажатие может прийти раньше, чем страница оживёт
  await expect(async () => {
    await page.mouse.up();
    const box = (await handle.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + (isPhone(page) ? 16 : 36), y - 3, { steps: 8 });
    await expect(page.getByText('Стане підкатегорією «Душові двері»')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.mouse.up();
  await expect(row(page, 'trays')).not.toHaveCSS('margin-left', '0px');
});

test('порядок и вложенность стрелками', async ({ page }) => {
  await page.goto(LIST);
  const handle = () => row(page, 'trays').getByRole('button', { name: /^Змінити порядок/ });
  await handle().focus();
  await page.keyboard.press('ArrowUp');
  expect((await order(page)).slice(6, 8)).toEqual(['trays', 'doors']);
  await handle().focus();
  await page.keyboard.press('ArrowRight');
  await expect(row(page, 'trays')).not.toHaveCSS('margin-left', '0px');
});

test('удаление поднимает подкатегории, вкладка показывает вимкнені', async ({ page }) => {
  await page.goto(LIST);
  await page.getByRole('button', { name: 'Видалити: Душові двері' }).click();
  await expect(page.getByText('У ній 28 товарів і 2 підкатегорії.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Видалити', exact: true }).click();
  await expect(row(page, 'doors')).toHaveCount(0);
  await expect(row(page, 'sliding')).toHaveCSS('margin-left', '0px');
  await page.getByRole('link', { name: 'Вимкнені (1)' }).click();
  await expect(page.locator('[data-tree-id]')).toHaveCount(1);
});

test('страница категории: ошибка и сохранение', async ({ page }) => {
  await page.goto(`${LIST}/cabins`);
  const name = page.getByRole('textbox', { name: 'Назва', exact: true });
  const save = page.getByRole('button', { name: 'Зберегти', exact: true }).filter({ visible: true });
  await name.fill('');
  await save.click();
  await expect(page.getByText('Вкажіть назву категорії')).toBeVisible();
  await name.fill('Кабіни');
  await save.click();
  await expect(page.getByText('Категорію збережено')).toBeVisible();
});
