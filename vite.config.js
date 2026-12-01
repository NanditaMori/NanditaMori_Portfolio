import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The live address of the site. Change it in ONE place:
//   - locally: VITE_SITE_URL in .env
//   - on Vercel: Settings → Environment Variables → VITE_SITE_URL
// It is used for the canonical link, link previews, structured data,
// robots.txt and sitemap.xml.
const DEFAULT_SITE_URL = 'https://nandita-mori.vercel.app';

function seoFiles(siteUrl) {
  return {
    name: 'seo-files',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
  process.env.VITE_SITE_URL = siteUrl; // fills %VITE_SITE_URL% in index.html

  return {
    plugins: [react(), seoFiles(siteUrl)],
  };
});
