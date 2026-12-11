import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const path = name => new URL(name, root);
const check = process.argv.includes('--check');
const source = JSON.parse(await readFile(path('packages/foundation/tokens.json'), 'utf8'));
const generated = new Map();
const prefix = 'packages/foundation/';
const header = '/* Generated from tokens.json by pnpm build. */\n';

function rule(selector, tokens, mode) {
  const lines = Object.entries(tokens).map(([key, value]) => `  --pr-${key}: ${value};`);
  if (mode) lines.unshift('  color-scheme: ' + mode + ';');
  return selector + ' {\n' + lines.join('\n') + '\n}';
}
const css = [rule(':root', source.scale)];
for (const [palette, modes] of Object.entries(source.themes)) {
  for (const mode of ['dark', 'light']) {
    const selector = palette === 'graphite' ? (mode === 'dark' ? ':root, ' : '') + `[data-theme="${mode}"]` :
      `[data-palette="${palette}"][data-theme="${mode}"]`;
    css.push(rule(selector, modes[mode], mode));
  }
}
generated.set(prefix + 'tokens.css', header + css.join('\n\n') + '\n');
generated.set('studio/catalog.js', header + 'const studioTokenGroups = ' + JSON.stringify(source.groups, null, 2) + ';\n');

const file = fileURLToPath(path(prefix + 'theme.ts'));
const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, declaration: true, strict: true, types: [], newLine: ts.NewLineKind.LineFeed };
const program = ts.createProgram([file], options);
const diagnostics = ts.getPreEmitDiagnostics(program);
if (diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
  getCurrentDirectory: ts.sys.getCurrentDirectory, getNewLine: () => '\n', getCanonicalFileName: name => name
}));
program.emit(undefined, (filename, contents) => {
  generated.set(prefix + (filename.endsWith('.d.ts') ? 'theme.d.mts' : 'theme.mjs'), contents);
});
const common = ts.transpileModule(await readFile(file, 'utf8'), { compilerOptions: { ...options, module: ts.ModuleKind.CommonJS } }).outputText;
generated.set(prefix + 'theme.browser.js', '/* Generated from theme.ts by pnpm build. */\nvar PrismTheme = (() => {\n  const exports = {};\n' + common + '\n  return exports;\n})();\n');

for (const [name, contents] of generated) {
  if (check) {
    const actual = await readFile(path(name), 'utf8');
    assert.equal(actual.replaceAll('\r\n', '\n'), contents, name + ' is out of date. Run pnpm build.');
  } else {
    await writeFile(path(name), contents);
  }
}
console.log(check ? 'Generated foundation assets match their sources.' : 'Built theme CSS, TypeScript API and Studio catalog.');
