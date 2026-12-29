// Меню, шапка, состояние в адресе и общие окна.
import { expect, test } from '@playwright/test';

const isDesktop = (width = 0) => width >= 1000;

test('сайт закрыт от поисковиков', async ({ page, request }) => {
  const response = await page.goto('/orders');
  expect(response?.headers()['x-robots-tag']).toContain('noindex');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('несуществующий адрес отвечает 404', async ({ page }) => {
  expect((await page.goto('/nope'))?.status()).toBe(404);
  await expect(page.locator('main h1')).toHaveText('Сторінку не знайдено');
});

test('меню: переход без перезагрузки, активный пункт по адресу', async ({ page }) => {
  await page.goto('/orders');
  await page.evaluate(() => Object.assign(window, { isSamePage: true }));
  const open = async () => {
    if (!isDesktop(page.viewportSize()?.width)) await page.getByRole('button', { name: 'Меню', exact: true }).click();
  };
  await open();
  const width = page.viewportSize()?.width ?? 0;
  if (isDesktop(width) && width < 1460) {
    await page.getByRole('link', { name: 'Товари', exact: true }).click();
  } else {
    // Пункт с вложенными страницами раскрывается, а не открывает раздел
    const item = page.getByRole('button', { name: 'Товари', exact: true });
    const sub = page.getByRole('link', { name: 'Усі товари', exact: true });
    await expect(sub).toBeHidden();
    await item.click();
    await expect(sub).toBeVisible();
    await expect(page).toHaveURL('/orders');
    await item.click();
    await expect(sub).toBeHidden();
    await item.click();
    await sub.click();
  }
  await expect(page).toHaveURL('/products');
  await expect(page.locator('main h1')).toHaveText('Товари');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await page.evaluate(() => 'isSamePage' in window)).toBe(true);
  await open();
  await expect(page.locator('.current-menu-ancestor, dialog[open]').first()).toContainText('Товари');
});

test('меню: «Замовлення» активное, но свёрнутое, раскрытое вручную не сворачивается', async ({ page }) => {
  const width = page.viewportSize()?.width ?? 0;
  test.skip(isDesktop(width) && width < 1460, 'в узком меню нет вложенных списков');
  await page.goto('/orders');
  if (!isDesktop(width)) await page.getByRole('button', { name: 'Меню', exact: true }).click();
  const item = page.getByRole('button', { name: /^Замовлення/ }).filter({ visible: true });
  const sub = page.getByRole('link', { name: 'Статуси', exact: true });
  await expect(item).toHaveAttribute('aria-expanded', 'false');
  await expect(item).toHaveClass(/text-nav-accent/);
  await expect(sub).toBeHidden();
  await item.click();
  await sub.click();
  await expect(page).toHaveURL('/orders/statuses');
  if (isDesktop(width)) await expect(sub).toBeVisible();
});

test('ширина меню запоминается', async ({ page }) => {
  test.skip(!isDesktop(page.viewportSize()?.width), 'только ПК');
  await page.goto('/orders');
  const width = () => page.locator('.sidebar').evaluate((el) => el.clientWidth);
  const before = await width();
  await page.locator('.sidebar__toggle').click();
  const after = await width();
  expect(after).not.toBe(before);
  await page.reload();
  expect(await width()).toBe(after);
});

test('мобильное меню закрывается по Escape и возвращает фокус', async ({ page }) => {
  test.skip(isDesktop(page.viewportSize()?.width), 'только телефон');
  await page.goto('/orders');
  const button = page.getByRole('button', { name: 'Меню', exact: true });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('мобильное меню: крестик на месте бургера', async ({ page }) => {
  test.skip(isDesktop(page.viewportSize()?.width), 'только телефон');
  await page.goto('/orders');
  const button = page.getByRole('button', { name: 'Меню', exact: true });
  const before = await button.boundingBox();
  await button.click();
  const close = page.locator('dialog[open]').getByRole('button', { name: 'Закрити' });
  await expect(close).toBeVisible();
  expect(await close.boundingBox()).toEqual(before);
});

test('мобильное меню: после нажатия у крестика нет рамки, с клавиатуры есть', async ({ page }) => {
  test.skip(isDesktop(page.viewportSize()?.width), 'только телефон');
  await page.goto('/orders');
  const button = page.getByRole('button', { name: 'Меню', exact: true });
  const close = page.locator('dialog[open]').getByRole('button', { name: 'Закрити' });
  const hasFrame = () => close.evaluate((el) => el.matches(':focus-visible'));
  await button.click();
  await expect(close).toBeVisible();
  expect(await hasFrame()).toBe(false);
  await close.click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(close).toBeVisible();
  expect(await hasFrame()).toBe(true);
});

test('поиск: крестик очищает запрос, после касания клавиатура не открывается', async ({ page, hasTouch }) => {
  await page.goto('/products');
  const field = page.getByRole('searchbox').filter({ visible: true });
  const clear = page.getByRole('button', { name: 'Очистити пошук' });
  await expect(clear).toHaveCount(0);
  await expect(async () => {
    await field.fill('zzz');
    await expect(page).toHaveURL('/products?q=zzz', { timeout: 1500 });
  }).toPass();
  await expect(field).toBeFocused();
  if (hasTouch) await clear.tap();
  else await clear.click();
  await expect(field).toHaveValue('');
  if (hasTouch) await expect(field).not.toBeFocused();
  else await expect(field).toBeFocused();
  await expect(page).toHaveURL('/products');
  await expect(clear).toHaveCount(0);
});

test('фильтр, поиск и страницы хранятся в адресе', async ({ page }) => {
  test.skip(!isDesktop(page.viewportSize()?.width), 'только ПК');
  await page.goto('/ui-kit?page=2');
  await expect(page.locator('tbody tr')).toHaveCount(4);
  const filter = page.getByRole('button', { name: 'Оплата: усі' });
  await filter.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('option', { name: 'Усі', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/ui-kit?payment=paid');
  await expect(page.locator('tbody tr')).toHaveCount(5);
  await page.getByPlaceholder('№, покупець, ТТН').locator('visible=true').fill('zzz');
  await expect(page.getByText('Нічого не знайдено')).toBeVisible();
  await page.getByRole('button', { name: 'Скинути фільтри' }).click();
  await expect(page).toHaveURL('/ui-kit');
  await expect(page.locator('tbody tr')).toHaveCount(10);
});

test('период: два клика по календарю', async ({ page }) => {
  test.skip(!isDesktop(page.viewportSize()?.width), 'только ПК');
  await page.clock.setFixedTime(new Date('2026-12-26T12:00:00'));
  await page.goto('/ui-kit');
  await page.getByRole('button', { name: 'Увесь період' }).click();
  await page.getByRole('button', { name: 'Від', exact: true }).click();
  await page.getByRole('button', { name: '08.12.2026' }).click();
  await page.getByRole('button', { name: '24.12.2026' }).click();
  await expect(page.getByRole('button', { name: '27.12.2026' })).toBeDisabled();
  await page.getByRole('button', { name: 'Застосувати' }).first().click();
  await expect(page.getByRole('button', { name: '08.12 – 24.12.2026', exact: true })).toBeVisible();
});

test('редактор: размер текста не сбрасывает жирность', async ({ page }) => {
  test.skip(!isDesktop(page.viewportSize()?.width), 'только ПК');
  await page.goto('/ui-kit');
  const editor = page.locator('[contenteditable]');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.getByRole('button', { name: 'Жирний' }).click();
  await page.getByRole('button', { name: /^Розмір/ }).click();
  await page.getByRole('option', { name: '18' }).click();
  const html = await editor.innerHTML();
  expect(html).toContain('font-size: 18px');
  expect(html).toMatch(/bold|<b>/);
});
