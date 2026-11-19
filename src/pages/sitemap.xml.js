import { routeSlugs } from '../i18n/routes.js';
import { page } from '../lib/urls.js';
import { locales, languageTags } from '../i18n/index.js';
export function GET({ site }) {
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  const absolute = (route, lang) => escape(new URL(page(route, lang), site).href);
  const urls = Object.keys(routeSlugs).flatMap(route => locales.map(lang => `<url><loc>${absolute(route, lang)}</loc>${locales.map(code => `<xhtml:link rel="alternate" hreflang="${languageTags[code]}" href="${absolute(route, code)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${absolute(route, 'es')}"/></url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
