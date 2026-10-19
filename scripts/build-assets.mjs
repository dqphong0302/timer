import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'dist');
// Only public site files are uploaded; source, configs and credentials stay local.
const publicPaths = ["index.html", "favicon.ico", "favicon.svg", "robots.txt", "sitemap.xml", "manifest.json", "manifest.webmanifest", "_headers", "_redirects", "css", "js", "assets", "vendor"];
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of publicPaths) {
  const source = resolve(root, entry);
  try { await stat(source); } catch (error) {
    if (error.code === 'ENOENT') continue;
    throw error;
  }
  await mkdir(resolve(output, entry, '..'), { recursive: true });
  await cp(source, resolve(output, entry), { recursive: true });
}
console.log('Built public assets in dist/');
