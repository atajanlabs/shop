import { defineConfig } from 'vite'

// GitHub Pages отдаёт папку docs из ветки main.
export default defineConfig({
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { ru: 'index.html', tk: 'tk/index.html' } },
  },
})
