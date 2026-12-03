// Dev helper: records the full experience (splash → boot → cards) as a video for the README.
//   PLAYWRIGHT=... CHROME=... node scripts/record.mjs in.html outDir [msPerCard] [width] [height]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , input, outDir, per = '2600', w = '450', h = '800'] = process.argv;
const pw = await import(pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.js')).href);
const { chromium } = pw.default || pw;
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const size = { width: +w, height: +h };
const ctx = await browser.newContext({ viewport: size, recordVideo: { dir: outDir, size } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(pathToFileURL(path.resolve(input)).href);
await page.addStyleTag({ content: '.dock,.kbd{display:none!important}' });
await page.waitForTimeout(1800);
await page.click('#go');
await page.waitForFunction(() => document.querySelector('.card.on'), null, { timeout: 15000 });
await page.evaluate(() => window.__recap.pause(true));
const n = await page.evaluate(() => window.__recap.count);
for (let i = 0; i < n; i++) {
  if (i) await page.evaluate((k) => window.__recap.show(k), i);
  const reveal = await page.evaluate(() => parseFloat(document.querySelector('.card.on svg').dataset.reveal || 0));
  await page.waitForTimeout(+per + reveal * 1000);
}
await ctx.close();
await browser.close();
console.log(JSON.stringify({ ok: true, errors }));
