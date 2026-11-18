import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const github = process.env.DEPLOY_TARGET === 'github';
const [owner = '', repository = ''] = (process.env.GITHUB_REPOSITORY || '').split('/');
const repositoryBase = repository && !repository.endsWith('.github.io') ? `/${repository}/` : '/';
const base = process.env.SITE_BASE || (github ? repositoryBase : '/');
const site = process.env.SITE_URL || (github && owner
  ? `https://${owner}.github.io`
  : 'https://panera-rosa-propuesta-web-nov26.statelyring.chatgpt.site');

export default defineConfig({
  output: 'static',
  site,
  base,
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
});
