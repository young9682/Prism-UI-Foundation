import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { presets } from '../packages/foundation/theme.mjs';

const base = process.argv[2] ? new URL(process.argv[2]) : new URL('../', import.meta.url);
const entry = new URL('studio/collection.html', base);
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 } });
  const errors = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', res => { if (res.status() >= 400) errors.push(res.status() + ' ' + res.url()); });
  await page.goto(entry.href);
  const primary = page.frameLocator('article:first-child iframe');
  const secondary = page.frameLocator('article:last-child iframe');
  const pick = name => page.locator('button[data-key="' + name + '"]').click();
  const mode = value => page.locator('[data-mode="' + value + '"]').click();
  const scene = value => page.locator('#scene').selectOption(value);
  const expectTheme = (frame, preset, mode = presets[preset].mode) => frame.locator(
    'html[data-embedded="collection"][data-preset="' + preset + '"][data-theme="' + mode + '"][data-palette="' + presets[preset].palette + '"]'
  ).waitFor({ state: 'attached' });
  const stored = () => page.evaluate(() => localStorage.getItem('prism.appearance.v1'));
  const saved = await stored();
  assert.equal(await page.locator('#choices button').count(), 11);
  for (const name of Object.keys(presets)) {
    await pick(name);
    await expectTheme(primary, name);
    await primary.locator('h1:visible').first().waitFor();
    const link = new URL(await page.locator('article a').first().getAttribute('href'));
    assert.equal(link.searchParams.get('preset'), name);
    assert(!link.searchParams.has('embed'));
  }
  await scene('dashboard');
  await primary.locator('#period').selectOption('168');
  await primary.locator('[data-env=staging]').click();
  const plot = primary.locator('#plot');
  await plot.click();
  await primary.locator('#plot[data-pinned]').waitFor();
  const sample = await primary.locator('#chart-reading').textContent();
  assert(sample);
  const firstLoad = await primary.locator('html').evaluate(() => performance.timeOrigin);
  await pick('standard');
  await mode('light');
  await expectTheme(primary, 'standard', 'light');
  await page.locator('#compare').click();
  await page.locator('#other').selectOption('spectrum');
  await expectTheme(secondary, 'spectrum', 'light');
  await mode('auto');
  await expectTheme(secondary, 'spectrum');
  for (const pane of [primary,secondary]) assert.equal(await pane.locator('html').evaluate(() => innerWidth),1440);
  await page.click('#zoom');
  assert(await page.locator('.canvas').first().evaluate(el => el.scrollWidth > el.clientWidth && el.scrollWidth === 1440));
  await page.click('#zoom');
  await page.click('#guide');
  assert.equal(await page.locator('#notes dt').count(),14);
  await page.click('#guide');
  await page.selectOption('#size','tablet');
  assert.equal(await primary.locator('html').evaluate(() => innerWidth),768);
  await expectTheme(primary, 'standard');
  assert.equal(await primary.locator('html').evaluate(() => performance.timeOrigin), firstLoad);
  assert.equal(await primary.locator('#period').inputValue(), '168');
  assert.equal(await primary.locator('#chart-reading').textContent(), sample);
  await plot.press('Escape');
  assert.equal(await primary.locator('#chart-reading').textContent(), '');
  assert.equal(await primary.locator('[data-env=staging]').getAttribute('aria-pressed'), 'true');
  await page.locator('#size').selectOption('phone');
  await primary.locator('html').evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  assert.equal(await primary.locator('html').evaluate(() => innerWidth), 390);
  await page.locator('#size').selectOption('fit');
  if (base.protocol !== 'file:') {
    await page.reload();
    await expectTheme(secondary, 'spectrum');
    assert.equal(await page.locator('#scene').inputValue(), 'dashboard');
  }
  await page.locator('#compare').click();
  await scene('data');
  await primary.getByLabel('Find a service').fill('Messaging');
  await pick('cobalt');
  await expectTheme(primary, 'cobalt');
  assert.equal(await primary.getByLabel('Find a service').inputValue(), 'Messaging');
  await scene('settings');
  await primary.getByLabel('Workspace name').fill('LV Lab');
  await pick('clay');
  await expectTheme(primary, 'clay');
  assert.equal(await primary.getByLabel('Workspace name').inputValue(), 'LV Lab');
  await scene('workspace');
  const member = primary.locator('#member-name');
  await member.fill('Draft');
  for (const key of ['dusk','ivory','signal','iris','slate']) {
    await pick(key);
    await primary.locator('.member-head button').click();
    assert.equal(await member.inputValue(),'Draft');
    await member.press('Escape');
    await primary.locator('#invite').waitFor({state:'hidden'});
  }
  await pick('standard');
  await member.waitFor({ state:'visible' });
  assert.equal(await member.inputValue(),'Draft');
  await pick('signal');
  await primary.locator('.member-head button').click();
  await primary.locator('#member-email').fill('draft@example.test');
  await primary.locator('#invite button[type=submit]').click();
  await primary.locator('#invite').waitFor({state:'hidden'});
  await primary.getByLabel('Role for Draft').selectOption('Editor');
  await primary.locator('tr[data-role=Editor]').filter({hasText:'Draft'}).waitFor();
  await scene('event');
  await primary.locator('.pr-book').click();
  await primary.getByLabel('Session', { exact: true }).selectOption('11:00');
  await primary.getByText('Save my place').click();
  for (const [name, { style }] of Object.entries(presets)) {
    await pick(name);
    await primary.locator('pr-open-day[data-style="' + style + '"]').waitFor();
    assert.match(await primary.locator('.pr-book-status').textContent(), /11:00/);
  }
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Overflow at ' + width);
  }
  assert.equal(await stored(), saved, 'Preview leaked into the saved appearance');
  await page.goto(entry.href + '?view=gallery');
  for (const sample of ['auto','dashboard','workspace']) {
    await page.click('[data-sample=' + sample + ']');
    const images = page.locator('#sheets img');
    assert.equal(await images.count(),11);
    await images.evaluateAll(list => Promise.all(list.map(img => img.decode())));
  }
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:850});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  await page.locator('#sheets .pair').nth(1).click();
  await expectTheme(primary,'cobalt');
  await expectTheme(secondary,'standard');
  assert.equal(await page.locator('#scene').inputValue(),'workspace');
  assert.deepEqual(errors, []);
  console.log('Collection passed', base.protocol, 'for 11 presets, responsive comparison, isolated appearance and live state.');
} finally { await browser.close(); }
