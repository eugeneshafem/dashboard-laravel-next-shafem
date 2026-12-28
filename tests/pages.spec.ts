// Общие проверки каждой страницы на каждой ширине из playwright.config.ts.
import { test, expect, type Page, type ElementHandle } from '@playwright/test';
import { ROUTES } from './routes';

async function open(page: Page, route: string) {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(`JS: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('requestfailed', (r) => {
    if (r.url().startsWith('http://127.0.0.1')) problems.push(`не загрузился: ${r.url()}`);
  });
  await page.goto(route, { waitUntil: 'load' });
  // прокрутка до конца — подгружаются lazy-картинки и появления при прокрутке
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('load');
  return problems;
}

for (const route of ROUTES) {
  test.describe(route, () => {
    test('нет ошибок JS и гидрации, всё загрузилось; один h1', async ({ page }) => {
      const problems = await open(page, route);
      expect(problems, problems.join('\n')).toEqual([]);
      // Пустая заглушка страницы — без h1; как только в main есть содержимое, h1 ровно один.
      const hasContent = await page.locator('main > *').count();
      if (hasContent) await expect(page.locator('main h1')).toHaveCount(1);
    });

    test('нет горизонтального скролла', async ({ page }) => {
      await open(page, route);
      const overflow = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll('body *')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            if (!r.width || getComputedStyle(el).position === 'fixed') return false;
            if (el.closest('.swiper')) return false; // слайдеры на мобильном выглядывают за край — так задумано
            for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
              if (getComputedStyle(p).overflowX !== 'visible') return false;
            }
            return r.right > vw + 1;
          })
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
        return { scroll: document.documentElement.scrollWidth - vw, wide };
      });
      expect(
        overflow.scroll,
        `страница шире экрана на ${overflow.scroll}px: ${overflow.wide.join(', ')}`,
      ).toBeLessThanOrEqual(0);
      expect(overflow.wide, `элементы за правым краем: ${overflow.wide.join(', ')}`).toEqual([]);
    });

    test('наведение без мерцания: нет плавной смены background-color / box-shadow', async ({ page, isMobile }) => {
      test.skip(!!isMobile, 'hover только на ПК');
      const vw = page.viewportSize()?.width ?? 0;
      test.skip(vw < 1000, 'hover только на ПК (lg)');
      await open(page, route);
      const targets = page.locator('main a:visible, main button:visible, header a:visible, header button:visible');
      // Список фиксируем сразу: при наведении страница прокручивается, и часть кнопок (плавающая шапка) исчезает
      const elements = ((await targets.elementHandles()) as ElementHandle<HTMLElement>[]).slice(0, 40);
      const bad: string[] = [];
      for (const el of elements) {
        await el.hover({ timeout: 2000 }).catch(() => null);
        const props = await el.evaluate((node) =>
          node
            .getAnimations({ subtree: true })
            .map((a) => (a as CSSTransition).transitionProperty)
            .filter((p) => p === 'background-color' || p === 'box-shadow'),
        );
        if (props.length) bad.push(`${await el.evaluate((n) => n.outerHTML.slice(0, 80))} → ${props.join(', ')}`);
      }
      expect(bad, `заливку и тень проявлять слоем через opacity (§3.7):\n${bad.join('\n')}`).toEqual([]);
    });
  });
}
