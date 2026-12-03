// Dev helper: export every card of a generated HTML to PNG through the page's own
// export code (so it also tests the download path). Needs Playwright somewhere:
//   PLAYWRIGHT=/path/to/node_modules/playwright CHROME=/path/to/chrome node scripts/shots.mjs in.html outDir
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , input, outDir] = process.argv;
const pw = await import(pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.js')).href);
const { chromium } = pw.default || pw;
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(pathToFileURL(path.resolve(input)).href);
fs.mkdirSync(outDir, { recursive: true });
const n = await page.evaluate(() => window.__recap.count);
for (let i = 0; i < n; i++) {
  const b64 = await page.evaluate(async (k) => {
    const blob = await window.__recap.toPng(document.querySelectorAll('.card')[k]);
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = ''; for (const x of buf) s += String.fromCharCode(x);
    return btoa(s);
  }, i);
  fs.writeFileSync(path.join(outDir, `card-${String(i + 1).padStart(2, '0')}.png`), Buffer.from(b64, 'base64'));
}
// Splash, then the live viewer at phone, tablet and desktop sizes.
await page.screenshot({ path: path.join(outDir, 'splash-desktop.png') });
for (const [name, w, h] of [['desktop', 1440, 900], ['tablet', 820, 1180], ['phone', 390, 844]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.evaluate(() => window.__recap.show(3));
  await page.waitForTimeout(1700);
  await page.screenshot({ path: path.join(outDir, `viewer-${name}.png`) });
}
await browser.close();
console.log(JSON.stringify({ cards: n, errors }));
