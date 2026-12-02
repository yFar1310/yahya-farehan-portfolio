import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const root = resolve(process.env.STATIC_ROOT || 'out');
const basePath = (process.env.STATIC_BASE_PATH || '').replace(/\/$/, '');
const origin = 'http://export.test';
const failures = [];
const files = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else files.push(path);
  }
}
await walk(root);
const htmlFiles = files.filter(path => path.endsWith('.html'));
const routeFiles = htmlFiles.filter(path => !path.endsWith('/404.html') && !path.includes('/_not-found/'));
for (const file of routeFiles) {
  const html = await readFile(file, 'utf8');
  const relative = file.slice(root.length).replace(/index\.html$/, '');
  const pageUrl = new URL(`${basePath}${relative}`, origin);
  for (const match of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)) {
    const value = match[1].replace(/&amp;/g, '&');
    if (/^(?:https?:|mailto:|tel:|data:|blob:|\/\/)/.test(value)) continue;
    const url = new URL(value, pageUrl);
    if (basePath && url.pathname !== basePath && !url.pathname.startsWith(`${basePath}/`)) {
      failures.push(`${relative}: ${value} escapes basePath ${basePath}`);
      continue;
    }
    let target = resolve(root, `.${decodeURIComponent(url.pathname.slice(basePath.length)) || '/'}`);
    try {
      if ((await stat(target)).isDirectory()) target = resolve(target, 'index.html');
      await stat(target);
      if (url.hash && target.endsWith('.html')) {
        const targetHtml = target === file ? html : await readFile(target, 'utf8');
        const id = decodeURIComponent(url.hash.slice(1));
        if (!targetHtml.includes(`id="${id}"`) && !targetHtml.includes(`id='${id}'`)) failures.push(`${relative}: missing anchor ${value}`);
      }
    } catch { failures.push(`${relative}: missing ${value}`); }
  }
}
for (const file of files.filter(path => path.endsWith('.css'))) {
  const css = await readFile(file, 'utf8');
  for (const match of css.matchAll(/url\(["']?([^\s"')]+)["']?\)/g)) {
    if (/^(?:data:|https?:|\/\/)/.test(match[1])) continue;
    const target = match[1].startsWith('/') ? resolve(root, `.${match[1].slice(basePath.length)}`) : resolve(dirname(file), match[1]);
    try { await stat(target); } catch { failures.push(`${file.slice(root.length)}: missing CSS asset ${match[1]}`); }
  }
}
for (const required of ['index.html', 'sitemap.xml', 'robots.txt']) {
  if (!files.includes(resolve(root, required))) failures.push(`Missing required export: ${required}`);
}
console.log(`Checked ${routeFiles.length} HTML routes and ${files.length} exported files${basePath ? ` under ${basePath}` : ''}.`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log('All rendered internal links, anchors, image/script/style sources and CSS assets resolve.');
