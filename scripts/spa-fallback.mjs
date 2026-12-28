// GitHub Pages has no SPA rewrite. Serving 404.html as a copy of index.html lets
// deep links such as /product/ember boot the router instead of returning a 404.
import { copyFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const dist = 'dist';
if (!existsSync(`${dist}/index.html`)) {
  console.error('dist/index.html missing — run vite build first.');
  process.exit(1);
}
await copyFile(`${dist}/index.html`, `${dist}/404.html`);
await writeFile(`${dist}/.nojekyll`, '');
console.log('SPA fallback written to dist/404.html');
