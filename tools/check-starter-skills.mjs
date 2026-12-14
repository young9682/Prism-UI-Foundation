import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const generator = fileURLToPath(new URL('./init-page.mjs', import.meta.url));
const root = await mkdtemp(join(tmpdir(), 'luminous-starter-skills-'));
try {
  for (const [framework, entry] of [['html', 'index.html'], ['react', 'src/main.tsx'], ['vue', 'src/App.vue']]) {
    const target = join(root, framework);
    execFileSync(process.execPath, [generator, target, '--framework', framework]);
    const path = join(target, '.agents', 'skills', 'prism-frontend', 'SKILL.md');
    const skill = await readFile(path, 'utf8');
    assert.match(skill, /桌面并排[^。]*上下边界/, framework + ' loses desktop row alignment guidance');
    assert.match(skill, /手机[^。]*信息优先级[^。]*单列/, framework + ' loses mobile reading order guidance');
    assert.doesNotMatch(skill, /\{\{(?:version|entry|foundation|verify)\}\}/, framework + ' has an unresolved Skill placeholder');
    const links = Array.from(skill.matchAll(/\]\((\.\.\/[^)]+)\)/g), match => match[1]);
    const foundation = framework === 'html' ? 'prism' : 'packages/foundation';
    for (const item of [entry, foundation + '/tokens.css', foundation + '/components.css']) {
      assert(links.includes('../../../' + item), framework + ' missing a Skill link to ' + item);
    }
    for (const link of links) {
      assert((await stat(resolve(dirname(path), link))).isFile(), framework + ' invalid Skill link: ' + link);
    }
  }
} finally {
  await rm(root, { recursive: true, force: true });
}
console.log('Generated HTML, React and Vue Skills preserve layout guidance and local links.');
