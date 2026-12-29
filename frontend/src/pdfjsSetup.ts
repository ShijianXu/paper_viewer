import { pdfjs } from 'react-pdf'

pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

/** Options for every PDF this app loads. The data folders are served at /pdfjs/ (see
 * vite.config.ts). Without the character maps, text in fonts that aren't embedded and use a
 * predefined CJK encoding (common in Chinese PDFs) renders blank or garbled and can't be found
 * by quotes. One shared object, as react-pdf reloads the document when its options change. */
export const pdfjsOptions = {
  cMapUrl: '/pdfjs/cmaps/',
  cMapPacked: true,
  standardFontDataUrl: '/pdfjs/standard_fonts/',
  wasmUrl: '/pdfjs/wasm/',
  iccUrl: '/pdfjs/iccs/',
} as const

export { pdfjs }
