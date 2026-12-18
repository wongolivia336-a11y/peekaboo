import { defineConfig } from 'vite';

export default defineConfig({
  // Double-clicking index.html uses ./public/. Vite serves that directory at /.
  plugins: [{
    name: 'paper-cover',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replaceAll('./public/', '/'),
    },
  }],
  base: './',
  server: { host: '127.0.0.1', strictPort: true },
  build: {
    target: 'esnext',
    rollupOptions: { input: ['index.html', 'studio.html'] },
  },
});
