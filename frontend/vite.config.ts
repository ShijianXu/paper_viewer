import { createReadStream, cpSync, existsSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, normalize, sep } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// PDF.js loads some data files at run time: character maps (needed for Chinese, Japanese and
// Korean text in PDFs whose fonts aren't embedded), the standard fonts, wasm image decoders and
// colour profiles. Serve them at /pdfjs/<folder>/ from node_modules in development and copy
// them into the build. pdfjsOptions in src/pdfjsSetup.ts points PDF.js at them.
const PDFJS_DIR = dirname(createRequire(import.meta.url).resolve('pdfjs-dist/package.json'))
const PDFJS_ASSETS = ['cmaps', 'standard_fonts', 'wasm', 'iccs']

function pdfjsAssets(): Plugin {
  let outDir = 'dist'
  return {
    name: 'pdfjs-assets',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir)
    },
    configureServer(server) {
      server.middlewares.use('/pdfjs', (req, res, next) => {
        const rel = normalize(decodeURIComponent((req.url ?? '').split('?')[0])).replace(/^[/\\]+/, '')
        const top = rel.split(sep)[0]
        const file = join(PDFJS_DIR, rel)
        if (!PDFJS_ASSETS.includes(top) || !existsSync(file) || !statSync(file).isFile()) return next()
        if (file.endsWith('.wasm')) res.setHeader('Content-Type', 'application/wasm')
        createReadStream(file).pipe(res)
      })
    },
    closeBundle() {
      for (const name of PDFJS_ASSETS) {
        cpSync(join(PDFJS_DIR, name), join(outDir, 'pdfjs', name), { recursive: true })
      }
    },
  }
}

// In development, `npm run dev` serves the UI and forwards API calls to the backend.
export default defineConfig({
  plugins: [react(), pdfjsAssets()],
  server: {
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})
