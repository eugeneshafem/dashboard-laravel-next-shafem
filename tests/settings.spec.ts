import { expect, test, type Locator, type Page } from '@playwright/test';

// Загальні налаштування: вкладки, списки, ключи, теги, редиректы.
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 1000;
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
// Повтор: кнопка есть и в шапке, и в верхней плашке, которая гаснет при прокрутке
const save = (page: Page, result: Locator) =>
  expect(async () => {
    await button(page, 'Зберегти').first().click({ timeout: 1000 });
    await expect(result.first()).toBeVisible({ timeout: 1000 });
  }).toPass();
const saved = (page: Page) => page.getByText('Налаштування збережено');

test('настройки: контакты добавляются, проверяются и сохраняются', async ({ page }) => {
  await page.goto('/settings');
  await expect(async () => {
    await button(page, 'Додати телефон').click();
    await expect(page.getByLabel('Телефон', { exact: true })).not.toHaveCount(2, { timeout: 500 });
  }).toPass();
  await button(page, 'Додати e-mail').click();
  await page.getByLabel('E-mail', { exact: true }).nth(1).fill('помилка');
  await save(page, page.getByText('Перевірте e-mail'));
  await page.getByLabel('E-mail', { exact: true }).nth(1).fill('shop@example.com');
  await expect(page.getByText('Перевірте e-mail')).toHaveCount(0);
  await save(page, saved(page));
  // Пустая строка телефона не сохраняется
  await expect(page.getByLabel('Телефон', { exact: true })).toHaveCount(2);
});

test('настройки: соцсеть добавляется, логотип удаляется', async ({ page }) => {
  await page.goto('/settings');
  await page.waitForLoadState('networkidle');
  await button(page, 'Видалити: Viber').click();
  await expect(page.getByLabel('Посилання: Viber')).toHaveCount(0);
  await button(page, 'Додати соцмережу').click();
  if (isPhone(page)) await page.getByRole('dialog').getByRole('button', { name: 'Viber' }).click();
  await expect(page.getByLabel('Посилання: Viber')).toHaveValue('');
  await button(page, 'Видалити логотип').click();
  await expect(button(page, /Додати логотип/)).toBeVisible();
});

test('настройки: порядок строк меняется перетягиванием', async ({ page }) => {
  test.skip(isPhone(page), 'на телефоне у телефонов нет ручки');
  await page.goto('/settings');
  await page.waitForLoadState('networkidle');
  const handles = page.getByRole('button', { name: /^Змінити порядок: \+380/ });
  const from = (await handles.nth(0).boundingBox())!;
  await page.mouse.move(from.x + 8, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 8, from.y + 80, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByLabel('Телефон', { exact: true }).first()).toHaveValue('+380 67 000 12 34');
});

test('настройки: офисы и языки', async ({ page }) => {
  await page.goto('/settings?tab=offices');
  await page.waitForLoadState('networkidle');
  await button(page, /^Російська/)
    .first()
    .click();
  await expect(page.getByLabel('Назва офісу').first()).toHaveValue('Киев, шоурум');
  await button(page, 'Додати офіс').click();
  await page.getByLabel('Адреса').last().fill('м. Київ');
  await button(page, /^Українська/)
    .first()
    .click();
  await page.getByLabel('Адреса').last().fill('м. Київ');
  await save(page, page.getByText('Вкажіть назву офісу'));
  await page.getByLabel('Назва офісу').last().fill('Склад');
  await page.getByLabel('E-mail').last().fill('sklad');
  await save(page, page.getByText('Перевірте e-mail'));
  await page.getByLabel('E-mail').last().fill('sklad@example.com');
  await save(page, saved(page));
});

test('настройки: неверный ключ, вкладка с ошибкой открывается сама', async ({ page }) => {
  await page.goto('/settings?tab=integrations');
  await page.waitForLoadState('networkidle');
  await expect(page.getByText('Підключено', { exact: true })).toHaveCount(5);
  const key = page.getByLabel('Приватний ключ');
  await expect(key).toHaveAttribute('type', 'password');
  await key.fill('123');
  await page.getByRole('link', { name: 'Офіси' }).click();
  await expect(page.getByLabel('Назва офісу').first()).toBeVisible();
  await save(page, page.getByText('Ключ не підходить. Перевірте його в кабінеті LiqPay.'));
  await expect(page).toHaveURL(/tab=integrations/);
  await expect(page.getByText('Помилка', { exact: true })).toBeVisible();
  await key.fill('example-key-123');
  await expect(page.getByText('Помилка', { exact: true })).toHaveCount(0);
  await page.getByRole('switch', { name: 'Підключити TurboSMS' }).click();
  await save(page, page.getByText('Заповніть це поле'));
  await expect(page.getByText('Заповніть це поле')).toHaveCount(2);
});

test('настройки: тег вставляется и убирается', async ({ page }) => {
  await page.goto('/settings?tab=seo');
  await page.waitForLoadState('networkidle');
  const field = page.getByRole('group', { name: 'SEO title: Категорії' });
  await expect(field.getByRole('button', { name: /^Прибрати/ })).toHaveCount(2);
  if (isPhone(page)) {
    const area = (await field.boundingBox())!;
    await field.scrollIntoViewIfNeeded();
    const now = (await field.boundingBox())!;
    await page.mouse.click(now.x + area.width - 6, now.y + area.height / 2);
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /^Description/ })
      .click();
  } else {
    await field.getByRole('combobox').last().click({ force: true });
    await expect(field.getByRole('option')).toHaveCount(4);
    await field.getByRole('option', { name: /^Description/ }).click();
  }
  await expect(field.getByRole('button', { name: 'Прибрати Description' })).toBeVisible();
  await page.keyboard.type('тест');
  await expect(field.getByRole('combobox').last()).toHaveValue(/тест/);
  await field.getByRole('button', { name: 'Прибрати H1' }).click();
  await expect(field.getByRole('button', { name: /^Прибрати/ })).toHaveCount(2);
  await expect(field.getByRole('combobox').first()).toHaveValue(/ціни та фото/);
});

test('настройки: теги управляются клавиатурой', async ({ page }) => {
  test.skip(isPhone(page), 'на телефоне список открывается панелью');
  await page.goto('/settings?tab=seo');
  await page.waitForLoadState('networkidle');
  const field = page.getByRole('group', { name: 'SEO title: Сторінки' });
  await field.getByRole('combobox').last().focus();
  await page.keyboard.press('Backspace');
  await expect(field.getByRole('button', { name: /^Прибрати/ })).toHaveCount(1);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(field.getByRole('button', { name: /^Прибрати/ })).toHaveCount(2);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(field.getByRole('option')).toHaveCount(0);
});

test('настройки: редирект — повтор, поиск, удаление', async ({ page }) => {
  await page.goto('/settings?tab=redirects');
  await page.waitForLoadState('networkidle');
  const rows = page.locator('.redirect');
  await expect(rows).toHaveCount(6);
  await button(page, 'Додати редирект').click();
  await page.getByLabel('Поточне посилання').last().fill('https://example.com/ua/dostavka/');
  await expect(page.getByText('Для цього посилання редирект уже є')).toBeVisible();
  await save(page, page.getByText('Вкажіть посилання'));
  await button(page, 'Видалити редирект: https://example.com/ua/dostavka/').click();
  await expect(rows).toHaveCount(6);
  await page.getByRole('searchbox', { name: 'Знайти посилання' }).fill('blog');
  await expect(rows).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Знайти посилання' }).fill('немає');
  await expect(page.getByText('Нічого не знайдено')).toBeVisible();
});

test('настройки: вкладки не прыгают при переключении', async ({ page }) => {
  await page.goto('/settings');
  await page.waitForLoadState('networkidle');
  const tabs = page.getByRole('navigation', { name: 'Розділи налаштувань' }).getByRole('link');
  const places = () =>
    tabs.evaluateAll((all) =>
      all.map((tab) => JSON.stringify(tab.getBoundingClientRect()) + getComputedStyle(tab).fontWeight),
    );
  const before = await places();
  for (const name of ['SEO', 'Інтеграції', 'Інше']) {
    await tabs.filter({ hasText: name }).click();
    await expect(tabs.filter({ hasText: name })).toHaveAttribute('aria-current', 'true');
    expect(await places()).toEqual(before);
  }
});
