import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { palettes } from '../packages/foundation/theme.mjs';

// With no URL this exercises the distribution by opening it directly from disk.
const entry = process.argv[2] ? new URL('studio/index.html', process.argv[2]) : new URL('../studio/index.html', import.meta.url);
const { themes } = JSON.parse(await readFile(new URL('../packages/foundation/tokens.json', import.meta.url), 'utf8'));
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  const external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('request', request => { if (!request.url().startsWith('about:') && new URL(request.url()).origin !== entry.origin) external.push(request.url()); });
  const button = name => page.getByRole('button', { name, exact: true });
  const tab = name => page.getByRole('tab', { name, exact: true });
  await page.goto(entry.href);
  // Existing Graphite installations saved only the mode.
  await page.evaluate(() => localStorage.setItem('prism.graphite.mode', 'light'));
  await page.reload();
  assert.equal(await button('Light').getAttribute('aria-pressed'), 'true');
  await page.getByLabel('Token group').selectOption('all');
  for (const [palette, label] of Object.entries(palettes)) {
    await button(label).click();
    for (const mode of ['dark', 'light']) {
      await button(mode === 'dark' ? 'Dark' : 'Light').click();
      const actual = await page.locator('#tokens .token').evaluateAll(nodes => Object.fromEntries(nodes.map(node =>
        [node.dataset.token, node.querySelector('.token-value').textContent])));
      assert.deepEqual(actual, themes[palette][mode], palette + '/' + mode);
    }
  }
  await page.getByRole('searchbox').fill('chart-');
  assert.equal(await page.locator('#tokens .token').count(), 4);
  await page.getByRole('searchbox').fill('unknown-color');
  assert(await page.locator('#no-tokens').isVisible());
  await page.getByRole('searchbox').fill('');
  // Exercise the fallback on machines that deny clipboard access.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } });
    document.execCommand = () => false;
  });
  await button('Copy --pr-accent').click();
  assert.equal(await page.getByLabel('CSS variable to copy').inputValue(), 'var(--pr-accent)');
  await tab('Components').click();
  await page.getByLabel('Service name').fill('Edge Proxy');
  await button('Apply changes').click();
  await page.getByLabel('Incident priority').selectOption('2');
  const filtered = await page.locator('#service-rows tr').count();
  assert.equal(filtered, 3);
  await button('Cloud Light').click();
  assert.equal(await page.locator('#service-title').textContent(), 'Edge Proxy');
  assert.equal(await page.locator('#service-rows tr').count(), filtered);
  await tab('Components').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await tab('Layouts').getAttribute('aria-selected'), 'true');
  await button('Desktop').click();
  const frame = page.frameLocator('#dashboard-frame');
  await frame.getByRole('button', { name: 'Staging', exact: true }).click();
  await frame.getByRole('combobox', { name: 'Reporting period' }).selectOption('168');
  await frame.getByRole('button', { name: 'Next page' }).click();
  const before = await frame.locator('html').evaluate(() => performance.timeOrigin);
  for (const [palette, label] of Object.entries(palettes)) {
    await button(label).click();
    for (const mode of ['dark', 'light']) {
      await button(mode === 'dark' ? 'Dark' : 'Light').click();
      const root = frame.locator(`html[data-palette="${palette}"][data-theme="${mode}"]`);
      await root.waitFor({ state: 'attached' });
      assert.equal(await root.evaluate(node => getComputedStyle(node).getPropertyValue('--pr-accent').trim()), themes[palette][mode].accent);
      assert.equal(await frame.locator('#row-range').textContent(), '5–5 of 5 incidents');
    }
  }
  const composition = page.getByLabel('Composition');
  for (const [device, width, height] of [['Desktop', 1280, 800], ['Tablet', 820, 1180], ['Phone', 390, 844]]) {
    await button(device).click();
    for (const layout of ['balanced', 'wide-table', 'chart-first']) {
      await composition.selectOption(layout);
      await frame.locator(`html[data-layout="${layout}"]`).waitFor({ state: 'attached' });
      const boxes = await frame.locator('html').evaluate(node => {
        const rect = key => document.querySelector(key).getBoundingClientRect();
        const a = rect('#incidents'), b = rect('#capacity'), chart = rect('#performance');
        return { width: innerWidth, height: innerHeight, overflow: node.scrollWidth - innerWidth, top: b.top - a.top, bottom: b.bottom - a.bottom,
          stacked: b.top >= a.bottom, fullTable: Math.abs(a.width - rect('.panel-grid').width) < 1, fullChart: Math.abs(chart.width - rect('.panel-grid').width) < 1 };
      });
      assert.equal(boxes.width, width);
      assert.equal(boxes.height, height);
      assert(boxes.overflow <= 1, device + '/' + layout + ' overflows');
      if (width < 741) assert(boxes.stacked);
      else if (layout === 'balanced') assert(Math.abs(boxes.top) < 1 && Math.abs(boxes.bottom) < 1);
      else if (layout === 'wide-table') assert(boxes.fullTable && boxes.stacked);
      else assert(boxes.fullChart && boxes.stacked);
    }
  }
  assert.equal(await frame.locator('html').evaluate(() => performance.timeOrigin), before, 'Preview reloaded');
  assert.equal(await frame.locator('#row-range').textContent(), '5–5 of 5 incidents');
  await button('Inspect capacity').click();
  await frame.locator('#capacity:focus').waitFor({ state: 'attached' });
  await page.setViewportSize({ width: 320, height: 844 });
  for (const view of ['Foundations', 'Components', 'Layouts']) {
    await tab(view).click();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), view + ' overflows at 320 px');
  }
  await page.getByRole('link', { name: 'CloudOps demo' }).click();
  await page.locator('#summary article').first().waitFor();
  assert.equal(await page.locator('html').getAttribute('data-palette'), 'midnight');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('link', { name: 'Open Design System Studio' }).click();
  await page.getByRole('heading', { name: 'Design System Studio' }).waitFor();
  assert.equal(await button('Midnight Terminal').getAttribute('aria-pressed'), 'true');
  assert.equal(await tab('Layouts').getAttribute('aria-selected'), 'true');
  assert.equal(await composition.inputValue(), 'chart-first');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(`Studio browser checks passed over ${entry.protocol} for eight appearance variants, component state, live composition and navigation.`);
} finally {
  await browser.close();
}
