// Page furniture: header, footer and the frame around each page's content.
import { T, mini } from './mark.mjs';
import { company } from './pages.mjs';

const brand = `<a href="/" class="brand" aria-label="Timefusionsidk home"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13"/><path d="${T}"/></svg>timefusionsidk</a>`;
const menu = [['services', 'Services'], ['products', 'Products'], ['lab', 'Lab'], ['tools', 'Free tools'], ['about', 'About']];
const links = path => menu.map(([p, t]) => `<a href="/${p}"${p === path ? ' aria-current="page"' : ''}>${t}</a>`).join('');
const header = (path, look, kind = 'part') => `<header data-${kind}="${look}">${brand}<nav aria-label="Main" class="wide">${links(path)}<a class="ask" href="/contact">Start a project</a></nav><details class="narrow"><summary>Menu</summary><nav aria-label="Main">${links(path)}<a href="/contact">Start a project</a></nav></details></header>`;

export const footer = `<footer>${brand}<p>Software, products, electronics, robotics and research.</p><nav aria-label="Footer">${links()}<a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><button type="button" id="privacy-choice">Cookie preferences</button></nav><small>© ${new Date().getFullYear()} Timefusionsidk</small></footer>`;

export const scripts = path => (company[path]?.scripts || (path === 'contact' ? ['play.js'] : [])).map(s => `<script src="/${s}" defer></script>`).join('');

// Colour and logo treatment for the heading of the plain pages.
const looks = { contact: 'tempo', privacy: 'clearcut', terms: 'bodymetric', 404: 'clipturn' };
const briefBox = `<div class="brief-box"><label for="brief">What do you want to make?</label><textarea id="brief" rows="4" placeholder="A booking site for my studio, with payments"></textarea><a class="primary" id="send">Open it as an email</a><p>Nothing is sent from this page. Your email app opens with the message ready to check. Or write to us directly:</p></div>`;

// On plain pages the title and lead sit in the coloured band, the rest below it.
export function layout(path, body) {
  const own = company[path];
  if (own) return `${header(path, own.look, path === 'tools' ? 'tool' : 'part')}<main id="main">${own.body}</main>`;
  const look = looks[path], lead = body.indexOf('<p class="lead">');
  const cut = lead < 0 ? body.indexOf('</h1>') + 5 : body.indexOf('</p>', lead) + 4;
  return `${header(path, look, 'tool')}<main id="main"><div class="band" data-tool="${look}"><div>${body.slice(0, cut)}</div>${mini(look)}</div><div class="document">${path === 'contact' ? briefBox : ''}${body.slice(cut)}</div></main>`;
}
