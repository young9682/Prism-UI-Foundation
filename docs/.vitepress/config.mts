import { defineConfig } from 'vitepress';

const pages = [
  { text: '开始使用', link: '/' }, { text: 'Studio 工作台', link: '/studio' }, { text: '组件接入', link: '/integration' },
  { text: '业务模板', link: '/templates' }, { text: '迁移与检查', link: '/migration' }
];
export default defineConfig({
  lang: 'zh-CN', title: 'Prism UI Foundation', description: 'Prism 主题、组件、模板与迁移指南',
  base: '/guide/', outDir: '../guide',
  head: [['meta', { name: 'author', content: 'young86' }]],
  transformHtml: html => html.replace(/\s*<meta name="generator"[^>]*>/g, ''),
  themeConfig: {
    sidebar: pages, nav: [{ text: '业务模板', link: '/templates' }], search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/young9682/Prism-UI-Foundation' }]
  }
});
