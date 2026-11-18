import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const directory = path.resolve(process.env.VERIFY_DIR || 'dist');
const repository = (process.env.GITHUB_REPOSITORY || '').split('/')[1] || '';
const repositoryBase = repository && !repository.endsWith('.github.io') ? `/${repository}/` : '/';
const configuredBase = process.env.VERIFY_BASE || process.env.SITE_BASE || (process.env.DEPLOY_TARGET === 'github' ? repositoryBase : '/');
const base = `/${configuredBase.split('/').filter(Boolean).join('/')}${configuredBase === '/' ? '' : '/'}`;
const routes = ['', 'carta', 'sucursales', 'eventos', 'nosotros', 'preguntas-frecuentes'];
const titles = new Set();
let internalLinks = 0;
for (const route of routes) {
  const file = path.join(directory, route, 'index.html');
  assert.ok(fs.existsSync(file), `Missing route ${route || '/'}`);
  const html = fs.readFileSync(file, 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, `Duplicate HTML ids on ${route}`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `Expected one h1 on ${route}`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), `Missing or duplicate title on ${route}`);
  titles.add(title);
  assert.ok(html.includes('Astro v'), `Astro generator missing on ${route}`);
  assert.ok(html.includes('aria-labelledby="dialog-title"'), `Accessible dialog missing on ${route}`);
  const cardCount = (html.match(/<article class="dish /g) || []).length;
  assert.equal(cardCount, ['', 'carta'].includes(route) ? 4 : 0, `Unexpected menu rendering on ${route}`);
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
assert.ok(!fs.existsSync(path.join(directory, 'server')), 'Static output must not require a server');
const cssFiles = fs.readdirSync(path.join(directory, '_astro')).filter(file => file.endsWith('.css'));
assert.ok(cssFiles.length, 'No compiled stylesheet');
const css = cssFiles.map(file => fs.readFileSync(path.join(directory, '_astro', file), 'utf8')).join('\n');
assert.ok(css.includes('tailwindcss'), 'Tailwind compilation marker missing');
assert.ok(css.includes('.bg-paper') && css.includes('.grid-cols-4'), 'Expected Tailwind theme/utilities not compiled');
assert.ok(css.includes('.stack-photo') && css.includes('.neon-section'), 'Custom visual effects missing');
assert.ok(css.includes('prefers-reduced-motion'), 'Reduced motion styling missing');
console.log(JSON.stringify({output: 'static', base, routes: routes.length, internalLinks, anchors: 'ok', assetReferences: 'ok', initialMenuCards: 4, tailwind: 'compiled', customEffects: 'present'}));
