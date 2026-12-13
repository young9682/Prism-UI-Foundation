import { access, mkdir, open, readFile, readdir, unlink } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith('-') || (args.length > 1 && (args[1] !== '--framework' || args.length !== 3)) ||
    (args[2] && !['html', 'react', 'vue'].includes(args[2]))) {
  console.error('Usage: pnpm init:page <directory> [--framework html|react|vue]'); process.exit(2);
}
const target = resolve(args[0]), framework = args[2] || 'html';
const root = fileURLToPath(new URL('../', import.meta.url));
const files = new Map();
const copy = async (from, to) => files.set(to, await readFile(join(root, from)));
for (const file of ['LICENSE', 'NOTICE']) await copy(file, file);
const assets = framework === 'html' ? 'prism/' : 'packages/foundation/';
for (const file of ['specimen.svg', 'crest.svg', 'seal.svg', 'vine.svg', 'rake.svg',
  ...(await readdir(join(root,'packages/foundation/fonts'))).filter(f => /\.(woff2|txt)$/.test(f)).map(f => 'fonts/' + f)]) {
  await copy('packages/foundation/' + file, assets + file);
}
const json = value => JSON.stringify(value, null, 2) + '\n';
const manifest = async path => JSON.parse(await readFile(join(root, path, 'package.json'), 'utf8'));
const base = await manifest('.');
const skill = await readFile(join(root, 'tools/starters/prism-frontend.md'), 'utf8');
const entry = framework === 'html' ? 'index.html' : framework === 'react' ? 'src/main.tsx' : 'src/App.vue';
files.set('.agents/skills/prism-frontend/SKILL.md', skill.replace('{{version}}', base.version)
  .replace('{{entry}}', '../../../' + entry).replaceAll('{{foundation}}', framework === 'html' ? '../../../prism' : '../../../packages/foundation')
  .replace('{{verify}}', framework === 'html' ? '直接打开 `index.html` 验证主题和交互。' : '运行 `pnpm check` 验证类型，运行 `pnpm build` 验证生产构建。'));
if (framework === 'html') {
  await copy('tools/starters/html/index.html', 'index.html');
  for (const name of ['tokens.css', 'components.css', 'presets.css', 'iris.svg', 'dusk.svg', 'frond.svg', 'theme.browser.js']) await copy('packages/foundation/' + name, 'prism/' + name);
} else {
  const require = createRequire(import.meta.url);
  execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', join(root, 'packages', framework)], { stdio: 'inherit' });
  const adapter = await manifest('packages/' + framework), example = await manifest('examples/frameworks');
  const dependencies = Object.fromEntries(Object.entries(example.dependencies).filter(([key]) =>
    key === '@prism-ui/foundation' || key === adapter.name || (framework === 'vue' ? key === 'vue' : key === 'react' || key === 'react-dom')));
  const devDependencies = { vite: base.devDependencies.vite, typescript: base.devDependencies.typescript,
    ...(framework === 'vue' ? { '@vitejs/plugin-vue': base.devDependencies['@vitejs/plugin-vue'], 'vue-tsc': base.devDependencies['vue-tsc'] } : example.devDependencies) };
  const checker = framework === 'vue' ? 'vue-tsc --noEmit' : 'tsc --noEmit';
  files.set('package.json', json({ name: 'luminous-verse-starter', version: '0.1.0', private: true, type: 'module', author: 'young86', license: base.license,
    scripts: { dev: 'vite', check: checker, build: checker + ' && vite build' }, dependencies, devDependencies }));
  const { compilerOptions } = JSON.parse(await readFile(join(root, 'tsconfig.adapters.json'), 'utf8'));
  files.set('tsconfig.json', json({ compilerOptions: { ...compilerOptions, declaration: false, noEmit: true }, include: ['src'] }));
  files.set('.gitignore', 'node_modules/\n/dist/\n');
  files.set('pnpm-workspace.yaml', 'packages:\n  - packages/*\nallowBuilds:\n  esbuild: true\n');
  await copy('packages/foundation/package.json', 'packages/foundation/package.json');
  for (const file of ['tokens.css', 'components.css', 'presets.css', 'editorial.css', 'iris.svg', 'dusk.svg', 'frond.svg', 'tokens.json', 'theme.mjs', 'theme.d.mts']) await copy('packages/foundation/' + file, 'packages/foundation/' + file);
  const { devDependencies: _developmentOnly, ...runtime } = adapter;
  files.set('packages/' + framework + '/package.json', json(runtime));
  for (const file of ['dist/index.js', 'dist/index.d.ts']) await copy('packages/' + framework + '/' + file, 'packages/' + framework + '/' + file);
  await copy('tools/starters/page.css', 'src/page.css');
  if (framework === 'vue') {
    await copy('tools/starters/vue/App.vue', 'src/App.vue');
    files.set('src/main.ts', "import { createApp } from 'vue';\nimport App from './App.vue';\ncreateApp(App).mount('#app');\n");
    files.set('vite.config.mjs', "import vue from '@vitejs/plugin-vue';\nexport default { plugins: [vue()] };\n");
  } else await copy('tools/starters/react/main.tsx', 'src/main.tsx');
  const script = framework === 'vue' ? 'main.ts' : 'main.tsx';
  files.set('index.html', '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="author" content="young86"><title>Service capacity</title></head>\n<body><div id="app"></div><script type="module" src="./src/' + script + '"></script></body></html>\n');
}
for (const path of files.keys()) {
  try { await access(join(target, path)); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
  throw new Error('Existing file: ' + join(target, path));
}
const created = [];
try {
  for (const [path, contents] of files) {
    const destination = join(target, path);
    await mkdir(dirname(destination), { recursive: true });
    const handle = await open(destination, 'wx');
    created.push(destination);
    try { await handle.writeFile(contents); } finally { await handle.close(); }
  }
} catch (error) {
  await Promise.all(created.map(path => unlink(path)));
  throw error;
}
console.log(framework === 'html' ? 'Created ' + join(target, 'index.html') : 'Created ' + target + '. Run pnpm install and pnpm dev in that directory.');
