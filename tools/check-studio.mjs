import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { palettes } from '../packages/foundation/theme.mjs';

// Serve the real HTML starter and bundle on an isolated test origin. This
// exercises native storage events even when the Studio checks run over file:.
async function checkCrossTabAppearance(browser) {
  const origin = 'http://luminous-starter.test';
  const files = new Map([
    ['/', '../tools/starters/html/index.html'],
    ['/prism/theme.browser.js', '../packages/foundation/theme.browser.js'],
    ['/prism/tokens.css', '../packages/foundation/tokens.css'],
    ['/prism/components.css', '../packages/foundation/components.css']
  ]);
  const context = await browser.newContext();
  context.setDefaultTimeout(8000);
  try {
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = url.origin === origin && files.get(url.pathname);
      return file ? route.fulfill({ path: fileURLToPath(new URL(file, import.meta.url)) }) : route.abort();
    });
    const state = page => page.locator('html').evaluate(root => [root.dataset.preset, root.dataset.palette, root.dataset.theme]);
    const pinnedQuery = '?preset=cobalt&palette=cloud&mode=light&view=compare#capacity';
    const cases = [
      [pinnedQuery, ['cobalt', 'cloud', 'light'], ['cobalt', 'cloud', 'light']],
      ['?mode=dark&view=compare', ['standard', 'graphite', 'dark'], ['fern', 'sage', 'dark']],
      ['?palette=cloud', ['standard', 'cloud', 'dark'], ['fern', 'cloud', 'light']],
      ['?preset=gilt', ['gilt', 'midnight', 'dark'], ['gilt', 'midnight', 'dark']],
      ['?palette=cloud&mode=dark', ['standard', 'cloud', 'dark'], ['standard', 'cloud', 'dark']],
      ['', ['standard', 'graphite', 'dark'], ['fern', 'sage', 'light']]
    ];
    const publisher = await context.newPage();
    await publisher.goto(origin);
    const listeners = [];
    for (const [query, initial, expected] of cases) {
      const page = await context.newPage();
      const url = new URL(query, origin).href;
      await page.goto(url);
      assert.deepEqual(await state(page), initial, 'Initial appearance: ' + query);
      await page.evaluate(() => {
        window.addEventListener('storage', event => {
          if (event.key === 'prism.appearance.v1') document.documentElement.dataset.receivedAppearance = 'true';
        });
      });
      listeners.push({ page, url, expected });
    }
    await publisher.evaluate(() => appearance.set({ preset: 'fern' }));
    for (const { page, url, expected } of listeners) {
      await page.locator('html[data-received-appearance=true]').waitFor({ state: 'attached' });
      assert.equal(page.url(), url, 'An update in another tab must not change the URL');
      assert.deepEqual(await state(page), expected, 'Cross-tab appearance: ' + url);
      await page.reload();
      assert.deepEqual(await state(page), expected, 'Same appearance after refresh: ' + url);
    }
    const pinned = listeners[0].page;
    const edited = new URL(pinned.url());
    edited.searchParams.set('mode', 'dark');
    await pinned.getByRole('button', { name: 'Switch color mode', exact: true }).click();
    assert.equal(pinned.url(), edited.href, 'A local action can update this tab’s URL');
    assert.deepEqual(await state(pinned), ['cobalt', 'cloud', 'dark']);
    await pinned.reload();
    assert.deepEqual(await state(pinned), ['cobalt', 'cloud', 'dark']);
  } finally {
    await context.close();
  }
}

// With no URL this exercises the distribution by opening it directly from disk.
const entry = process.argv[2] ? new URL('studio/index.html', process.argv[2]) : new URL('../studio/index.html', import.meta.url);
const { themes } = JSON.parse(await readFile(new URL('../packages/foundation/tokens.json', import.meta.url), 'utf8'));
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  await checkCrossTabAppearance(browser);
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
  for (const key of ['spectrum', 'slate', 'standard']) {
    await page.locator('#preset').selectOption(key);
    await frame.locator('html[data-preset="' + key + '"]').waitFor({ state: 'attached' });
    assert.equal(await frame.locator('#row-range').textContent(), '5–5 of 5 incidents');
  }
  await button('Midnight Terminal').click();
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
  assert.equal(await button('Phone').getAttribute('aria-pressed'), 'true');
  await composition.selectOption('wide-table');
  await page.reload();
  assert.equal(await composition.inputValue(), 'wide-table');
  assert.equal(await button('Phone').getAttribute('aria-pressed'), 'true');
  await frame.locator('html[data-layout="wide-table"]').waitFor({ state: 'attached' });
  assert.equal(await frame.locator('html').evaluate(() => innerWidth), 390);

  const styles = new URL('?palette=graphite&mode=dark&style=modernism#styles', entry);
  await page.goto(styles.href);
  await tab('Templates').click();
  await button('Sage Studio').click();
  await button('Light').click();
  await page.goBack();
  await tab('Styles').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-palette'), 'graphite');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  assert.equal(await page.locator('#style-primary pr-open-day').getAttribute('data-style'), 'modernism');
  await page.goForward();
  assert.equal(await page.locator('html').getAttribute('data-palette'), 'sage');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');

  await page.goto(new URL('../index.html', entry).href);
  const plot = page.locator('#plot');
  await plot.focus();
  await page.keyboard.press('Home');
  const start = await page.locator('#chart-time').textContent();
  await page.keyboard.press('End');
  assert.match(start, /00:00 UTC/);
  assert.notEqual(await page.locator('#chart-time').textContent(), start);
  assert(await page.locator('#chart-tip').isHidden());
  assert.equal(await page.locator('.legend b:not(:empty)').count(), 3);
  assert(await page.locator('#period').evaluate(select => {
    const css = getComputedStyle(select);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = css.fontSize + ' ' + css.fontFamily;
    const available = select.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    return [...select.options].every(option => ctx.measureText(option.text).width <= available + 1);
  }), 'Reporting period is truncated');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#chart-tip').waitFor();
  assert.equal(await page.locator('#plot:focus').count(), 1);
  assert.match(await page.locator('#chart-tip strong').textContent(), /00:00 UTC/);
  await page.keyboard.press('Escape');
  assert(await page.locator('#chart-tip').isHidden());
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(`Studio browser checks passed over ${entry.protocol} for ${Object.keys(palettes).length * 2} appearance variants, cross-tab URL precedence, component state, live composition and navigation.`);
} finally {
  await browser.close();
}
