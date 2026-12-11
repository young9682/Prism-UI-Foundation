import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const targets = process.argv.slice(2);
if (!targets.length) { console.error('Usage: pnpm audit:page <URL or HTML file> [...]'); process.exit(2); }
const browser = await chromium.launch({ channel: process.env.PRISM_BROWSER_CHANNEL || undefined });
const findings = [];
async function audit(url, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const report = text => findings.push(url.href + ' · ' + width + 'px · ' + text);
  page.on('pageerror', error => report(error.message));
  try {
    const response = await page.goto(url.href, { waitUntil: 'load' });
    if (response && !response.ok()) report('HTTP ' + response.status());
    await page.evaluate(() => new Promise(requestAnimationFrame));
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) report('document overflows horizontally');
    if (!await page.getByRole('heading', { level: 1 }).count()) report('missing page heading');
    for (const role of ['link', 'button', 'textbox', 'searchbox', 'combobox', 'checkbox', 'radio', 'switch', 'slider', 'spinbutton']) {
      const count = await page.getByRole(role, { name: '', exact: true }).count();
      if (count) report(count + ' unnamed ' + role);
    }
  } catch (error) { report(error.message); } finally { await page.close(); }
}
try {
  for (const target of targets) {
    const url = /^(https?:|file:)/i.test(target) ? new URL(target) : pathToFileURL(resolve(target));
    for (const width of [320, 768, 1440]) await audit(url, width);
  }
  if (findings.length) {
    console.error(findings.join('\n')); process.exitCode = 1;
  } else console.log('Passed ' + targets.length + ' page(s) at 320, 768 and 1440 px for page width, heading, control names and runtime errors.');
} finally { await browser.close(); }
