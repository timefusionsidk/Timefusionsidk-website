// Page furniture and the home page. Tool names and text live here; build.mjs holds the other pages.
import { T, mini, scenes } from './mark.mjs';

// have / get: what someone brings to the tool, and what they leave with.
const tools = [
  { id: 'audiolift', name: 'AudioLift', job: 'Audio from video', desc: 'Turn a video into an audio file. Choose formats including MP3, WAV and M4A, then save the result.', have: 'A video', get: 'Its audio, as an MP3, WAV or M4A' },
  { id: 'clipturn', name: 'ClipTurn', job: 'Quick video edits', desc: 'Trim, reverse, rotate and crop your video with simple controls, right in your browser.', have: 'A clip that isn’t quite right', get: 'The same clip, trimmed, reversed, rotated or cropped' },
  { id: 'clearcut', name: 'ClearCut', job: 'Background removal', desc: 'Remove an image background and download a transparent PNG for your next design.', have: 'A photo with a busy background', get: 'Just the subject, as a transparent PNG' },
  { id: 'tempo', name: 'Tempo', job: 'Timer and stopwatch', desc: 'Set a countdown for your next task or measure elapsed time with a stopwatch.', have: 'A task to get through', get: 'A countdown or stopwatch to do it by' },
  { id: 'bodymetric', name: 'BodyMetric', job: 'BMI, explained', desc: 'Calculate BMI from height and weight, with explanations and the limitations of the result.', have: 'Your height and weight', get: 'Your BMI, and what it can’t tell you' },
  { id: 'vectormint', name: 'VectorMint', job: 'Image to SVG', desc: 'Convert images into downloadable SVG artwork with adjustable colours and detail, directly in your browser.', have: 'A flat image', get: 'SVG artwork you can edit' },
];
const link = id => id === 'vectormint' ? 'https://vectormint-wheat.vercel.app' : `https://${id}.timefusionsidk.com`;

// Controls beside the stage. Each repeats what dragging the logo does, for keyboards and screen readers.
const range = (id, label, min, max, value) => `<label class="range"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" value="${value}"></label>`;
const controls = {
  audiolift: ['Drag across the bars to play them.', '<button type="button" id="play">Play the logo</button>'],
  clipturn: ['Spin the logo, or pull a corner to crop it.', range('turn', 'Rotate', -180, 180, -14) + '<button type="button" id="flip">Flip</button>'],
  clearcut: ['Pull the handle to wipe the background away.', range('wipe', 'Remove', 0, 100, 52)],
  tempo: ['Drag the level to set up to a minute.', range('seconds', 'Seconds', 0, 60, 40) + '<button type="button" id="start">Start</button><span class="say" id="tempo-say" role="status"></span>'],
  bodymetric: ['Pull either measure. BMI is a rough guide, not a diagnosis.', range('cm', 'Height', 140, 200, 170) + range('kg', 'Weight', 40, 110, 65) + '<output class="sr" id="bmi" for="cm kg"></output>'],
  vectormint: ['Pull any point to reshape the logo.', range('detail', 'Detail', 0, 5, 5) + '<button type="button" id="reset">Reset</button>'],
};

const brand = `<a href="/" class="brand" aria-label="Timefusions home"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13"/><path d="${T}"/></svg>timefusions</a>`;
const header = look => `<header data-tool="${look}">${brand}<nav aria-label="Main"><a href="/#tools">Tools</a><a href="/about">About</a><a href="/contact">Contact</a></nav></header>`;
export const footer = `<footer>${brand}<p>Small tools. More possibilities.</p><nav aria-label="Footer"><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><button type="button" id="privacy-choice">Cookie preferences</button></nav><small>© ${new Date().getFullYear()} Timefusions</small></footer>`;

const art = tools.map(({ id }, i) => `<g id="scene-${id}"${i ? ' hidden' : ''}>${scenes[id]}</g>`).join('');
const panels = tools.map(({ id, name, desc }, i) => `<div class="panel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${i ? ' hidden' : ''}><div class="info"><h2>${name}</h2><p>${desc}</p><a class="primary" href="${link(id)}">Open ${name}</a></div><div class="try"><p>${controls[id][0]}</p><div>${controls[id][1]}</div></div></div>`).join('');
const tabs = tools.map(({ id, name, job }, i) => `<button type="button" role="tab" id="tab-${id}" data-tool="${id}" aria-controls="panel-${id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><strong>${name}</strong><span>${job}</span></button>`).join('');
const stage = `<div class="stage" data-tool="audiolift"><div class="flood" hidden></div><div class="intro"><h1>Small tasks. Sorted.</h1><p>Six free browser tools, no account needed. Pick one and try it on our logo.</p></div><div class="tabs" role="tablist" aria-label="Tools">${tabs}</div><svg class="art" viewBox="-5 5 60 46" aria-hidden="true">${art}</svg>${panels}</div>`;

const rows = tools.map(({ id, name, have, get }) => `<li data-tool="${id}"><a href="${link(id)}"><span class="tile">${mini(id)}</span><span class="have"><small>You have</small>${have}</span><span class="get"><small>You get</small>${get}</span><span class="open">Open ${name}</span></a></li>`).join('');
const directory = `<section class="directory" id="tools" aria-labelledby="tools-title"><h2 id="tools-title">What have you got?</h2><ul>${rows}</ul></section>`;

const promise = `<section class="promise" data-tool="audiolift"><div class="window"><div class="chrome" aria-hidden="true"><i></i><i></i><i></i><span>Your browser</span></div><h2>Your files stay in here.</h2><p>Our media tools process the files you pick on your own device. Large files and AI models can take more time or memory, especially on phones.</p></div><div class="asides"><div><h3>One tool, one job</h3><p>No accounts to create and no complicated setup. The controls get you straight to the task.</p></div><div><h3>Stuck, or got an idea?</h3><p><a href="/contact">Send us a message</a> and tell us about it.</p></div></div></section>`;

export const home = stage + directory + promise;

// Colour and logo treatment for the heading of each inner page.
const looks = { about: 'vectormint', contact: 'tempo', privacy: 'clearcut', terms: 'bodymetric', 404: 'clipturn' };

// On inner pages the title and lead sit in the coloured band, the rest below it.
export function layout(path, body) {
  if (!path) return `${header('audiolift')}<main id="main">${body}</main>`;
  const look = looks[path], lead = body.indexOf('<p class="lead">');
  const cut = lead < 0 ? body.indexOf('</h1>') + 5 : body.indexOf('</p>', lead) + 4;
  return `${header(look)}<main id="main"><div class="band" data-tool="${look}"><div>${body.slice(0, cut)}</div>${mini(look)}</div><div class="document">${body.slice(cut)}</div></main>`;
}
