import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
process.env.NODE_ENV = 'production';
const { routes, paths, renderPage, catalogueCsv } = await import('../dist-ssr/entry-server.js');

const output = resolve('dist');
// Pages are fully prerendered, so the app script is only needed for interactivity:
// fetch it at low priority so the first-screen image and fonts get the bandwidth first.
const viteTemplate = await readFile(resolve(output, 'index.html'), 'utf8');
const template = viteTemplate.replace('<script type="module" crossorigin', '<script type="module" fetchpriority="low" crossorigin');
if (!template.includes('<script type="module" fetchpriority="low"')) throw new Error('App script tag not found in dist/index.html');
const escape = (text) => text.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character]);
for (const route of [...routes, '/404/']) {
  const page = renderPage(route);
  const html = template.replace(/<html\b[^>]*>/, `<html lang="${page.language}">`)
    .replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/, `<!--seo-head-start-->\n${page.head}\n<!--seo-head-end-->`)
    .replace('<div id="root"></div>', `<div id="root">${page.html}</div>`);
  if (!html.includes(page.html) || !html.includes(page.head)) throw new Error(`Static template markers missing: ${route}`);
  const file = route === '/404/' ? resolve(output, '404.html') : resolve(output, `.${route}`, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
const entries = paths.flatMap((path) => ['ru', 'kk'].map((locale) => {
  const localized = locale === 'kk' ? `/kk${path}` : path;
  const alternatives = [{ language: 'ru-KZ', path }, { language: 'kk-KZ', path: `/kk${path}` }, { language: 'x-default', path }];
  return `<url><loc>${escape(`https://arzu.com.kz${localized}`)}</loc>${alternatives.map((alternate) => `<xhtml:link rel="alternate" hreflang="${alternate.language}" href="${escape(`https://arzu.com.kz${alternate.path}`)}"/>`).join('')}</url>`;
}));
await writeFile(resolve(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('\n')}</urlset>\n`);
for (const locale of ['ru', 'kk']) await writeFile(resolve(output, `catalog-arzu-${locale}.csv`), catalogueCsv(locale));
console.log(`Generated ${routes.length} localized pages, 404, sitemap and two catalogue downloads.`);
