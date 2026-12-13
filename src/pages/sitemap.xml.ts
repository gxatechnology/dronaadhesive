import type { APIRoute } from 'astro';
import { PRODUCTS } from '../data/products';

const SITE = 'https://www.dronaadhesive.com';

const STATIC_ROUTES = [
  '/',
  '/about/',
  '/products/',
  '/applications/',
  '/industries/',
  '/certifications/',
  '/dealers/',
  '/contact/',
  '/privacy-policy/',
  '/terms/',
];

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().split('T')[0];
  const urls = [
    ...STATIC_ROUTES.map((path) => ({
      loc: `${SITE}${path}`,
      priority: path === '/' ? '1.0' : path === '/products/' ? '0.9' : '0.8',
    })),
    ...PRODUCTS.map((p) => ({
      loc: `${SITE}/products/${p.slug}/`,
      priority: '0.8',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
