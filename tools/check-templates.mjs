import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { percent } from '../packages/foundation/theme.mjs';

const base = process.argv[2] ? new URL(process.argv[2]) : new URL('../', import.meta.url);
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.location().url + ' ' + msg.text()); });
  page.on('request', req => { if (new URL(req.url()).origin !== base.origin) errors.push('External request ' + req.url()); });
  const button = name => page.getByRole('button', { name, exact: true });
  const link = name => page.getByRole('link', { name, exact: true });
  const heading = name => page.getByRole('heading', { name, level: 1, exact: true });
  const setField = (name, value) => page.getByLabel(name, { exact: true }).fill(value);
  const nav = page.getByRole('navigation', { name: 'Workspace pages' });

  await page.goto(new URL('studio/index.html#templates', base).href);
  assert.equal(await page.locator('#templates [data-template]').count(), 6);
  for (const [width, columns] of [[320, 1], [480, 1], [768, 2], [1440, 3]]) {
    await page.setViewportSize({ width, height: 960 });
    assert.equal(await page.locator('.template-list').evaluate(list =>
      getComputedStyle(list).gridTemplateColumns.split(' ').length), columns);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await button('Sage Studio').click();
  await button('Light').click();
  await page.locator('[data-template]').first().evaluate(async link => {
    const image = new Image();
    image.src = getComputedStyle(link, '::before').backgroundImage.slice(5, -2);
    await image.decode();
    if (!image.src.endsWith('/sage-light.png')) throw new Error('Template previews did not follow the theme');
  });
  await page.locator('#templates a').filter({ hasText: 'Data management' }).click();
  await heading('Service registry').waitFor();
  assert.equal(await page.locator('#app [data-palette]').getAttribute('data-palette'), 'sage');
  await setField('Find a service', 'Messaging');
  await page.getByLabel('Health', { exact: true }).selectOption('Watching');
  assert.equal(await page.getByRole('table').locator('tbody tr').count(), 1);
  await page.getByLabel('Preset', { exact: true }).selectOption('cobalt');
  await button('Use dark mode').click();
  assert.equal(await page.locator('#app [data-preset]').getAttribute('data-preset'), 'cobalt');
  assert.equal(await page.getByLabel('Find a service').inputValue(), 'Messaging');
  await link('Notification Delivery').click();
  await heading('Notification Delivery').waitFor();
  await nav.getByText('Service detail').click();
  assert.equal(new URL(page.url()).hash, '#detail/notification-delivery');
  assert.equal(await page.getByRole('meter').getAttribute('aria-valuenow'), '78');
  await button('Watch service').click();
  await page.goBack();
  assert.equal(await page.getByLabel('Find a service').inputValue(), 'Messaging');
  assert.equal(await page.getByLabel('Health', { exact: true }).inputValue(), 'Watching');
  await link('Notification Delivery').click();
  await page.reload();
  assert.equal(await button('Watching service').getAttribute('aria-pressed'), 'true');
  await nav.getByText('Service registry').click();
  await setField('Find a service', 'No match');
  await button('Clear filters').click();
  await button('Next').click();
  assert.match(await page.getByRole('status').textContent(), /5–8 of 8/);
  await link('Edge Cache').click();
  await heading('Edge Cache').waitFor();

  await nav.getByText('Team workspace').click();
  await heading('Team workspace').waitFor();
  assert.equal(await page.locator('#app [data-theme]').getAttribute('data-theme'), 'dark');
  assert.equal(await page.locator('#app [data-preset]').getAttribute('data-preset'), 'cobalt');
  await setField('Name', 'Robin Lee'); await setField('Email', 'robin@example.test');
  await button('Add member').click();
  await page.getByLabel('Role for Robin Lee').selectOption('Editor');
  await setField('Name', 'Duplicate'); await setField('Email', 'ROBIN@example.test'); await button('Add member').click();
  assert.match(await page.getByRole('status').textContent(), /already on the team/);
  assert.equal(await page.getByRole('table').locator('tbody tr').count(), 4);
  await nav.getByText('Settings').click();
  await setField('Workspace name', 'Photon Operations');
  await page.locator('#preset').selectOption('ivory');
  assert.equal(await page.locator('#app [data-preset]').getAttribute('data-preset'), 'ivory');
  await page.getByLabel('Palette', { exact: true }).selectOption('midnight');
  assert.equal(await page.getByLabel('Workspace name').inputValue(), 'Photon Operations');
  assert.equal(await page.locator('#app [data-palette]').getAttribute('data-palette'), 'midnight');
  await page.getByLabel('Reporting timezone').selectOption('Asia/Shanghai');
  await page.getByRole('checkbox').uncheck(); await button('Save preferences').click();
  await setField('Workspace name', 'Unsaved'); await button('Revert edits').click();
  assert.equal(await page.getByLabel('Workspace name').inputValue(), 'Photon Operations');
  await nav.getByText('Team workspace').click();
  await heading('Team workspace').waitFor();
  assert.match(await page.locator('.page-head p').textContent(), /Photon Operations · 4 members · Asia\/Shanghai/);
  await page.reload();
  assert.equal(await page.getByLabel('Role for Robin Lee').inputValue(), 'Editor');

  await nav.getByText('Account').click(); await setField('Preview code', 'wrong'); await button('Sign in').click();
  assert.match(await page.getByRole('status').textContent(), /preview code/);
  await button('Register a profile').click(); await setField('Display name', 'Robin'); await setField('Email', 'robin@example.test');
  await setField('Preview code', 'PRISM-04'); await button('Create profile').click();
  await page.getByRole('heading', { name: 'Robin', exact: true }).waitFor();
  await page.reload(); await button('Sign out').click();
  await setField('Email', 'robin@example.test'); await setField('Preview code', 'PRISM-04'); await button('Sign in').click();
  await page.getByRole('heading', { name: 'Robin', exact: true }).waitFor();
  await button('Sign out').click();
  const routes = { 'react/index.html#data': 'Service registry', 'react/index.html#detail/api-gateway': 'API Gateway',
    'vue/index.html#workspace': 'Team workspace', 'vue/index.html#settings': 'Settings', 'vue/index.html#authentication': 'Account' };
  for (const [path, title] of Object.entries(routes)) {
    await page.goto(new URL('examples/frameworks/' + path, base).href); await heading(title).waitFor();
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path + ' overflows at ' + width);
      assert(await page.locator('.table-wrap:visible').evaluateAll(tables =>
        tables.every(table => table.scrollWidth <= table.clientWidth + 1)), path + ' clips table data at ' + width);
    }
  }
  await page.goto(new URL('examples/frameworks/react/index.html#detail/missing', base).href);
  await heading('Service not found').waitFor();
  await link('← Design System Studio').click();
  await page.getByRole('tab', { name: 'Templates', selected: true }).waitFor();
  if (base.protocol !== 'file:') {
    await page.locator('#guide-link').click();
    await page.getByRole('heading', { name: /^开始使用 Luminous Verse/, level: 1 }).waitFor();
    await page.locator('.VPSidebar').getByText('组件接入', { exact: true }).click();
    await page.getByRole('heading', { name: /^接入主题和组件/, level: 1 }).waitFor();
    assert.equal(await page.locator('meta[name="author"]').getAttribute('content'), 'young86');
  }
  assert.deepEqual([percent(-5), percent(42), percent(123), percent(NaN)], [0, 42, 100, 0]);
  assert.deepEqual(errors, []);
  console.log('Passed over ' + base.protocol + ' for five framework templates, 25 viewport checks, theme state, navigation, forms and persistence.');
} finally { await browser.close(); }
