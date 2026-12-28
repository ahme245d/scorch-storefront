// Captures the review screenshots with the system Chrome, through a real
// browser session against the production build (vite preview).
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';

const BASE = process.env.SHOT_BASE ?? 'http://localhost:4173';
const OUT = process.env.SHOT_OUT ?? '/downloads/scorch-shots';
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const PORT = 4173;

const viewports = [
  { name: 'desktop', width: 1440, height: 900, deviceScaleFactor: 2, isMobile: false, hasTouch: false },
  { name: 'phone', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      /* not up yet */
    }
    await sleep(300);
  }
  throw new Error(`preview server did not start at ${url}`);
}

async function settle(page, ms = 700) {
  await page.evaluate(() => document.fonts.ready);
  await sleep(ms);
  // trigger every scroll-reveal so full-page shots are not half blank
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
  });
  await sleep(500);
}

const seedCart = `
  localStorage.setItem('scorch.cart.v1', JSON.stringify([
    { key: 'reaper-hour:reaper-150', slug: 'reaper-hour', variantId: 'reaper-150', qty: 2 },
    { key: 'smoked-salt:salt-120', slug: 'smoked-salt', variantId: 'salt-120', qty: 1 }
  ]));
  localStorage.setItem('scorch.wishlist.v1', JSON.stringify(['mango-static', 'heat-kit']));
`;

async function main() {
  await mkdir(OUT, { recursive: true });
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
    stdio: 'ignore',
    detached: false,
  });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  });

  try {
    await waitForServer(BASE);
    for (const vp of viewports) {
      const page = await browser.newPage();
      await page.setViewport(vp);
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await page.evaluateOnNewDocument(() => localStorage.clear());
      const shot = async (name, { fullPage = false } = {}) => {
        const path = `${OUT}/${name}-${vp.name}.png`;
        await page.screenshot({ path, fullPage });
        console.log('shot', path);
      };

      await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
      await settle(page);
      await shot('home', { fullPage: true });

      await page.goto(`${BASE}/shop`, { waitUntil: 'networkidle0' });
      await settle(page);
      await shot('shop', { fullPage: true });

      await page.goto(`${BASE}/product/reaper-hour`, { waitUntil: 'networkidle0' });
      await settle(page);
      await shot('product', { fullPage: true });

      // cart drawer, opened by the real quick-add button
      await page.goto(`${BASE}/shop`, { waitUntil: 'networkidle0' });
      await settle(page, 400);
      await page.evaluate(() => {
        const buttons = [...document.querySelectorAll('button[aria-label^="Add "]')];
        buttons[0]?.click();
      });
      await sleep(700);
      await shot('cart-drawer');

      await page.evaluateOnNewDocument(seedCart);
      await page.goto(`${BASE}/checkout`, { waitUntil: 'networkidle0' });
      await settle(page, 400);
      await shot('checkout', { fullPage: true });

      // fill the form and place the demo order
      await page.type('#email', 'ahmed@example.com');
      await page.type('#firstName', 'Ahmed');
      await page.type('#lastName', 'Mohamed');
      await page.type('#address', '12 Nile Street');
      await page.type('#city', 'Cairo');
      await page.type('#postalCode', '11511');
      await page.type('#cardName', 'Ahmed Mohamed');
      await page.type('#cardNumber', '4242424242424242');
      await page.type('#cardExpiry', '0929');
      await page.type('#cardCvc', '123');
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {}),
        page.click('button[type="submit"]'),
      ]);
      await sleep(1200);
      await shot('confirmation', { fullPage: true });

      await page.goto(`${BASE}/wishlist`, { waitUntil: 'networkidle0' });
      await settle(page, 400);
      await shot('wishlist', { fullPage: true });

      await page.close();
    }
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
