import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';

const icon = readFileSync(new URL('../../studio/prism.svg', import.meta.url)).toString('base64');
const pages = [
  { text: '开始使用', link: '/' }, { text: 'Studio 工作台', link: '/studio' }, { text: '组件接入', link: '/integration' },
  { text: '业务模板', link: '/templates' }, { text: '迁移与检查', link: '/migration' }
];
export default defineConfig({
  lang: 'zh-CN', title: 'Luminous Verse', description: 'Luminous Verse 主题、组件、模板与迁移指南',
  base: '/guide/', outDir: '../guide',
  head: [
    ['meta', { name: 'author', content: 'young86' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: 'data:image/svg+xml;base64,' + icon }]
  ],
  transformHtml: html => html.replace(/\s*<meta name="generator"[^>]*>/g, ''),
  themeConfig: {
    sidebar: pages, nav: [{ text: '业务模板', link: '/templates' }], search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/young9682/luminous-verse' }]
  }
});
