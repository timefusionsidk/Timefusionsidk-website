// The samples page: websites we made, each seen through a slit that opens when you pick it.
// To add one, put three 1280 by 800 pictures in samples/ as <id>-1.webp to <id>-3.webp and add it here.
// at: where the interesting part of the first picture is, left to right (0 to 1). down: the same, top to bottom, for phones.
const sites = [
  { id: 'vishnuverse', name: 'Vishnuverse', kind: 'Personal brand', url: 'https://vishnusaran.me', ground: '#ff1236', ink: '#1d0004', at: .5, down: .78, text: 'Our founder’s own world, drawn from scratch. Walk along a floating path, open the windows and finish with a game.', fits: 'founders, creators and personal brands' },
  { id: 'day', name: 'A day around Time', kind: 'Portfolio', url: 'https://day.vishnusaran.me', ground: '#f3d6b8', ink: '#0b2038', at: .645, down: .4, text: 'Thousands of floating pieces hang over a lake. Walk around them and, from the right spot, they line up into a picture.', fits: 'artists, studios and portfolios' },
  { id: 'billorix', name: 'Billorix', kind: 'Product and app', url: 'https://billorix.com', ground: '#f96c14', ink: '#2a1206', at: .582, down: .78, text: 'Billing for stalls, cafés and small shops. The site greets you in your language and lets you ring up a test bill.', fits: 'software products and local shops' },
  { id: 'kenkobuddy', name: 'KenkoBuddy', kind: 'App launch', url: 'https://kenkobuddy.timefusionsidk.com', ground: '#dfe6f6', ink: '#171b26', at: .735, down: .56, text: 'A calm launch page for a wellness app we’re still building, with a 3D turtle that follows you down the page.', fits: 'apps, health brands and launches' },
  { id: 'dealfunk', name: 'Dealfunk', kind: 'Shopping guide', url: 'https://dealfunk.timefusionsidk.com', ground: '#d4f41c', ink: '#0a0a0a', at: .746, down: .62, text: 'Useful finds, stacked like records in a crate. Flip a sleeve over to read the reasons not to buy.', fits: 'shops, catalogues and buying guides' },
  { id: 'shadow', name: 'Shadow play', kind: 'Portfolio', url: 'https://vishnu.timefusionsidk.com', ground: '#4a1010', ink: '#ffe9c9', at: .415, down: .5, text: 'The eleven letters of a name are shadow puppets. Light the lamp and they dance, then build every scene themselves.', fits: 'performers, events and storytellers' },
  { id: 'fashion', name: 'Anaya', kind: 'Fashion', url: 'https://fashion.timefusionsidk.com', ground: '#f9a3d4', ink: '#35063e', at: .497, down: .42, text: 'One gown you can spin, restyle and recut in a dressing room, with a pinboard for everything that inspired it.', fits: 'labels, boutiques and stylists', made: 'Sample design. Anaya is a made-up name.' },
  { id: 'professor', name: 'The professor', kind: 'Teaching', url: 'https://professor.timefusionsidk.com', ground: '#ffb81c', ink: '#3b0a1a', at: .805, down: .25, text: 'A physics teacher’s site where the experiments work. Drag through the water and set the pendulums swinging.', fits: 'teachers, colleges and coaching centres', made: 'Sample design. The professor is made up.' },
];

const brief = name => `/contact#brief=${encodeURIComponent(`I looked at your samples and I’d like a website like ${name}. It’s for `)}`;
const vars = s => `--ground:${s.ground};--ink:${s.ink};--at:${s.at};--down:${s.down * 100}%`;
const picture = (s, n, lazy = true) => `<img src="/samples/${s.id}-${n}.webp" width="1280" height="800" alt=""${lazy ? ' loading="lazy"' : ''}>`;

const item = s => `<li id="${s.id}" style="${vars(s)}"><h2><button type="button" class="slit" aria-expanded="true" aria-controls="about-${s.id}"><span class="cap"><strong>${s.name}</strong><small>${s.kind}</small></span><span class="shots">${picture(s, 1, false)}</span><span class="spine" aria-hidden="true">${s.name}</span></button></h2>`
  + `<div class="about" id="about-${s.id}"><div><p class="tells">${s.text}</p><p>Good for ${s.fits}.${s.made ? ` <em>${s.made}</em>` : ''}</p></div><div class="views" role="group" aria-label="Pictures of ${s.name}">${[1, 2, 3].map(n => `<button type="button" aria-label="Picture ${n}" aria-pressed="${n === 1}">${picture(s, n)}</button>`).join('')}</div><div class="go"><a class="primary" href="${s.url}" target="_blank" rel="noopener">Open ${s.name}<span class="sr"> (new tab)</span></a><a class="second" href="${brief(s.name)}">I want one like this</a></div></div></li>`;

export const samples = tiles => `<section class="look" data-part="hero" aria-label="Sample websites"><div class="look-top"><h1>Have a look.</h1><p>Eight websites we designed and built. Pick one to open it up, then go and play with the real thing.</p></div><ul class="slits">${sites.map(item).join('')}</ul></section>`
  + tiles
  + `<section class="yours" data-part="hero"><h2>Yours could be next.</h2><p>Tell us what you do and which one you liked. Rough is fine.</p><a class="primary" href="/contact">Start a project</a></section>`;

// A row of the same slits for other pages. Each opens its own sample.
export const peek = `<section class="peek"><h2>See what we’ve made</h2><ul>${sites.map(s => `<li style="${vars(s)}"><a href="/samples#${s.id}"><span class="shots">${picture(s, 1)}</span><strong>${s.name}</strong></a></li>`).join('')}</ul><a class="primary" href="/samples">Open the samples</a></section>`;
