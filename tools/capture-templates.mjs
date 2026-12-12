// Run after pnpm build:examples when template layouts or palettes change.
import { mkdir, writeFile } from 'node:fs/promises';
import { crc32 } from 'node:zlib';
import { chromium } from 'playwright';
import { palettes, presets, appearanceURL } from '../packages/foundation/theme.mjs';

const directory = new URL('../studio/previews/', import.meta.url);
await mkdir(directory, { recursive: true });

function withAuthor(png) {
  // Insert a PNG text chunk immediately after IHDR.
  const text = Buffer.from('tEXtAuthor\0young86');
  const chunk = Buffer.alloc(text.length + 8);
  chunk.writeUInt32BE(text.length - 4);
  text.copy(chunk, 4);
  chunk.writeUInt32BE(crc32(text), text.length + 4);
  return Buffer.concat([png.subarray(0, 33), chunk, png.subarray(33)]);
}

const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 3600, height: 1600 }, deviceScaleFactor:.5, reducedMotion:'reduce' });
  await page.goto(new URL('../studio/index.html', import.meta.url).href);
  const links = await page.locator('[data-template]').evaluateAll(nodes => nodes.map(node => node.href));
  if (links.length !== 6) throw new Error('Update the 3 × 2 preview grid for the new template count.');
  await page.evaluate(() => {
    document.body.replaceChildren();
    document.body.style.cssText = 'display:grid;grid-template-columns:repeat(3,1200px)';
  });
  // Isolate the main content in each built example. Never run six apps in the gallery itself.
  for (const href of links) {
    const handle = await page.evaluateHandle(src => {
      const frame = document.createElement('iframe');
      frame.style.cssText = 'width:1200px;height:800px;border:0';
      frame.title = src;
      document.body.append(frame);
      return frame;
    }, href);
    await handle.dispose();
  }
  const frames = await Promise.all((await page.locator('iframe').elementHandles()).map(el => el.contentFrame()));
  const sheets = [
    ...Object.keys(palettes).map(palette => ({ preset: 'standard', palette, sheet: palette })),
    ...Object.entries(presets).filter(([id]) => id !== 'standard').map(([preset, item]) =>
      ({ preset, palette: item.palette, sheet: 'preset-' + preset }))
  ];
  for (const { preset, palette, sheet } of sheets) {
    for (const mode of ['dark', 'light']) {
      await Promise.all(frames.map(async (frame,i) => {
        const url = appearanceURL(new URL(links[i]), { preset, palette, mode });
        url.searchParams.set('embed','collection');
        await frame.goto(url.href);
        await frame.locator(i ? '#app h1:visible' : '#plot-svg .line').first().waitFor({timeout:7000});
        await frame.evaluate(() => document.fonts.ready);
      }));
      const png = await page.screenshot({ animations: 'disabled' });
      await writeFile(new URL(sheet + '-' + mode + '.png', directory), withAuthor(png));
    }
  }
} finally {
  await browser.close();
}
