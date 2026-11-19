import { routeSlugs } from '../i18n/routes.js';
/** Public assets must also resolve under a GitHub Pages repository subpath. */
export function asset(file) {
  const base = import.meta.env.BASE_URL;
  return `${base.endsWith('/') ? base : `${base}/`}assets/${file}`;
}

/** Routes share the public base, including on GitHub Pages. */
export function page(route = '', lang = 'es') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const key = route.replace(/^\/|\/$/g, '');
  const slug = routeSlugs[key]?.[lang] ?? key;
  return base + '/' + (lang === 'es' ? '' : lang + '/') + (slug ? slug + '/' : '');
}
export function routeKey(pathname) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const parts = pathname.slice(base.length).split('/').filter(Boolean);
  const lang = ['en', 'pt'].includes(parts[0]) ? parts.shift() : 'es';
  const slug = parts.join('/');
  return Object.keys(routeSlugs).find(key => routeSlugs[key][lang] === slug) || '';
}
