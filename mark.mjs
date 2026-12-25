// The Timefusions "t" and its six treatments, one per tool.
// Everything is drawn in the logo's own 48-unit grid (see favicon.svg).
export const T = 'M20 10h8v10h9v7h-9v7q0 4 8 2v7q-16 4-16-9v-7h-7v-7h7z';

const r = n => +n.toFixed(2);

// Outline of the foot: where the curve's top and bottom edges sit at a given x.
const footTop = x => { const t = Math.sqrt(Math.max(0, (x - 28) / 8)); return 34 + 8 * t - 6 * t * t; };
const footBottom = x => { const t = 1 - Math.sqrt((x - 20) / 16); return (1 - t) ** 2 * 43 + 2 * t * (1 - t) * 47 + t * t * 34; };

// Slice the t into vertical bars, so it can move like a sound level meter.
export function bars(count = 20, fill = .68) {
  const pitch = 24 / count, w = pitch * fill, out = [];
  for (let i = 0; i < count; i++) {
    const x = 13 + pitch * (i + .5);
    const parts = x < 20 ? [[20, 27]] : x < 28 ? [[10, footBottom(x)]] : [[20, 27]];
    if (x >= 28 && x < 36) parts.push([footTop(x), footBottom(x)]);
    for (const [a, b] of parts) out.push(`<rect class="bar" data-col="${i}" data-a="${r(a)}" data-b="${r(b)}" x="${r(x - w / 2)}" y="${r(a)}" width="${r(w)}" height="${r(b - a)}" rx="${r(w / 2)}"/>`);
  }
  return out.join('');
}

const checker = (id, size) => `<pattern id="${id}" width="${size * 2}" height="${size * 2}" patternUnits="userSpaceOnUse"><rect width="${size * 2}" height="${size * 2}" fill="#fff"/><path d="M0 0h${size}v${size}h-${size}zM${size} ${size}h${size}v${size}h-${size}z" fill="#ffd3e2"/></pattern>`;
const corners = (x, y, w, h, l) => `M${x} ${y + l}v-${l}h${l}M${x + w - l} ${y}h${l}v${l}M${x + w} ${y + h - l}v${l}h-${l}M${x + l} ${y + h}h-${l}v-${l}`;
const nodes = [[20, 10], [28, 10], [37, 20], [37, 27], [36, 36], [36, 43], [13, 27], [13, 20], [28, 27], [20, 34]];

// Small still versions for the directory and page headings.
const minis = {
  audiolift: () => bars(9, .62),
  clipturn: () => `<path d="${T}" transform="rotate(-14 25 27)"/><path class="line" d="${corners(10.5, 7.5, 29, 39, 5)}"/>`,
  clearcut: p => `<defs>${checker(p + 'chk', 2.5)}</defs><path d="M25 7h15v40h-15z" fill="url(#${p}chk)"/><path d="${T}"/>`,
  tempo: p => `<defs><clipPath id="${p}lvl"><path d="M0 25h48v23h-48z"/></clipPath></defs><path d="${T}" opacity=".28"/><path d="${T}" clip-path="url(#${p}lvl)"/>`,
  bodymetric: () => `<path d="${T}" transform="translate(2 -1.5)"/><path class="line" d="M10 8.5v33M8 8.5h4M8 41.5h4M15 46h24M15 44v4M39 44v4"/>`,
  vectormint: () => `<path class="line" d="${T}"/>${nodes.map(([x, y]) => `<rect x="${x - 1.5}" y="${y - 1.5}" width="3" height="3"/>`).join('')}`,
  pdf: () => `<path class="line a" d="${T}" transform="rotate(-13 25 40)"/><path class="line b" d="${T}" transform="rotate(12 25 40)"/><path d="${T}"/>`,
  pixelpress: () => `<path class="squash" d="${T}" transform="translate(0 9.5) scale(1 .64)"/><path class="a" d="M9 9h32v4H9z"/><path class="b" d="M9 43h32v4H9z"/>`,
  qr: p => `<defs><clipPath id="${p}t"><path d="${T}"/></clipPath></defs><g clip-path="url(#${p}t)">${Array.from({ length: 108 }, (_, i) => [13 + (i % 9) * 2.7, 10 + Math.floor(i / 9) * 3.1, i]).filter(([, , i]) => (i * 7) % 11).map(([x, y]) => `<rect x="${r(x)}" y="${r(y)}" width="2.3" height="2.7"/>`).join('')}</g><path class="line a" d="${corners(9, 7.5, 32, 40, 7)}"/>`,
  text: p => `<defs><clipPath id="${p}t"><path d="${T}"/></clipPath></defs><g clip-path="url(#${p}t)">${Array.from({ length: 11 }, (_, i) => `<rect class="${i % 2 ? 'a' : 'b'}" x="${13 + (i % 3)}" y="${r(10.4 + i * 3.1)}" width="${25 - (i % 4) * 2}" height="2"/>`).join('')}</g>`,
  unitslide: () => `<path d="${T}" transform="translate(3 -2)"/><path class="line" d="M10 8v38h31${Array.from({ length: 9 }, (_, i) => `M10 ${10 + i * 4}h${i % 2 ? 2 : 4}`).join('')}${Array.from({ length: 7 }, (_, i) => `M${14 + i * 4} 46v-${i % 2 ? 4 : 2}`).join('')}"/>`,
  latchkey: () => `<g class="a"><path d="${T}" transform="translate(-3 -3) scale(.82) translate(4 3)"/><path d="M21 37h6v11h-6zM26 39h6v3h-6zM26 44.5h4v3h-4z"/></g>`,
};
let serial = 0;
export const mini = id => `<svg class="mini" viewBox="6 5 38 44" aria-hidden="true">${minis[id]('m' + serial++)}</svg>`;

// Full-size scenes for the home page stage. stage.js brings them to life.
const knob = '<g class="knob"><circle r="1.5"/><circle r="4" class="hit"/></g>';
export const scenes = {
  audiolift: `<rect class="grab" x="9" y="6" width="32" height="44"/>${bars()}`,
  clipturn: `<defs><clipPath id="crop"><rect/></clipPath></defs><path class="ghost spin" d="${T}"/><g clip-path="url(#crop)"><path class="spin" d="${T}"/></g><rect class="frame"/><g>${'<g class="corner"><circle r="3.4" class="hit"/><path class="line"/></g>'.repeat(4)}</g>`,
  clearcut: `<defs>${checker('chk', 1.5)}<clipPath id="left"><rect x="-1" y="7" width="30" height="42"/></clipPath></defs><rect class="grab-x" x="-1" y="7" width="52" height="42" fill="url(#chk)"/><g clip-path="url(#left)" class="scenery"><path d="M-1 7h52v42h-52z" fill="#ffd9a0"/><circle cx="41" cy="16" r="5.5" fill="#ff5c4d"/><path d="M-1 31q9-11 18-3t17-5 17 4v22h-52z" fill="#f2679a"/><path d="M-1 39q12-9 25-2t27-3v15h-52z" fill="#7d1f6b"/></g><path d="${T}" class="subject"/><g class="wipe"><path class="line" d="M0 5.5v45"/><circle cy="30.5" r="2.4"/><path class="arrows" d="M-.7 29.6l-.9.9.9.9M.7 29.6l.9.9-.9.9"/></g>`,
  tempo: `<defs><clipPath id="level"><rect x="0" y="20" width="50" height="40"/></clipPath></defs><path d="${T}" class="empty"/><path d="${T}" clip-path="url(#level)"/><rect class="grab-y" x="11" y="8" width="28" height="38"/><g class="mark"><path class="line" d="M6 0h5.5"/><circle cx="6" r="1.5"/><circle cx="6" r="4" class="hit"/></g><text class="digits" x="29.2" y="18.3">0:40</text>`,
  bodymetric: `<path d="${T}" class="body"/><g class="height"><path class="line"/>${knob}<text/></g><g class="weight"><path class="line"/>${knob}<text/></g><text class="digits">22.5</text>`,
  vectormint: `<g class="pixels"></g><path class="shape" d="${T}"/><path class="arms"/><g class="nodes"></g>`,
};
