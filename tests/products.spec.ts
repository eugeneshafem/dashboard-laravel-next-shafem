import { expect, test, type Page } from '@playwright/test';

// «Усі товари»: фильтры, массовые действия, копия.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const row = (page: Page, code: string) =>
  (isPhone(page) ? page.locator('.mobile-card') : page.locator('tbody tr')).filter({ hasText: `Код: ${code}` });

async function bulk(page: Page, action: string) {
  await page
    .getByRole('button', { name: /^Масові дії/ })
    .filter({ visible: true })
    .first()
    .click();
  await page.getByText(action, { exact: true }).filter({ visible: true }).click();
}

test('категория в адресе, поиск и вкладки сужают список', async ({ page }) => {
  await page.goto('/products?category=round');
  await expect(page.getByText('з 14', { exact: false }).first()).toBeVisible();
  await page.goto('/products?status=draft');
  await expect(row(page, 'AQ-4102')).toBeVisible();
  await expect(row(page, 'AQ-1042')).toHaveCount(0);
});

test('акция и количество меняют выбранные товары', async ({ page }) => {
  await page.goto('/products');
  await row(page, 'AQ-3007').getByRole('checkbox').first().check();
  await bulk(page, 'Призначити акцію');
  await page.getByRole('button', { name: 'Призначити', exact: true }).click();
  await expect(page.getByText('Вкажіть знижку від 1 до 99')).toBeVisible();
  await page.getByRole('textbox', { name: 'Знижка' }).fill('10');
  await page.getByRole('button', { name: 'Призначити', exact: true }).click();
  await expect(page.getByText('Акцію призначено')).toBeVisible();
  await expect(row(page, 'AQ-3007')).toContainText(/3\s780/);

  await row(page, 'AQ-3007').getByRole('checkbox').first().check();
  await bulk(page, 'Змінити кількість');
  await page.getByText('Зменшити залишок').click();
  await page.getByRole('textbox', { name: 'Кількість' }).fill('50');
  await page.getByRole('button', { name: 'Зберегти', exact: true }).click();
  await expect(row(page, 'AQ-3007')).toContainText('Немає в наявності');
});

test('копия встаёт под исходным товаром', async ({ page }) => {
  await page.goto('/products');
  await row(page, 'AQ-3007').getByRole('checkbox').first().check();
  if (isPhone(page)) await bulk(page, 'Дублювати вибрані');
  else await page.getByRole('button', { name: 'Дублювати вибрані' }).click();
  await expect(page.getByText('Товар скопійовано')).toBeVisible();
  await expect(row(page, 'AQ-3007-1')).toContainText('копія 1');
});
