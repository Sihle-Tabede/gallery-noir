import { products } from '../src/data/catalogue.js';
import { journalPosts } from '../src/data/journal.js';

const pages = ['', '/gallery', '/marketplace', '/shop', '/about', '/blog', '/contact', '/privacy'];

/**
 * Puts the site's address into index.html (link previews on WhatsApp and Facebook do not run
 * JavaScript) and writes robots.txt and sitemap.xml for search engines.
 */
export const sitePlugin = (siteUrl) => ({
  name: 'gallery-noir-site',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
  generateBundle() {
    const paths = [
      ...pages,
      ...products.map((product) => `/shop/${product.slug}`),
      ...journalPosts.map((post) => `/blog/${post.slug}`),
    ];
    const urls = paths.map((path) => `  <url><loc>${siteUrl}${path || '/'}</loc></url>`).join('\n');
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n` });
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    });
  },
});
