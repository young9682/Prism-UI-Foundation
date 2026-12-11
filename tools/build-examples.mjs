import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import vue from '@vitejs/plugin-vue';

for (const framework of ['react', 'vue']) {
  const root = fileURLToPath(new URL('../examples/frameworks/' + framework + '/', import.meta.url));
  await build({
    root, configFile: false, publicDir: false, base: './',
    plugins: framework === 'vue' ? [vue()] : [],
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      emptyOutDir: false,
      lib: { entry: root + (framework === 'react' ? 'main.tsx' : 'main.ts'), name: 'PrismExample', formats: ['iife'], fileName: () => 'app.js' }
    }
  });
}
