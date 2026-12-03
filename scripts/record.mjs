// Dev helper: records the story viewer as a video (for the README GIF).
//   PLAYWRIGHT=... CHROME=... node scripts/record.mjs in.html outDir [msPerCard]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , input, outDir, per = '2300'] = process.argv;
const pw = await import(pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.js')).href);
const { chromium } = pw.default || pw;
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const size = { width: 450, height: 800 };
const ctx = await browser.newContext({ viewport: size, recordVideo: { dir: outDir, size } });
const page = await ctx.newPage();
await page.goto(pathToFileURL(path.resolve(input)).href);
await page.addStyleTag({ content: '.tools{display:none!important}.stage{padding:0}.story{height:100vh;border-radius:0}' });
const n = await page.evaluate(() => window.__wrapped.count);
for (let i = 0; i < n; i++) {
  await page.evaluate((k) => window.__wrapped.show(k), i);
  await page.waitForTimeout(+per);
}
await ctx.close();
await browser.close();
console.log('ok');
