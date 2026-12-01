import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { routeSlugs } from '../src/i18n/routes.js';

const directory = path.resolve(process.env.VERIFY_DIR || 'dist');
const repository = (process.env.GITHUB_REPOSITORY || '').split('/')[1] || '';
const repositoryBase = repository && !repository.endsWith('.github.io') ? `/${repository}/` : '/';
const configuredBase = process.env.VERIFY_BASE || process.env.SITE_BASE || (process.env.DEPLOY_TARGET === 'github' ? repositoryBase : '/');
const base = `/${configuredBase.split('/').filter(Boolean).join('/')}${configuredBase === '/' ? '' : '/'}`;
const definitions = ['es', 'en', 'pt'].flatMap(lang => Object.keys(routeSlugs).map(key => ({ key, lang, route: [lang === 'es' ? '' : lang, routeSlugs[key][lang]].filter(Boolean).join('/') })));
const routes = definitions.map(definition => definition.route);
const titles = new Set();
let internalLinks = 0;
for (const { route, lang, key } of definitions) {
  const file = path.join(directory, route, 'index.html');
  assert.ok(fs.existsSync(file), `Missing route ${route || '/'}`);
  const html = fs.readFileSync(file, 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, `Duplicate HTML ids on ${route}`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `Expected one h1 on ${route}`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(lang + title), `Missing or duplicate title on ${route}`);
  titles.add(lang + title);
  assert.ok(html.includes(`data-locale="${lang}"`), `Incorrect locale on ${route}`);
  const tag = { es: 'es-AR', en: 'en', pt: 'pt-BR' }[lang];
  assert.ok(html.includes(`<html lang="${tag}"`), `Incorrect HTML language on ${route}`);
  assert.equal((html.match(/rel="alternate" hreflang=/g) || []).length, 4, `Language alternates missing on ${route}`);
  assert.equal((html.match(/data-language=/g) || []).length, 3, `Language switcher missing on ${route}`);
  for (const other of ['es', 'en', 'pt']) {
    const equivalent = base + [other === 'es' ? '' : other, routeSlugs[key][other]].filter(Boolean).join('/') + ((other !== 'es' || key) ? '/' : '');
    assert.ok(html.includes(`href="${equivalent}" lang=`), `Wrong equivalent route ${equivalent} on ${route}`);
  }
  assert.ok(html.includes('Astro v'), `Astro generator missing on ${route}`);
  assert.ok(html.includes('aria-labelledby="dialog-title"'), `Accessible dialog missing on ${route}`);
  const cardCount = (html.match(/<article class="dish /g) || []).length;
  assert.equal(cardCount, key === '' ? 3 : key === 'carta' ? 4 : 0, `Unexpected menu rendering on ${route}`);
  const currentUrl = new URL(`${base}${route ? route + '/' : ''}`, 'https://verify.invalid');
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const raw = match[1];
    const url = new URL(raw, currentUrl);
    if (url.origin !== currentUrl.origin) continue;
    assert.ok(url.pathname.startsWith(base), `URL must respect base ${base}: ${raw}`);
    let target = path.join(directory, decodeURIComponent(url.pathname.slice(base.length)));
    assert.ok(fs.existsSync(target), `Missing target ${raw} on ${route}`);
    if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
    assert.ok(fs.existsSync(target), `Missing HTML target ${raw}`);
    if (url.hash) {
      const targetHtml = fs.readFileSync(target, 'utf8');
      assert.ok(targetHtml.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `Missing anchor ${raw} on ${route}`);
    }
    internalLinks++;
  }
}
const sitemap = fs.readFileSync(path.join(directory, 'sitemap.xml'), 'utf8');
assert.equal((sitemap.match(/<loc>/g) || []).length, 18, 'Sitemap must include all language versions');
assert.ok(!fs.existsSync(path.join(directory, 'server')), 'Static output must not require a server');
const cssFiles = fs.readdirSync(path.join(directory, '_astro')).filter(file => file.endsWith('.css'));
assert.ok(cssFiles.length, 'No compiled stylesheet');
const css = cssFiles.map(file => fs.readFileSync(path.join(directory, '_astro', file), 'utf8')).join('\n');
assert.ok(css.includes('tailwindcss'), 'Tailwind compilation marker missing');
assert.ok(css.includes('.bg-paper') && css.includes('.flavor-selection'), 'Expected Tailwind theme/utilities not compiled');
assert.ok(css.includes('.stack-photo') && css.includes('.neon-section'), 'Custom visual effects missing');
assert.ok(css.includes('prefers-reduced-motion'), 'Reduced motion styling missing');
console.log(JSON.stringify({output: 'static', base, routes: routes.length, internalLinks, anchors: 'ok', assetReferences: 'ok', homeHighlights: 3, initialMenuCards: 4, tailwind: 'compiled', customEffects: 'present'}));
