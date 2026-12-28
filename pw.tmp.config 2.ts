// Проверки страниц на ширинах макета (390, 1680) и промежуточных, плюс Safari (WebKit). Сайт — собранный (next build → next start), как его увидит заказчик.
import { defineConfig } from '@playwright/test';

const PORT = 3311; // свой порт, чтобы не столкнуться с npm run dev (3000)
const widths = [375, 390, 1000, 1200, 1450, 1680, 1920];

export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { browserName: 'chromium', headless: true, baseURL: `http://127.0.0.1:${PORT}` },
  webServer: {
    command: `npx next start -p ${PORT} -H 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    ...widths.map((w) => ({ name: `${w}px`, use: { viewport: { width: w, height: 900 } } })),
    { name: 'низкое окно ПК 1000×800', use: { viewport: { width: 1000, height: 800 } } },
    {
      name: 'Safari iPhone 390px',
      use: {
        browserName: 'webkit', launchOptions: { executablePath: process.env.WK },
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 3,
      },
    },
    {
      name: 'Safari 1680px',
      use: { browserName: 'webkit', launchOptions: { executablePath: process.env.WK }, viewport: { width: 1680, height: 900 }, deviceScaleFactor: 2 },
    },
  ],
});
