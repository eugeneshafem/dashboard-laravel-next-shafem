import { expect, test, type Page } from '@playwright/test';

// Відгуки, імпорт та журнал.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const visible = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });

test('отзыв: раскрыть, скрыть, перейти к ответу', async ({ page }) => {
  await page.goto('/products/reviews');
  const open = visible(page, isPhone(page) ? 'Показати відгук' : 'Показати відгук: Ірина Мельник').first();
  const text = page.getByText('Кабіна чудова').filter({ visible: true });
  await open.click();
  await expect(text).toBeVisible();
  await visible(page, isPhone(page) ? 'Сховати' : 'Сховати відгук: Ірина Мельник').click();
  await expect(text).toHaveCount(0);
  await open.click();
  await page.getByRole('link', { name: 'Відповісти' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/products\/reviews\/208#answer$/);
});

test('отзыв: статус меняется в списке, копия на модерации', async ({ page }) => {
  await page.goto('/products/reviews');
  await visible(page, 'Статус відгуку, Ірина Мельник: На модерації').click();
  await page
    .getByRole(isPhone(page) ? 'button' : 'option', { name: 'Схвалено', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page.getByText('Відгук схвалено')).toBeVisible();
  await expect(page.getByText('На модерації (2)')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Вибрати Ірина Мельник' }).filter({ visible: true }).check();
  await visible(page, isPhone(page) ? 'Дублювати' : 'Дублювати вибрані').click();
  await expect(page.getByText('Відгук скопійовано')).toBeVisible();
  await expect(page.getByText('На модерації (3)')).toBeVisible();
  await expect(page.getByText('Ірина Мельник, копія 1').filter({ visible: true })).toBeVisible();
});

test('отзывы: фильтр по оценке и поиск по товару', async ({ page }) => {
  const edit = page.getByRole('link', { name: /^Редагувати/ }).filter({ visible: true });
  await page.goto('/products/reviews?rating=4');
  await expect(edit).toHaveCount(2);
  await page.goto('/products/reviews?q=піддон');
  await expect(edit).toHaveCount(2);
  await page.goto('/products/reviews?status=rejected');
  await expect(edit).toHaveCount(1);
});

test('новый отзыв: ошибки, выбор товара, сохранение', async ({ page }) => {
  await page.goto('/products/reviews/new');
  await visible(page, 'Зберегти').click();
  for (const text of ['Поставте оцінку', 'Введіть текст відгуку', 'Виберіть товар', 'Вкажіть ім’я покупця'])
    await expect(page.getByRole('alert').filter({ hasText: text })).toBeVisible();
  await page.locator('.stars-field label').nth(3).click();
  await expect(page.getByRole('radio', { name: '4 з 5' })).toBeChecked();
  await page.getByRole('textbox', { name: 'Текст відгуку' }).fill('Усе добре');
  await page.getByRole('searchbox', { name: 'Знайти товар' }).fill('низький');
  await page.getByRole('button', { name: 'Піддон низький 120×80 см' }).click();
  await expect(page.getByText('Код: AQ-3012')).toBeVisible();
  await page.getByRole('textbox', { name: 'Ім’я та прізвище' }).fill('Анна');
  await visible(page, 'Зберегти').click();
  await expect(page.getByText('Відгук збережено')).toBeVisible();
  await expect(page).toHaveURL(/\/products\/reviews$/);
});

test('копия отзыва открывается с сообщением', async ({ page }) => {
  await page.goto('/products/reviews/208');
  await visible(page, 'Дублювати').click();
  await expect(page.getByText('Відгук скопійовано')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Ім’я та прізвище' })).toHaveValue('Ірина Мельник, копія 1');
});

test('импорт: файл, успех, ошибка, не тот формат', async ({ page }) => {
  await page.goto('/products/import-export');
  const input = page.locator('input[type="file"]');
  const send = page.getByRole('button', { name: 'Імпортувати' });
  await expect(send).toBeDisabled();
  const file = (name: string, content = 'x') => ({ name, mimeType: '', buffer: Buffer.from(content) });
  await expect(async () => {
    await input.setInputFiles(file('tovary-gruden.xlsx'));
    await expect(page.getByText('tovary-gruden.xlsx')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await send.click();
  await expect(page.getByText('Оновлено товарів: 182')).toBeVisible();
  await expect(send).toBeDisabled();
  await input.setInputFiles(file('empty.xlsx', ''));
  await send.click();
  await expect(page.getByText('У файлі немає колонки «Ціна»')).toBeVisible();
  await page.getByRole('button', { name: 'Прибрати файл' }).click();
  await expect(page.getByText('Файл не вибрано')).toBeVisible();
  await input.setInputFiles(file('photo.png'));
  await expect(page.getByText('Виберіть файл Excel')).toBeVisible();
});

test('журнал открывается вкладкой', async ({ page }) => {
  await page.goto('/products/import-export');
  await page.getByRole('link', { name: 'Журнал' }).click();
  await expect(page).toHaveURL(/tab=journal/);
  await expect(page.getByText('tovary-gruden-stare.xlsx').filter({ visible: true })).toBeVisible();
  await expect(page.getByText('Помилка').filter({ visible: true })).toBeVisible();
});
