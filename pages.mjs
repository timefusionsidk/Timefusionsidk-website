// The company pages. build.mjs adds contact, the policies and the 404 page.
import { T, mini, scenes, bars } from './mark.mjs';
import { samples, peek } from './samples.mjs';

const go = (href, text) => `<a class="primary" href="${href}">${text}</a>`;
const band = (part, title, lead, art = '') => `<div class="band" data-part="${part}"><div><h1>${title}</h1><p class="lead">${lead}</p></div>${art}</div>`;
const mark = (cls = '') => `<svg class="mini ${cls}" viewBox="6 5 38 44" aria-hidden="true"><path d="${T}"/></svg>`;

/* ---------- Free tools ---------- */

// have / get: what someone brings to the tool, and what they leave with.
const tools = [
  { id: 'audiolift', name: 'AudioLift', job: 'Audio from video', desc: 'Pull the sound out of a video. Trim it, then save it as MP3, M4A, OGG, FLAC or WAV.', have: 'A video', get: 'Its audio, as an MP3, M4A, OGG, FLAC or WAV' },
  { id: 'clipturn', name: 'ClipTurn', job: 'Quick video edits', desc: 'Trim, reverse, rotate and crop your video with simple controls, right in your browser.', have: 'A clip that isn’t quite right', get: 'The same clip, trimmed, reversed, rotated or cropped' },
  { id: 'clearcut', name: 'ClearCut', job: 'Background removal', desc: 'Cut a photo’s background away, then keep it clear or slide new paper in underneath.', have: 'A photo with a busy background', get: 'Just the subject, as a transparent PNG' },
  { id: 'tempo', name: 'Tempo', job: 'Timer and stopwatch', desc: 'A countdown and stopwatch where the logo is a sand timer.', have: 'A task to get through', get: 'A countdown or stopwatch to do it by' },
  { id: 'bodymetric', name: 'BodyMetric', job: 'BMI, explained', desc: 'See your BMI laid out on a square mat, with what the number can and can’t tell you.', have: 'Your height and weight', get: 'Your BMI, and what it can’t tell you' },
  { id: 'vectormint', name: 'VectorMint', job: 'Image to SVG', desc: 'Unzip your pixels into clean SVG shapes that stay sharp at any size, right in your browser.', have: 'A flat image', get: 'SVG artwork you can edit' },
];
const fresh = [
  { id: 'pdf', name: 'PDF Toolkit', job: 'PDF jobs', desc: 'Pull a PDF apart into pages, rearrange them and put it back together.', have: 'A PDF that needs sorting out', get: 'Its pages, in the order and file you want' },
  { id: 'pixelpress', name: 'PixelPress', job: 'Image compressor', desc: 'Squash pictures to a smaller size. They are never uploaded.', have: 'A picture that’s too big', get: 'The same picture in a much lighter file' },
  { id: 'qr', name: 'QR Generator', job: 'QR codes', desc: 'Turn a link or a message into a QR code you can style and download.', have: 'A link or a message', get: 'A QR code people can scan' },
  { id: 'text', name: 'Smart Text Toolkit', job: 'Help with writing', desc: 'Seven handy things to do with your words, made with students in mind.', have: 'Some text to work on', get: 'It checked, counted and tidied' },
  { id: 'unitslide', name: 'UnitSlide', job: 'Unit converter', desc: 'Slide a tape measure to convert length, weight, temperature and more.', have: 'A number in the wrong unit', get: 'The same amount in the one you need' },
  { id: 'latchkey', name: 'Latchkey', job: 'Password generator', desc: 'Cut a new password, passphrase or PIN, and see how strong it is.', have: 'An account to protect', get: 'A strong password, made on your device' },
];
const all = [...tools, ...fresh];
const link = id => `https://${id}.timefusionsidk.com`;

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
const art = tools.map(({ id }, i) => `<g id="scene-${id}"${i ? ' hidden' : ''}>${scenes[id]}</g>`).join('');
const panels = tools.map(({ id, name, desc }, i) => `<div class="panel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${i ? ' hidden' : ''}><div class="info"><h2>${name}</h2><p>${desc}</p>${go(link(id), `Open ${name}`)}</div><div class="try"><p>${controls[id][0]}</p><div>${controls[id][1]}</div></div></div>`).join('');
const tabs = tools.map(({ id, name, job }, i) => `<button type="button" role="tab" id="tab-${id}" data-tool="${id}" aria-controls="panel-${id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><strong>${name}</strong><span>${job}</span></button>`).join('');
const stage = `<div class="stage" data-tool="audiolift"><div class="flood" hidden></div><div class="intro"><h1>Small tasks. Sorted.</h1><p>Twelve free browser tools, no account needed. Try six on our logo here, or <a href="#new">meet the newest six</a>.</p></div><div class="tabs" role="tablist" aria-label="Tools">${tabs}</div><svg class="art" viewBox="-5 5 60 46" aria-hidden="true">${art}</svg>${panels}</div>`;
const newest = `<section class="newest" id="new" data-part="hero" aria-labelledby="new-title"><h2 id="new-title">Six new ones.</h2><ul>${fresh.map(({ id, name, job, desc }) => `<li data-tool="${id}"><a href="${link(id)}">${mini(id)}<h3>${name}</h3><p class="job">${job}</p><p>${desc}</p></a></li>`).join('')}</ul></section>`;
const rows = all.map(({ id, name, have, get }) => `<li data-tool="${id}"><a href="${link(id)}"><span class="tile">${mini(id)}</span><span class="have"><small>You have</small>${have}</span><span class="get"><small>You get</small>${get}</span><span class="open">Open ${name}</span></a></li>`).join('');
const directory = `<section class="directory" id="all" aria-labelledby="all-title"><h2 id="all-title">What have you got?</h2><ul>${rows}</ul></section>`;
const promise = `<section class="promise" data-tool="audiolift"><div class="window"><div class="chrome" aria-hidden="true"><i></i><i></i><i></i><span>Your browser</span></div><h2>Your files stay in here.</h2><p>Our tools work on the files you pick on your own device. Large files and AI models can take more time or memory, especially on phones.</p></div></section>`;

/* ---------- Home: the machine ---------- */

const chapters = [
  ['services', 'Software for you', 'SaaS apps, websites and custom software. Bring an idea, a sketch or a problem, and we’ll help you turn it into something people can use.', '/services', 'See what we can build'],
  ['products', 'Products of our own', 'We run what we make. Billorix handles billing and orders for small shops, and AliveCap turns an event’s guests into its photographers.', '/products', 'Meet the products'],
  ['electronics', 'New electronics', 'Some ideas need a circuit, not a screen. We design and prototype new electronic products, from the board to the code that runs on it.', '/lab#electronics', 'Light up a board'],
  ['robotics', 'Robotics', 'Motors, sensors and the software that makes them agree with each other. Robotics projects are where everything we know has to work at once.', '/lab#robotics', 'Drive the arm'],
  ['research', 'Research', 'Before we build it, we want to understand it. We run experiments, test ideas early and keep the ones that hold up.', '/lab#research', 'Run an experiment'],
  ['tools', 'Free tools', 'Twelve small browser tools for everyday jobs, from sorting out a PDF to cutting out a background. No account needed.', '/tools', 'Use a tool'],
];
const short = { services: 'Software', products: 'Our products', electronics: 'Electronics', robotics: 'Robotics', research: 'Research', tools: 'Free tools' };
const story = `<div class="story" data-part="hero"><div class="sticky"><canvas aria-hidden="true"></canvas><svg class="piano" viewBox="13 10 24 37" aria-hidden="true"><rect x="13" y="10" width="24" height="37"/>${bars()}</svg><nav class="labels" aria-label="What we do">${chapters.map(([id]) => `<a href="#${id}">${short[id]}</a>`).join('')}</nav></div>`
  + `<section class="chapter opening" data-part="hero"><div><h1>Take us apart.</h1><p>Timefusionsidk is a technology company. We build software for other people, make products of our own, and work on electronics, robotics and research.</p><p class="cue">Scroll down through the layers, or drag to spin.</p>${go('/samples', 'See websites we’ve made')}</div></section>`
  + chapters.map(([id, title, text, href, cta]) => `<section class="chapter" id="${id}" data-part="${id}"><div><h2>${title}</h2><p>${text}</p>${go(href, cta)}</div></section>`).join('')
  + `<section class="chapter closing" data-part="hero"><div><h2>And back together.</h2><p>Different crafts, one team. That’s the fusion in the name. Tell us what you want to make.</p><p class="cue">The logo is a piano now. Drag across it, or <button type="button" id="tune">hear it play</button>.</p>${go('/contact', 'Start a project')}</div></section></div>`;

// The brand film, after the story. film.js grows it to fill the screen as you scroll.
const film = `<section class="cinema" aria-labelledby="cinema-title"><div class="screening"><div class="marquee"><h2 id="cinema-title">Creative animations</h2><p>The Drawn Bird, a short film made with code.</p><p class="hint">Keep scrolling and we’ll plug it in.</p></div><div class="reel"><video id="film" src="/film/the-drawn-bird.mp4" poster="/film/poster.jpg" preload="none" playsinline controls></video><button type="button" id="watch" hidden><span>Play the film</span></button></div><button type="button" id="leave" hidden>Not now</button></div></section>`;

/* ---------- Services ---------- */

const kinds = [['website', 'a website', 'Website'], ['saas', 'a SaaS app', 'SaaS app'], ['software', 'custom software', 'Custom software']];
const parts = [['sign-in', 'Sign-in'], ['payments', 'Payments'], ['a dashboard', 'Dashboard'], ['search', 'Search'], ['a photo gallery', 'Photo gallery'], ['a chat assistant', 'Chat assistant']];
const on = ['sign-in', 'payments', 'a dashboard'];
const mock = `<div class="mock" data-kind="saas" aria-hidden="true"><div class="chrome"><i></i><i></i><i></i></div><div class="screen"><div class="m-side"><b></b><b></b><b></b><b></b></div><div class="m-top"><strong></strong><span data-has="search"></span><em data-has="sign-in">Sign in</em></div><div class="m-hero"><b></b><b></b></div><div class="m-dash" data-has="a dashboard"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="m-pay" data-has="payments"><b></b><span>Pay</span></div><div class="m-pics" data-has="a photo gallery"><i></i><i></i><i></i></div><div class="m-chat" data-has="a chat assistant"><b></b><b></b></div></div></div>`;
const services = band('services', 'You bring the idea. We build it.', 'Websites, SaaS apps and custom software, designed and built from first sketch to launch.')
  + `<section class="kit" data-part="services"><form id="kit"><h2>Put one together</h2><fieldset><legend>What is it?</legend>${kinds.map(([id, v, t]) => `<label class="pick"><input type="radio" name="kind" id="${id}" value="${v}"${id === 'saas' ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><fieldset><legend>What does it need?</legend>${parts.map(([v, t]) => `<label class="pick"><input type="checkbox" name="part" value="${v}"${on.includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><p class="brief-line" id="kit-say" role="status"></p><a class="primary" id="kit-go" href="/contact">Send us this brief</a></form>${mock}</section>`
  + `<section class="offers"><h2>What we take on</h2><dl><div data-part="services"><dt>Websites</dt><dd>Company sites, landing pages and shops that load quickly and look like nobody else’s.</dd></div><div data-part="research"><dt>SaaS apps</dt><dd>Accounts, payments, dashboards and everything behind them. We build our own, so we know where the hard parts are.</dd></div><div data-part="robotics"><dt>Custom software</dt><dd>The internal tool, the automation or the integration your team keeps wishing for.</dd></div><div data-part="products"><dt>Something stranger</dt><dd>A device that talks to an app, or a machine that needs a brain. If it’s digital, ask us.</dd></div></dl></section>`
  + peek
  + `<section class="steps"><h2>How it goes</h2><ol><li><h3>Talk</h3><p>Tell us what you want and who it’s for. Rough is fine.</p></li><li><h3>Sketch</h3><p>We show you what it could look like before we build it.</p></li><li><h3>Build</h3><p>You see working versions along the way, not just the last one.</p></li><li><h3>Launch</h3><p>We put it live and stay reachable when you need a change.</p></li></ol></section>`;

/* ---------- Products ---------- */

const menu = [['Chai', 15], ['Samosa', 20], ['Vada pav', 25], ['Filter coffee', 30], ['Masala dosa', 70], ['Lime soda', 35]];
const till = `<div class="till blank"><div class="keys" role="group" aria-label="Sample menu">${menu.map(([n, p]) => `<button type="button" data-name="${n}" data-price="${p}"><strong>${n}</strong><span>₹${p}</span></button>`).join('')}</div><div class="slip"><p class="shop">Corner Stall</p><ul id="slip" aria-live="polite"></ul><p class="nothing">Tap an item to start a bill.</p><p class="sum"><span>Total</span><strong id="total">₹0</strong></p><button type="button" id="clear">New bill</button></div></div>`;
// Party snapshots for AliveCap, drawn on a 60 by 60 tile.
const shots = [
  ['#7d1f6b', '<circle cx="30" cy="34" r="15" fill="#ffd9a0"/><path d="M16 26 30 2l14 24z" fill="#ff5c4d"/><circle cx="30" cy="4" r="3.5" fill="#fff"/><circle cx="25" cy="34" r="2" fill="#3d0720"/><circle cx="35" cy="34" r="2" fill="#3d0720"/><path d="M23 39q7 8 14 0z" fill="#3d0720"/><path d="M12 60q18-22 36 0z" fill="#ffb41f"/>'],
  ['#fff', '<path d="M12 34h36v18h-36z" fill="#ff94bb"/><path d="M12 34h36v5q-4 5-9 0-4 5-9 0-4 5-9 0-4 5-9 0z" fill="#a30040"/><path d="M29 20h3v14h-3z" fill="#4a1fd1"/><path d="M30.5 9q6 7 0 10-6-3 0-10z" fill="#ffb41f"/>'],
  ['#ffb41f', '<path d="M22 14v24M22 14l18-4v24" fill="none" stroke="#3b1a00" stroke-width="4"/><circle cx="17" cy="39" r="6" fill="#3b1a00"/><circle cx="35" cy="35" r="6" fill="#3b1a00"/>'],
  ['#c4b1ff', '<ellipse cx="22" cy="22" rx="10" ry="12" fill="#ff5c4d"/><ellipse cx="39" cy="28" rx="10" ry="12" fill="#4a1fd1"/><path d="M22 34q4 12 8 24M39 40q-5 8-9 18" fill="none" stroke="#1d0d52" stroke-width="1.5"/>'],
  ['#a30040', '<circle cx="30" cy="30" r="17" fill="#ffd9a0"/><path d="M13 30h34M30 13v34M16 21h28M16 39h28M21 15q-6 15 0 30M39 15q6 15 0 30" stroke="#a30040" stroke-width="1.5" fill="none"/><path d="M30 0v13" stroke="#ffd9a0" stroke-width="2"/>'],
  ['#ffd9a0', '<circle cx="20" cy="27" r="9" fill="#7d1f6b"/><circle cx="41" cy="27" r="9" fill="#a30040"/><path d="M4 60q16-30 32 0zM25 60q16-30 32 0z" fill="#ff5c4d"/><path d="M16 28q4 4 8 0M37 28q4 4 8 0" stroke="#fff" stroke-width="2" fill="none"/>'],
  ['#ff5c4d', '<path d="M12 14h36l-18 20z" fill="#fff"/><path d="M18 20h24l-12 13z" fill="#ffb41f"/><path d="M30 33v15M20 49h20" stroke="#fff" stroke-width="3"/><circle cx="43" cy="13" r="5" fill="#a30040"/>'],
];
const order = [0, 1, 3, 2, 4, 6, 1, 3, 5, 2, 6, 3, 4, 1, 2];
const frames = order.map((k, i) => `<svg viewBox="0 0 60 60" preserveAspectRatio="xMidYMid slice" style="--n:${i};background:${shots[k][0]}">${shots[k][1]}</svg>`).join('');
const also = title => `<section class="also" data-part="tools"><h2>${title}</h2><div class="tiles">${all.map(({ id, name }) => `<a href="${link(id)}" data-tool="${id}"><span class="tile">${mini(id)}</span>${name}</a>`).join('')}</div>${go('/tools', 'See what each one does')}</section>`;
const products = band('products', 'We make things, then we run them.', 'Our own products, built and looked after by the same people who will build yours.')
  + `<section class="product" data-part="products"><div class="about-it"><h2>Billorix</h2><p class="what">Billing for stalls, cafés, canteens and small shops.</p><p>One simple place for the counter and everything behind it.</p><ul class="has"><li>Point of sale and billing</li><li>QR code menu and ordering</li><li>Stock</li><li>GST</li></ul>${go('https://billorix.com', 'Open Billorix')}</div><div class="demo">${till}<p class="note">A toy till with made-up prices. The real one is at Billorix.</p></div></section>`
  + `<section class="product flip" data-part="robotics"><div class="about-it"><h2>AliveCap</h2><p class="what">One event, every guest’s camera, one live gallery.</p><p>Guests scan a QR code and start shooting from their phone. There’s no account to make, and photos can be downloaded once the event ends.</p>${go('https://alivecap.timefusionsidk.com', 'Open AliveCap')}</div><div class="mosaic" aria-hidden="true">${frames}</div></section>`
  + also('And twelve free tools');

/* ---------- Lab ---------- */

const lab = band('research', 'Please touch the experiments.', 'Electronics, robotics and research at Timefusionsidk. These three are small enough to run in your browser.')
  + `<section class="bench" id="electronics" data-part="electronics"><div class="bench-text"><h2>Electronics</h2><p>We design and prototype new electronic products: the circuit, the case it lives in and the code that runs on it.</p></div><canvas id="leds" role="img" aria-label="A board of lights showing your message"></canvas><div class="dials"><label>Your message<input type="text" id="words" maxlength="40" value="hello from timefusionsidk" autocomplete="off"></label><p>Type, or run your finger over the lights.</p></div></section>`
  + `<section class="bench" id="robotics" data-part="robotics"><div class="bench-text"><h2>Robotics</h2><p>A robot is mechanics, electronics and software arguing until they agree. Building one tests all three.</p></div><svg id="arm" viewBox="0 0 100 53" tabindex="0" role="application" aria-label="Robot arm. Arrow keys move it, space grips and lets go."><path class="goal" d="${T}" transform="translate(68 28) scale(.8) translate(-24 -23)"/><path class="floor" d="M0 50.5h100"/><path class="piece" data-x="0" data-y="-6.4" d="M-4 -5h8v10h-8z"/><path class="piece" data-x=".8" data-y=".4" d="M-12 -3.5h24v7h-24z"/><path class="piece" data-x="2.4" data-y="10.4" d="M-7 -9h8v7q0 4 8 2v7q-16 4-16-9z"/><path class="upper"/><path class="fore"/><path class="grip"/><circle class="elbow" r="2.6"/><circle class="wrist" r="1.7"/><path class="base" d="M43 50.500q0-7 7-7t7 7z"/></svg><div class="dials"><p>Click a piece to grip it, then click the outline to let go. On a phone, drag it over.</p><p class="say" id="arm-say" role="status"></p><button type="button" id="arm-reset">Start again</button></div></section>`
  + `<section class="bench" id="research" data-part="research"><div class="bench-text"><h2>Research</h2><p>We like questions that start simple. Here’s one: if every clock runs at its own speed, how hard must they pull on each other before they agree?</p></div><canvas id="clocks" role="img" aria-label="A field of clocks, each running at its own speed"></canvas><div class="dials">${range('pull', 'Pull', 0, 100, 0)}<output id="step" for="pull"></output><button type="button" id="scatter">Scatter them</button><p>This is the Kuramoto model, which is also used to study fireflies and power grids.</p></div></section>`;

/* ---------- About ---------- */

const about = band('electronics', 'Time, fused.', 'Timefusionsidk brings software, electronics, robotics and research together in one company.', mark())
  + `<div class="document"><h2>What we are</h2><p>We’re a technology company that makes things. Some of them are for other people: websites, SaaS apps and custom software. Some are ours: products like Billorix, which come from here and are run from here.</p><h2>Why so many things?</h2><p>Because they need each other. A good device needs good software. A good robot needs both. Research tells us which ideas are worth building, and building tells us which questions are worth asking.</p><h2>Why free tools?</h2><p>Some problems are small. If one takes us a short while to solve and saves you an afternoon, we’d rather put it online for everyone. Our twelve tools need no account, and the ones that open your files work on them on your own device.</p><h2>Work with us</h2><p>If you have something in mind, however unfinished, we’d like to hear about it.</p>${go('/contact', 'Start a project')}</div>`;

export const company = {
  '': { look: 'hero', scripts: ['story.js', 'film.js'], body: story + film },
  services: { look: 'services', scripts: ['play.js'], body: services },
  samples: { look: 'hero', scripts: ['samples.js'], body: samples(also('And twelve small ones')) },
  products: { look: 'products', scripts: ['play.js'], body: products },
  lab: { look: 'research', scripts: ['play.js'], body: lab },
  tools: { look: 'audiolift', scripts: ['stage.js'], body: stage + newest + directory + promise },
  about: { look: 'electronics', scripts: [], body: about },
};
