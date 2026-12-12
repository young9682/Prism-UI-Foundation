// Capture the real desktop layout, including the preset's navigation and typography.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { crc32 } from 'node:zlib';

const output = new URL('../studio/sheets/', import.meta.url);
const base = process.argv[2] ? new URL(process.argv[2]) : new URL('../', import.meta.url);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport:{width:1830,height:1230}, deviceScaleFactor:.5, reducedMotion:'reduce' });
  await page.goto(new URL('studio/collection.html?size=desktop',base).href);
  const buttons = page.locator('#choices button');
  const frame = page.frameLocator('article:first-child iframe');
  const seen = new Set();
  for (const scene of ['auto','dashboard','workspace']) {
    await page.selectOption('#scene',scene);
    for (const button of await buttons.all()) {
      const key = await button.getAttribute('data-key');
      await button.click();
      const canvas = page.locator('article iframe').first();
      const current = await canvas.getAttribute('data-scene');
      const filename = key + '-' + current + '.png';
      if (seen.has(filename)) continue;
      seen.add(filename);
      const root = frame.locator('html[data-preset="' + key + '"]');
      await root.waitFor({state:'attached'});
      await frame.locator(current === 'dashboard' ? '#plot-svg .line' : '#app h1:visible').first().waitFor();
      await root.evaluate(async el => {
        await el.ownerDocument.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const png = await canvas.screenshot({animations:'disabled'});
      const meta = Buffer.from('tEXtAuthor\0young86');
      const chunk = Buffer.alloc(meta.length+8);
      chunk.writeUInt32BE(meta.length-4);
      meta.copy(chunk,4);
      chunk.writeUInt32BE(crc32(meta),meta.length+4);
      await writeFile(new URL(filename,output),Buffer.concat([png.subarray(0,33),chunk,png.subarray(33)]));
    }
  }
  console.log('Captured',seen.size,'desktop previews.');
} finally { await browser.close(); }
