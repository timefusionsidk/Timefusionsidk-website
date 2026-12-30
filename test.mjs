import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const pages = ['index', 'services', 'samples', 'products', 'lab', 'tools', 'about', 'contact', 'privacy', 'terms', '404'];
const read = name => readFileSync(`dist/${name}`, 'utf8');
const html = Object.fromEntries(pages.map(name => [name, read(`${name}.html`)]));

for (const [name, page] of Object.entries(html)) {
  assert.equal((page.match(/<h1>/g) || []).length, 1, `${name} needs one h1`);
  assert.match(page, /<title>.+Timefusionsidk<\/title>/);
  assert.match(page, /rel="canonical"/);
  for (const [, target, anchor] of page.matchAll(/(?:href|src)="(\/[^"#]*)(?:#([^"]+))?/g)) {
    const file = target === '/' ? 'dist/index.html' : 'dist' + target;
    assert(existsSync(file) || existsSync(`${file}.html`), `Missing internal target ${target} on ${name}`);
    // #brief=… carries a message to the contact form, it is not an anchor.
    if (anchor && !anchor.startsWith('brief=')) assert(html[target === '/' ? 'index' : target.slice(1)].includes(`id="${anchor}"`), `Missing anchor ${target}#${anchor} on ${name}`);
  }
}

for (const part of ['services', 'products', 'electronics', 'robotics', 'research', 'tools']) assert(html.index.includes(`id="${part}"`), `Missing home chapter ${part}`);
for (const site of ['https://billorix.com', 'https://alivecap.timefusionsidk.com']) assert(html.products.includes(site));
for (const app of ['audiolift', 'clipturn', 'clearcut', 'tempo', 'bodymetric', 'vectormint', 'pdf', 'pixelpress', 'qr', 'text', 'unitslide', 'latchkey']) for (const page of [html.tools, html.products]) assert(page.includes(`https://${app}.timefusionsidk.com`), `Missing link to ${app}`);
for (const id of ['audiolift', 'clipturn', 'clearcut', 'tempo', 'bodymetric', 'vectormint']) for (const part of ['tab', 'panel', 'scene']) assert(html.tools.includes(`id="${part}-${id}"`), `Missing ${part} for ${id}`);

const shown = [...html.samples.matchAll(/<li id="([^"]+)"/g)].map(m => m[1]);
assert.equal(shown.length, 8);
for (const id of shown) {
  for (const n of [1, 2, 3]) assert(existsSync(`dist/samples/${id}-${n}.webp`), `Missing picture ${n} of ${id}`);
  assert(html.services.includes(`/samples#${id}`), `Services does not lead to ${id}`);
}

assert(!html.index.includes('G-WRK3R3D5NE'));
assert(!html.index.includes('googletagmanager.com'));
assert(read('analytics.js').includes('G-F653VYXS68'));
const xml = read('sitemap.xml');
assert.equal((xml.match(/<url>/g) || []).length, pages.length - 1);
assert(!xml.includes('/404'));
assert(read('robots.txt').includes('https://timefusionsidk.com/sitemap.xml'));
console.log('PASS: all eleven pages, internal links and anchors, product and tool destinations, metadata, consent-gated tag and sitemap checks.');
