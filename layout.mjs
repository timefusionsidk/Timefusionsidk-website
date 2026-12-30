// Page furniture: header, footer and the frame around each page's content.
import { T, mini } from './mark.mjs';
import { company } from './pages.mjs';

const brand = `<a href="/" class="brand" aria-label="Timefusionsidk home"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13"/><path d="${T}"/></svg>timefusionsidk</a>`;
const menu = [['services', 'Services'], ['samples', 'Samples'], ['products', 'Products'], ['lab', 'Lab'], ['tools', 'Free tools'], ['about', 'About']];
const links = path => menu.map(([p, t]) => `<a href="/${p}"${p === path ? ' aria-current="page"' : ''}>${t}</a>`).join('');
const header = (path, look, kind = 'part') => `<header data-${kind}="${look}">${brand}<nav aria-label="Main" class="wide">${links(path)}<a class="ask" href="/contact">Start a project</a></nav><details class="narrow"><summary>Menu</summary><nav aria-label="Main">${links(path)}<a href="/contact">Start a project</a></nav></details></header>`;

export const footer = `<footer>${brand}<p>Software, products, electronics, robotics and research.</p><nav aria-label="Footer">${links()}<a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><button type="button" id="privacy-choice">Cookie preferences</button></nav><small>© ${new Date().getFullYear()} Timefusionsidk</small></footer>`;

export const scripts = path => [...(company[path]?.scripts || (path === 'contact' ? ['play.js'] : [])), 'sfx.js'].map(s => `<script src="/${s}" defer></script>`).join('');

// Colour and logo treatment for the heading of the plain pages.
const looks = { contact: 'tempo', privacy: 'clearcut', terms: 'bodymetric', 404: 'clipturn' };
const wave = (c, w) => `<svg class="wave ${c}" viewBox="0 0 2400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30${`q${w / 4} -34 ${w / 2} 0t${w / 2} 0`.repeat(2400 / w)}V61H0z"/></svg>`;

// Contact: the t is on a pool float, happy that somebody is writing.
const moods = [['hi', 'Just saying hi'], ['idea', 'I have an idea'], ['question', 'Quick question'], ['broken', 'Something broke']];
const floaty = `<div class="floaty"><svg class="buddy" viewBox="0 0 400 330" aria-hidden="true"><circle class="sun" cx="196" cy="196" r="150"/><g class="bob"><ellipse class="hole" cx="200" cy="262" rx="142" ry="40"/><path class="ring" d="M58 262a142 40 0 0 1 284 0"/><path class="ring stripe" d="M58 262a142 40 0 0 1 284 0"/><g transform="rotate(-9 200 250) translate(47 -34) scale(6.1)"><path class="cup" d="M31.6 12.6h5l-.8 7.4h-3.4zM34.4 12.6l1.3-4.6 2.2-.5"/><path class="bod" d="${T}"/><g class="eyes"><circle cx="22.2" cy="15" r=".95"/><circle cx="25.8" cy="15" r=".95"/></g><path class="smile" d="M21.8 18.2q2.2 2.4 4.4 0"/><g class="shades"><path d="M18.6 12.7h10.8v1.9q-.3 2.5-2.6 2.5-2 0-2.4-2.3h-.8q-.4 2.3-2.4 2.3-2.3 0-2.6-2.5z"/><path class="glint" d="M20.2 14l1.1 0M25.6 14l1.1 0"/></g></g><path class="ring" d="M58 262a142 40 0 0 0 284 0"/><path class="ring stripe" d="M58 262a142 40 0 0 0 284 0"/></g></svg><button type="button" id="nudge" aria-label="Give the float a push"></button><p class="bubble" id="bubble" role="status">Hey! Take your time.</p><svg class="boat" viewBox="0 0 120 80" aria-hidden="true"><path d="M60 4L88 46H32z"/><path class="fold" d="M60 4v42H32z"/><path d="M4 42l28 4h56l28-4-24 34H28z"/></svg></div>`;
const note = `<form class="note" id="note"><fieldset><legend>What’s up?</legend>${moods.map(([v, t]) => `<label class="pick"><input type="radio" name="mood" value="${v}"${v === 'hi' ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><label for="brief">Your message</label><textarea id="brief" rows="6" placeholder="Hi! I was wondering…"></textarea><div class="off"><a class="primary" id="send">Open it in my email</a><button type="button" id="copy">Copy our address</button></div><p id="sent" role="status">This opens your own email app, so you get one last look before you press send.</p></form>`;
const contact = (head, rest) => `<main id="main"><section class="shore" data-part="products"><div class="hello">${head}</div>${wave('far', 600)}<div class="sea"></div>${floaty}<div class="near">${wave('', 400)}</div>${note}${wave('deep', 800)}</section><section class="deepsea"><div class="document">${rest}</div></section></main>`;

// On plain pages the title and lead sit in the coloured band, the rest below it.
export function layout(path, body) {
  const own = company[path];
  if (own) return `${header(path, own.look, path === 'tools' ? 'tool' : 'part')}<main id="main">${own.body}</main>`;
  const look = looks[path], lead = body.indexOf('<p class="lead">');
  const cut = lead < 0 ? body.indexOf('</h1>') + 5 : body.indexOf('</p>', lead) + 4;
  if (path === 'contact') return header(path, look, 'tool') + contact(body.slice(0, cut), body.slice(cut));
  return `${header(path, look, 'tool')}<main id="main"><div class="band" data-tool="${look}"><div>${body.slice(0, cut)}</div>${mini(look)}</div><div class="document">${body.slice(cut)}</div></main>`;
}
