import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const directory = path.resolve(process.env.VERIFY_DIR || 'dist');
const repository = (process.env.GITHUB_REPOSITORY || '').split('/')[1] || '';
const repositoryBase = repository && !repository.endsWith('.github.io') ? `/${repository}/` : '/';
const configuredBase = process.env.VERIFY_BASE || process.env.SITE_BASE || (process.env.DEPLOY_TARGET === 'github' ? repositoryBase : '/');
const base = `/${configuredBase.split('/').filter(Boolean).join('/')}${configuredBase === '/' ? '' : '/'}`;
const html = fs.readFileSync(path.join(directory, 'index.html'), 'utf8');
const stripBase = value => {
  const raw = value.split(/[?#]/)[0];
  if (raw.startsWith('/') && base !== '/') {
    assert.ok(raw.startsWith(base), `Asset must respect base ${base}: ${value}`);
    return raw.slice(base.length);
  }
  return raw.replace(/^\//, '');
};
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(ids.length, new Set(ids).size, 'Duplicate HTML ids');
for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]), `Missing anchor ${match[1]}`);
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const url = match[1];
  if (/^(?:https?:|data:|#|mailto:)/.test(url)) continue;
  assert.ok(fs.existsSync(path.join(directory, stripBase(url))), `Missing asset ${url}`);
}
assert.ok(html.includes('Astro v'), 'Astro generator not found');
assert.equal((html.match(/<article class="dish /g) || []).length, 4, 'Menu must be rendered before client JS');
assert.ok(html.includes('aria-labelledby="dialog-title"'), 'Accessible dialog name missing');
assert.ok(!fs.existsSync(path.join(directory, 'server')), 'Static output must not require a server');
const cssFiles = fs.readdirSync(path.join(directory, '_astro')).filter(file => file.endsWith('.css'));
assert.ok(cssFiles.length, 'No compiled stylesheet');
const css = cssFiles.map(file => fs.readFileSync(path.join(directory, '_astro', file), 'utf8')).join('\n');
assert.ok(css.includes('tailwindcss'), 'Tailwind compilation marker missing');
assert.ok(css.includes('.bg-paper') && css.includes('.grid-cols-4'), 'Expected Tailwind theme/utilities not compiled');
assert.ok(css.includes('.stack-photo') && css.includes('.neon-section'), 'Custom visual effects missing');
assert.ok(css.includes('prefers-reduced-motion'), 'Reduced motion styling missing');
console.log(JSON.stringify({output: 'static', base, anchors: 'ok', assetReferences: 'ok', initialMenuCards: 4, tailwind: 'compiled', customEffects: 'present'}));
