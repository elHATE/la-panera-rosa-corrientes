import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const node = process.execPath;
const manifestPath = path.resolve('node_modules/astro/package.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const astro = path.resolve(path.dirname(manifestPath), typeof manifest.bin === 'string' ? manifest.bin : manifest.bin.astro);
const outDir = '.astro/github-pages-test';
const base = '/panera-pages-test/';
const env = { ...process.env, DEPLOY_TARGET: 'github', GITHUB_REPOSITORY: 'example/panera-pages-test', SITE_BASE: base, SITE_URL: 'https://example.github.io' };
const result = spawnSync(node, [astro, 'build', '--outDir', outDir], { env, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status || 1);
const verification = spawnSync(node, ['scripts/verify-build.mjs'], { env: { ...env, VERIFY_DIR: outDir, VERIFY_BASE: base }, stdio: 'inherit' });
process.exit(verification.status === 0 ? 0 : verification.status || 1);
