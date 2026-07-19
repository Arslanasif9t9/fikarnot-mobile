// Screenshots the Expo web preview at phone size.
//
//   node scratchpad/shoot.js <route> <out.png> [lang]
//
// Needs `npx expo start --web --port 8081` running. Chrome is driven over the
// DevTools protocol via puppeteer-core (no bundled Chromium download).

const puppeteer = require('puppeteer-core');

const CHROME =
  process.env.CHROME_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.EXPO_WEB_URL || 'http://localhost:8081';

// Routes are passed WITHOUT a leading slash ("orders", "" for home): Git Bash
// rewrites a bare "/" argument into a Windows path before node ever sees it.
const rawRoute = process.argv[2] || '';
const route = '/' + rawRoute.replace(/^\/+/, '');
const out = process.argv[3] || 'shot.png';
const lang = process.argv[4] || null;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  // Pixel 7-ish viewport: the layout is built for a ~390pt phone.
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });

  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  if (lang) {
    // Seed the persisted settings store before the app boots so the first
    // paint is already in the requested language (no flash, no reload).
    await page.evaluateOnNewDocument((l) => {
      window.localStorage.setItem(
        'fikarnot-settings',
        JSON.stringify({ state: { language: l, themePref: 'system' }, version: 0 }),
      );
    }, lang);
  }

  await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 120000 });
  // Metro serves the shell first; give the app a beat to hydrate and fetch.
  await new Promise((r) => setTimeout(r, 3500));
  await page.screenshot({ path: out });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );

  console.log(JSON.stringify({ route, out, lang, overflow, errors }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
