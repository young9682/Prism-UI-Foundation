import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { presets } from '../packages/foundation/theme.mjs';

// Inspect the same mounted app at each width without resetting its state.
const base = process.argv[2] ? new URL(process.argv[2]) : new URL('../', import.meta.url);
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(new URL('studio/collection.html', base).href);
  const chartSizes = new Set();
  const tabletCharts = new Set();
  const frame = page.frameLocator('article:first-child iframe');
  const measure = root => {
    const doc = root.ownerDocument;
    const issues = [];
    const width = root.clientWidth;
    if (root.scrollWidth > width + 1) issues.push('page+' + (root.scrollWidth - width));
    for (const el of doc.querySelectorAll('.table-wrap,.kpi,.pr-panel,.metric,.work-form,.page-head,.resource,.topbar,.side-nav,.chart-panel,.form-foot,.legend')) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2) issues.push(el.className + '+' + (el.scrollWidth - el.clientWidth));
    }
    const chart = doc.getElementById('performance');
    const rect = chart?.getBoundingClientRect();
    return { issues, width, shape: rect && [rect.x, rect.y, rect.width].map(Math.round).join(',') };
  };
  await page.locator('#gray').click();
  assert.match(await page.locator('article iframe').first().evaluate(el => getComputedStyle(el).filter), /grayscale/);
  await page.locator('#gray').click();
  // The instrument view always shows a sample. A change of preset must not
  // clear a pinned reading or leave the instrument legend in Standard.
  await page.locator('#scene').selectOption('dashboard');
  await page.locator('button[data-key=spectrum]').click();
  const readout = frame.locator('.legend b').first();
  await readout.waitFor({ state: 'visible' });
  const latest = await readout.textContent();
  assert(latest);
  const plot = frame.locator('#plot');
  await plot.press('Home');
  assert.notEqual(await readout.textContent(), latest);
  await plot.press('Enter');
  await page.locator('button[data-key=standard]').click();
  await frame.locator('#plot[data-pinned] .chart-tip').waitFor({ state: 'visible' });
  await plot.press('Escape');
  assert.equal(await readout.isVisible(), false);
  for (const scene of ['dashboard','data','detail','workspace','account','settings']) {
    await page.locator('#scene').selectOption(scene);
    for (const preset of Object.keys(presets)) {
      await page.locator('button[data-key="' + preset + '"]').click();
      const root = frame.locator('html[data-preset="' + preset + '"]');
      await root.waitFor({ state: 'attached' });
      await frame.locator('h1:visible').first().waitFor();
      for (const width of [320,390,768,960,1024,1080,1280,1440]) {
        await page.locator('article iframe').first().evaluate((el, w) => { el.style.width = w + 'px'; }, width);
        const m = await root.evaluate(measure);
        assert.equal(m.width, width);
        if (m.issues.length) errors.push([scene,preset,width,m.issues].join(' '));
        if (width === 1440 && scene === 'dashboard') chartSizes.add(m.shape);
        if (width === 768 && scene === 'dashboard') tabletCharts.add(m.shape);
      }
    }
  }
  console.log(chartSizes.size + ' distinct desktop chart placements across ' + Object.keys(presets).length + ' presets');
  assert.equal(chartSizes.size, Object.keys(presets).length);
  console.log(tabletCharts.size + ' distinct tablet chart placements');
  assert.equal(tabletCharts.size, Object.keys(presets).length);
  if (errors.length) console.error(errors.join('\n'));
  assert.equal(errors.length, 0);
  console.log('Passed all 6 business scenes at 8 widths.');
} finally { await browser.close(); }
