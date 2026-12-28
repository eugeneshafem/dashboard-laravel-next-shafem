import { expect, test, type Page } from '@playwright/test';

// Покупці: список, сторінка, новий покупець.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const visible = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
const edit = (page: Page) => page.locator('a[href^="/customers/"]:not([href$="/new"])').filter({ visible: true });
const choose = (page: Page, name: string) =>
  page
    .getByRole(isPhone(page) ? 'button' : 'option', { name, exact: true })
    .filter({ visible: true })
    .click();

test('покупатели: вкладки, поиск, период', async ({ page }) => {
  await page.goto('/customers?group=wholesale');
  await expect(page.getByText('Показано 1–10 з 17')).toBeVisible();
  await page.goto('/customers?q=сантех');
  await expect(edit(page)).toHaveCount(1);
  await page.goto('/customers?q=0630004510');
  await expect(edit(page)).toHaveCount(1);
  await page.goto('/customers?from=2026-12-08&to=2026-12-24');
  await expect(edit(page)).toHaveCount(1);
  await visible(page, 'Скинути все').click();
  await expect(edit(page)).toHaveCount(10);
});

test('покупатели: сортировка', async ({ page }) => {
  await page.goto('/customers');
  if (isPhone(page)) {
    await expect(async () => {
      await visible(page, 'Сортування').click({ timeout: 1000 });
      await visible(page, 'Сума: спочатку більша').click({ timeout: 1000 });
    }).toPass();
  } else await page.getByRole('link', { name: /^Сума/ }).click();
  await expect(page).toHaveURL(/sort=total/);
  await expect(edit(page).first()).toHaveAttribute('href', '/customers/28');
});

test('покупатели: смена группы у одного и у выбранных', async ({ page }) => {
  await page.goto('/customers');
  await visible(page, 'Група, Ірина Коваленко: Роздріб').click();
  await choose(page, 'Опт');
  await expect(page.getByText('Групу змінено на «Опт»')).toBeVisible();
  await expect(page.getByText('Опт (18)')).toBeVisible();
  for (const name of ['Андрій Шевчук', 'Олена Бондар'])
    await page
      .getByRole('checkbox', { name: `Вибрати ${name}` })
      .filter({ visible: true })
      .check();
  if (isPhone(page)) {
    await visible(page, 'Масові дії').last().click();
    await expect(page.getByText('Масові дії, вибрано 2')).toBeVisible();
    await visible(page, 'Змінити групу').click();
    await visible(page, 'Опт').click();
  } else {
    await visible(page, 'Масові дії (2)').click();
    await page.getByRole('menuitem', { name: 'Змінити групу' }).click();
    await page.getByRole('menuitem', { name: 'Опт', exact: true }).click();
  }
  await expect(page.getByText('Опт (20)')).toBeVisible();
  await expect(page.getByText('Роздріб (228)')).toBeVisible();
});

test('покупатели: удаление выбранных', async ({ page }) => {
  await page.goto('/customers');
  for (const name of ['Андрій Шевчук', 'Олена Бондар'])
    await page
      .getByRole('checkbox', { name: `Вибрати ${name}` })
      .filter({ visible: true })
      .check();
  await visible(page, 'Видалити').click();
  const modal = page.getByRole('dialog');
  await expect(modal).toContainText('Видалити покупців?');
  await expect(modal).toContainText(/Вибрано 2\sпокупці\. Їхні замовлення/);
  await modal.getByRole('button', { name: 'Видалити', exact: true }).click();
  await expect(page.getByText('Покупців видалено')).toBeVisible();
  await expect(page.getByText('Усі (246)')).toBeVisible();
});

test('покупатель: заказы, ошибки и сохранение', async ({ page }) => {
  await page.goto('/customers/28');
  const orders = page.locator('a[href^="/orders/"]').filter({ visible: true, hasNotText: /./ });
  await expect(orders).toHaveCount(5);
  await page.getByRole('button', { name: /Показати всі 18/ }).click();
  await expect(orders).toHaveCount(18);
  await page.getByRole('textbox', { name: 'E-mail' }).fill('viktor@');
  await page.getByRole('textbox', { name: 'Новий пароль' }).fill('test-1');
  await visible(page, 'Зберегти').click();
  await expect(page.getByText('Перевірте e-mail')).toBeVisible();
  await expect(page.getByText('Паролі не збігаються')).toBeVisible();
  await page.getByRole('textbox', { name: 'E-mail' }).fill('viktor@example.com');
  await page.getByRole('textbox', { name: 'Повторіть пароль' }).fill('test-1');
  await visible(page, 'Зберегти').click();
  await expect(page.getByText('Покупця збережено')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Новий пароль' })).toHaveValue('');
});

test('старый заказ покупателя открывается', async ({ page }) => {
  await page.goto('/customers/221');
  await page.getByRole('link', { name: 'Переглянути №10312' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/orders\/10312$/);
  await expect(page.getByText('Олена Бондар').filter({ visible: true }).first()).toBeVisible();
});

test('новый покупатель', async ({ page }) => {
  await page.goto('/customers/new');
  await expect(page.getByText('Про покупця')).toHaveCount(0);
  const name = page.getByRole('textbox', { name: 'Ім’я' });
  await expect(async () => {
    await name.fill('');
    await name.fill('Анна');
    await visible(page, 'Зберегти').click();
    await expect(page.getByText('Вкажіть телефон або e-mail')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByRole('textbox', { name: 'Телефон' }).fill('+380 67 000 11 22');
  await visible(page, 'Зберегти').click();
  await expect(page.getByText('Покупця збережено')).toBeVisible();
  await expect(page).toHaveURL(/\/customers$/);
});
