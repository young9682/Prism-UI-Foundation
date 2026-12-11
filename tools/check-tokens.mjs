import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const css = await read('packages/foundation/tokens.css');
const declarations = block => new Map(Array.from(block.matchAll(/(--pr-[\w-]+)\s*:\s*([^;]+);/g), match => [match[1], match[2].trim()]));
function theme(name) {
  const marker = '[data-theme="' + name + '"] {';
  const start = css.indexOf(marker);
  assert.notEqual(start, -1, 'Missing theme ' + name);
  return declarations(css.slice(start + marker.length, css.indexOf('}', start)));
}
const dark = theme('dark');
const light = theme('light');
assert.deepEqual([...dark.keys()].sort(), [...light.keys()].sort(), 'Themes must expose the same semantic tokens.');
const available = new Set(declarations(css).keys());
for (const path of ['packages/foundation/components.css', 'demo/layout.css', 'demo/chart.js', 'demo/app.js']) {
  const source = await read(path);
  for (const [, token] of source.matchAll(/var\((--pr-[\w-]+)\s*[,)]/g)) {
    assert(available.has(token), path + ' uses undefined token ' + token);
  }
}
function luminance(hex) {
  assert.match(hex, /^#[\da-f]{6}$/i);
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const channel = Number.parseInt(pair, 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}
const pairs = [
  ...['text', 'muted', 'secondary'].flatMap(ink => ['bg', 'surface', 'surface-alt', 'sidebar'].map(surface => [ink, surface, 4.5])),
  ...['accent', 'success', 'warning', 'danger'].map(tone => [tone, tone + '-soft', 4.5]),
  ['tooltip-text', 'tooltip', 4.5], ['tooltip-label', 'tooltip', 4.5],
  ...['focus', 'chart-requests', 'chart-latency', 'chart-errors'].map(ink => [ink, 'surface', 3])
];
for (const [name, values] of [['dark', dark], ['light', light]]) {
  for (const [ink, surface, minimum] of pairs) {
    const a = luminance(values.get('--pr-' + ink));
    const b = luminance(values.get('--pr-' + surface));
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    assert(ratio >= minimum, `${name}: ${ink} / ${surface} = ${ratio.toFixed(2)} (minimum ${minimum})`);
  }
}
console.log(`Prism Graphite: 2 modes, ${dark.size} semantic tokens per mode, ${pairs.length * 2} contrast checks passed.`);
