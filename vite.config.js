import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { PAGE_META, SITE_URL } from './src/constants/seo.js'

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Ganti satu tag di index.html; build gagal kalau tag-nya hilang, supaya SEO tidak rusak diam-diam
const replaceTag = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`Tag SEO tidak ditemukan di index.html: ${pattern}`)
  return html.replace(pattern, value)
}

const buildPageHtml = (home, { title, description, path, noindex }) => {
  let html = replaceTag(home, /<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
  html = replaceTag(html, /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '') // hanya di beranda
  if (noindex) {
    html = replaceTag(html, /(<meta name="robots" content=")[^"]*/, '$1noindex')
    return html.replace(/\s*<(?:link rel="canonical"|meta name="(?:description|twitter:card)"|meta property="og:)[^>]*>/g, '')
  }
  const url = SITE_URL + path
  html = replaceTag(html, /(<meta name="description" content=")[^"]*/, `$1${escapeHtml(description)}`)
  html = replaceTag(html, /(<meta property="og:description" content=")[^"]*/, `$1${escapeHtml(description)}`)
  html = replaceTag(html, /(<meta property="og:title" content=")[^"]*/, `$1${escapeHtml(title)}`)
  html = replaceTag(html, /(<meta property="og:url" content=")[^"]*/, `$1${url}`)
  return replaceTag(html, /(<link rel="canonical" href=")[^"]*/, `$1${url}`)
}

// HTML sendiri per halaman supaya <head> sudah benar tanpa menunggu JavaScript.
// Netlify menyajikan /price-list dari price-list.html; admin.html dipakai lewat public/_redirects.
const seoPages = () => ({
  name: 'seo-pages',
  apply: 'build',
  enforce: 'post',
  writeBundle({ dir }, bundle) {
    const home = String(bundle['index.html'].source)
    const { priceList, mabarVip, caraOrder, admin } = PAGE_META
    for (const page of [priceList, mabarVip, caraOrder, { ...admin, path: '/admin' }]) {
      writeFileSync(join(dir, `${page.path.slice(1)}.html`), buildPageHtml(home, page))
    }
  },
})

export default defineConfig({
  server: {
    host: true,
    port: 5173,
  },
  plugins: [
    react(),
    tailwindcss(),
    seoPages(),
  ],
})
