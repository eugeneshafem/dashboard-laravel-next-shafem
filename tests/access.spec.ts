import { expect, test, type Locator, type Page } from '@playwright/test';

// Доступ до адмін-панелі: пользователи, роли, права.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
const box = (page: Page, name: string) => page.getByRole('checkbox', { name, exact: true }).filter({ visible: true });
// Повтор: кнопка есть и в шапке, и в верхней плашке, которая гаснет при прокрутке
const press = (page: Page, name: string, result: Locator) =>
  expect(async () => {
    await button(page, name).first().click({ timeout: 1000 });
    await expect(result.first()).toBeVisible({ timeout: 1000 });
  }).toPass();
const open = async (page: Page, url: string) => {
  await page.goto(url);
  await page.waitForLoadState('networkidle');
};

test('доступ: роль меняется в списке, пользователь удаляется', async ({ page }) => {
  await open(page, '/access');
  await expect(button(page, 'Видалити: Євген Мальцев')).toHaveCount(0);
  // Новый администратор — тоже зелёная плашка, удалить его можно: защищён только главный
  await button(page, 'Роль, Ігор Дяченко: Менеджер').click();
  if (isPhone(page)) await page.getByRole('dialog').getByRole('button', { name: 'Адміністратор' }).click();
  else await page.getByRole('option', { name: 'Адміністратор' }).click();
  await expect(button(page, 'Роль, Ігор Дяченко: Адміністратор')).toHaveClass(/bg-accent-light/);
  await expect(button(page, 'Видалити: Ігор Дяченко')).toBeVisible();
  await button(page, 'Роль, Павло Литвин: Менеджер').click();
  if (isPhone(page)) await page.getByRole('dialog').getByRole('button', { name: 'Бухгалтер' }).click();
  else await page.getByRole('option', { name: 'Бухгалтер' }).click();
  await expect(page.getByText('Роль змінено на «Бухгалтер»').first()).toBeVisible();
  await button(page, 'Видалити: Павло Литвин').click();
  await expect(page.getByText('Павло Литвин більше не зможе увійти в панель.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page.getByText('Користувача видалено').first()).toBeVisible();
  await expect(button(page, 'Видалити: Павло Литвин')).toHaveCount(0);
});

test('доступ: занятая роль не удаляется, свободная удаляется', async ({ page }) => {
  await open(page, '/access?tab=roles');
  await button(page, 'Видалити: Контент-менеджер').click();
  await expect(page.getByText('Її має Марія Гнатюк. Спочатку дайте їй іншу роль.')).toBeVisible();
  await button(page, 'Зрозуміло').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await button(page, 'Видалити: Бухгалтер').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Видалити' }).click();
  await expect(page.getByText('Роль видалено').first()).toBeVisible();
  await expect(button(page, 'Видалити: Бухгалтер')).toHaveCount(0);
});

test('доступ: новый пользователь проверяется', async ({ page }) => {
  await open(page, '/access/new');
  await press(page, 'Зберегти', page.getByText('Вкажіть ім’я'));
  await expect(page.getByRole('alert').filter({ hasText: 'Виберіть роль', visible: true })).toHaveCount(1);
  await page.getByLabel('Ім’я').fill('Анна');
  await page.getByLabel('E-mail для входу').fill('ihor@example.com');
  await expect(page.getByText('Цей e-mail уже зайнятий')).toBeVisible();
  await page.getByLabel('E-mail для входу').fill('anna@example.com');
  await page.getByLabel('Пароль', { exact: true }).fill('short1');
  await expect(page.getByRole('alert').filter({ hasText: 'Мінімум 8 знаків' })).toBeVisible();
  await page.getByLabel('Пароль', { exact: true }).fill('test-pass-1');
  await page.getByLabel('Повторіть пароль').fill('test-pass-2');
  await expect(page.getByText('Паролі не збігаються')).toBeVisible();
  await page.getByLabel('Повторіть пароль').fill('test-pass-1');
  await expect(page.getByRole('alert').filter({ visible: true, hasText: /\S/ })).toHaveCount(1);
});

test('доступ: права связаны между собой', async ({ page }) => {
  await open(page, '/access/roles/manager');
  await expect(box(page, 'Статуси: Перегляд')).toBeChecked();
  await expect(box(page, 'Статуси: Усе')).not.toBeChecked();
  await box(page, 'Статуси: Редагування').click();
  await expect(box(page, 'Статуси: Усе')).toBeChecked();
  await box(page, 'Статуси: Перегляд').click();
  await expect(box(page, 'Статуси: Редагування')).not.toBeChecked();
  await box(page, 'Замовлення: Усе').click();
  for (const name of ['Усі замовлення', 'Пакети ТТН', 'Статуси', 'Сповіщення про замовлення'])
    await expect(box(page, `${name}: Редагування`)).toBeChecked();
  await press(page, 'Зберегти', page.getByText('Роль збережено'));
});

test('доступ: шапка таблицы прав закреплена, назад ведёт к ролям', async ({ page }) => {
  test.skip(isPhone(page), 'на телефоне права карточками');
  await open(page, '/access/roles/manager');
  const heading = page.getByRole('columnheader', { name: 'Перегляд' });
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 600);
  await expect.poll(async () => Math.round((await heading.boundingBox())!.y)).toBe(124);
  await page.getByRole('link', { name: 'Повернутися назад' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/access\?tab=roles$/);
});

test('доступ: права администратора не меняются', async ({ page }) => {
  await open(page, '/access/roles/admin');
  await expect(box(page, 'Усі замовлення: Усе')).toBeChecked();
  await expect(box(page, 'Усі замовлення: Усе')).toBeDisabled();
  await expect(button(page, 'Видалити')).toHaveCount(0);
});
