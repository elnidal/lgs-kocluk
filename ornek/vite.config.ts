import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
// Örneği tek HTML dosyasına toplar.
export default defineConfig({
  root: __dirname,
  publicDir: false,
  resolve: { preserveSymlinks: true },
  build: { outDir: resolve(__dirname, '../ornek-cikti'), emptyOutDir: true, assetsInlineLimit: 1e8, cssCodeSplit: false },
  plugins: [react(), {
    name: 'tek-dosya', enforce: 'post',
    generateBundle(_, b) {
      const html = b['index.html'] as { source: string }
      for (const [ad, d] of Object.entries(b)) {
        if (d.type === 'chunk') { html.source = html.source.replace(/<script type="module"[^>]*><\/script>/, '').replace('</body>', () => `<script type="module">${d.code.replaceAll('</script', '<\\/script')}</script></body>`); delete b[ad] }
        else if (ad.endsWith('.css')) { html.source = html.source.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${d.source}</style>`); delete b[ad] }
      }
    },
  }],
})
