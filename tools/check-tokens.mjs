import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { palettes, presets, visualStyles, resolveAppearance, defaults } from '../packages/foundation/theme.mjs';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const { scale, groups, themes } = JSON.parse(await read('packages/foundation/tokens.json'));
const semantic = Object.values(groups).flat().sort();
assert.equal(new Set(semantic).size, semantic.length, 'Each semantic token belongs to one Studio group.');
assert.deepEqual(Object.keys(themes).sort(), Object.keys(palettes).sort());
assert.deepEqual(resolveAppearance({ palette: '__proto__', mode: 'unknown' }), defaults);
assert.deepEqual(Object.values(presets).map(p => p.style).sort(), Object.keys(visualStyles).sort());
assert.deepEqual(resolveAppearance({ preset: '__proto__' }), defaults);
for (const [preset, { palette, mode }] of Object.entries(presets)) {
  const current = resolveAppearance({ preset });
  assert.deepEqual(current, { preset, palette, mode });
  assert.deepEqual(resolveAppearance({ mode: 'light' }, current), { preset, palette, mode: 'light' });
  assert.deepEqual(resolveAppearance({ preset: 'standard' }, current), defaults);
}
const available = new Set([...Object.keys(scale), ...semantic].map(key => '--pr-' + key));
for (const path of ['packages/foundation/components.css', 'packages/foundation/presets.css', 'packages/foundation/editorial.css', 'demo/layout.css', 'demo/compositions.css', 'examples/frameworks/compositions.css', 'demo/chart.js', 'demo/app.js', 'studio/studio.css', 'studio/studio.js', 'studio/index.html']) {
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
  ['tooltip-text', 'tooltip', 4.5], ['tooltip-label', 'tooltip', 4.5], ['on-accent', 'accent', 4.5], ['mark-ink', 'mark-bg', 4.5],
  ...['focus', 'chart-requests', 'chart-latency', 'chart-errors'].map(ink => [ink, 'surface', 3])
];
let variants = 0;
for (const [palette, modes] of Object.entries(themes)) {
  assert.deepEqual(Object.keys(modes).sort(), ['dark', 'light']);
  for (const [mode, values] of Object.entries(modes)) {
    variants++;
    assert.deepEqual(Object.keys(values).sort(), semantic, palette + '/' + mode + ' has a different token contract.');
    for (const [ink, surface, minimum] of pairs) {
      const a = luminance(values[ink]), b = luminance(values[surface]);
      const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      assert(ratio >= minimum, `${palette}/${mode}: ${ink} / ${surface} = ${ratio.toFixed(2)} (minimum ${minimum})`);
    }
  }
}
console.log(`${variants} variants, ${semantic.length} semantic tokens per variant, ${pairs.length * variants} contrast checks passed.`);
