import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { palettes, visualStyles, resolveStyle } from '../packages/foundation/theme.mjs';

const entry = process.argv[2] ? new URL('studio/index.html', process.argv[2]) : new URL('../studio/index.html', import.meta.url);
entry.hash = 'styles';
const styles = Object.keys(visualStyles);
assert.equal(styles.length, 11);
assert.equal(resolveStyle('__proto__'), 'swiss');
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  const external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('request', request => { if (new URL(request.url()).origin !== entry.origin) external.push(request.url()); });
  const button = name => page.getByRole('button', { name, exact: true });
  const pick = key => page.locator('[data-choice="' + key + '"]').click();
  const first = page.locator('#style-primary');
  const second = page.locator('#style-secondary');
  const firstEdition = first.locator('pr-open-day');
  const secondEdition = second.locator('pr-open-day');
  await page.goto(entry.href);
  assert.equal(await page.getByRole('tab', { name: 'Styles' }).getAttribute('aria-selected'), 'true');
  assert.equal(await page.locator('#style-choices button').count(), styles.length);
  const content = await first.locator('article').textContent();
  const photo = await first.locator('img').getAttribute('src');
  const signatures = new Set();
  for (const [palette, label] of Object.entries(palettes)) {
    await button(label).click();
    for (const mode of ['Light', 'Dark']) {
      await button(mode).click();
      for (const key of styles) {
        await pick(key);
        assert.equal(await firstEdition.getAttribute('data-style'), key);
        assert.equal(await first.locator('article').textContent(), content, 'Copy changed in ' + key);
        assert.equal(await first.locator('img').getAttribute('src'), photo);
        const link = new URL(await first.locator('.open-edition').getAttribute('href'));
        assert.equal(link.searchParams.get('style'), key);
        assert.equal(link.searchParams.get('mode'), mode.toLowerCase());
        assert.equal(link.searchParams.get('palette'), palette);
        signatures.add(await firstEdition.evaluate(el => ['.pr-spread', '.pr-display', '.pr-image'].map(selector => {
          const style = getComputedStyle(el.querySelector(selector));
          return [style.gridTemplateAreas, style.fontFamily, style.fontWeight, style.aspectRatio, style.clipPath];
        }).flat().join('|')));
      }
    }
  }
  assert.equal(signatures.size, styles.length, 'Composition must remain distinct independently of color');
  await pick('swiss');
  await button('Compare').click();
  await page.getByLabel('Compare with').selectOption('romanticism');
  await pick('romanticism');
  assert.equal(await secondEdition.getAttribute('data-style'), 'swiss');
  assert.equal(await page.getByLabel('Compare with').locator('option:disabled').getAttribute('value'), 'romanticism');
  await button('Grayscale').click();
  assert.deepEqual(await page.locator('#styles .pr-sheet').evaluateAll(nodes => nodes.map(node => getComputedStyle(node).filter)), ['grayscale(1)', 'grayscale(1)']);
  assert.equal(await page.locator('#style-choices').evaluate(node => getComputedStyle(node).filter), 'none');
  const desktopA = await first.boundingBox(), desktopB = await second.boundingBox();
  assert(desktopB.x >= desktopA.x + desktopA.width && desktopA.y === desktopB.y);
  await page.getByLabel('Compare with').selectOption('classicism');
  await second.getByRole('button', { name: 'Book a visit' }).click();
  await page.getByRole('dialog').getByLabel('Session').selectOption('11:00');
  await button('Save my place').click();
  await pick('naturalism');
  await button('Sage Studio').click();
  await button('Light').click();
  assert.equal(await first.locator('.pr-book-status').textContent(), 'Selected · 11:00 Light in motion');
  assert.equal(await second.locator('.pr-book-status').textContent(), await first.locator('.pr-book-status').textContent());
  await page.getByRole('tab', { name: 'Components' }).click();
  await button('Cloud Light').click();
  await page.getByRole('tab', { name: 'Styles' }).click();
  assert.equal(await firstEdition.getAttribute('data-style'), 'naturalism');
  assert(await second.isVisible());
  if (entry.protocol !== 'file:') {
    const url = new URL(page.url());
    for (const [key, value] of Object.entries({ style: 'naturalism', compare: 'classicism', grayscale: '1', palette: 'cloud', mode: 'light' })) assert.equal(url.searchParams.get(key), value);
    await page.reload();
    assert.equal(await firstEdition.getAttribute('data-style'), 'naturalism');
    assert.equal(await secondEdition.getAttribute('data-style'), 'classicism');
  }
  await second.locator('.open-edition').click();
  assert.equal(await page.getByRole('heading', { name: 'Lab Open Day', level: 1 }).count(), 1);
  assert.equal(await page.locator('pr-open-day').getAttribute('data-style'), 'classicism');
  assert.equal(await page.locator('.pr-sheet').evaluate(node => getComputedStyle(node).filter), 'grayscale(1)');
  await page.getByRole('link', { name: 'Back to Styles' }).click();
  assert.equal(await firstEdition.getAttribute('data-style'), 'naturalism');
  assert.equal(await secondEdition.getAttribute('data-style'), 'classicism');
  assert.equal(await page.locator('html').getAttribute('data-palette'), 'cloud');
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileA = await first.boundingBox(), mobileB = await second.boundingBox();
  assert(mobileB.y >= mobileA.y + mobileA.height);
  await button('Compare').click();

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    for (const key of styles) {
      await pick(key);
      const geometry = await firstEdition.evaluate(async el => {
        const img = el.querySelector('img');
        await img.decode();
        const sheet = el.querySelector('article').getBoundingClientRect();
        const parts = ['.pr-display', '.pr-book', '.pr-date', '.pr-image', '.pr-programme ol'].map(selector => el.querySelector(selector).getBoundingClientRect());
        return { scroll: document.documentElement.scrollWidth - innerWidth, photo: img.naturalWidth,
          fits: parts.every(r => r.width > 0 && r.height > 0 && r.left >= sheet.left - 1 && r.right <= sheet.right + 1) };
      });
      assert(geometry.scroll <= 1 && geometry.fits && geometry.photo > 0, JSON.stringify({ key, width, geometry }));
      if (width === 320) {
        const trigger = first.locator('.pr-book');
        await trigger.focus();
        await page.keyboard.press('Enter');
        assert(await page.getByRole('dialog').isVisible());
        await page.keyboard.press('Escape');
        assert(await trigger.evaluate(node => node === document.activeElement));
        await first.locator('.pr-jump').click();
        assert(await first.locator('.pr-programme-title').evaluate(node => node === document.activeElement));
      }
    }
  }
  await first.locator('.pr-book').click();
  await page.getByRole('dialog').getByLabel('Session').selectOption('11:00');
  await button('Save my place').click();
  await pick('optical');
  await button('Use spectrum preset').click();
  assert.equal(await page.locator('#preset').inputValue(), 'spectrum');
  assert.equal(await page.locator('html').getAttribute('data-palette'), 'twilight');
  assert.equal(await first.locator('li[aria-current]').textContent(), '11:00Light in motion');
  await page.locator('#preset').selectOption('standard');
  assert.equal(await firstEdition.getAttribute('data-style'), 'standard');
  const invalid = new URL(entry);
  invalid.search = '?style=constructor&compare=swiss&grayscale=no';
  await page.goto(invalid.href);
  assert.equal(await firstEdition.getAttribute('data-style'), 'swiss');
  assert(await second.isHidden());
  assert.equal(await firstEdition.getAttribute('data-grayscale'), null);
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  console.log(`Styles passed over ${entry.protocol} for ${styles.length * Object.keys(palettes).length * 2} style/appearance combinations, five widths, comparison, grayscale, navigation and keyboard booking.`);
} finally {
  await browser.close();
}
