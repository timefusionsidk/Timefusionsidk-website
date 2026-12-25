// The end of the home page. The film's frame grows to fill the screen, then wires run in from
// off screen and write "Play the film" across it. All of it follows the scroll, both ways.
(() => {
  const cinema = document.querySelector('.cinema');
  if (!cinema) return;
  const screening = cinema.querySelector('.screening'), video = cinema.querySelector('video');
  const watch = cinema.querySelector('#watch'), leave = cinema.querySelector('#leave');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const sound = (name, arg) => window.sfx?.play(name, arg);
  const NS = 'http://www.w3.org/2000/svg';

  // Each letter is one unbroken wire on a grid one unit tall: its width, where it starts, and its bends.
  const glyphs = {
    P: [.62, [0, 1], [[0, 0], [.32, 0], [.7, 0, .7, .56, .32, .56], [0, .56]]],
    L: [.5, [0, 0], [[0, 1], [.5, 1]]],
    A: [.74, [0, 1], [[.37, 0], [.74, 1], [.614, .66], [.126, .66]]],
    Y: [.7, [0, 0], [[.35, .5], [.7, 0], [.35, .5], [.35, 1]]],
    T: [.66, [0, 0], [[.66, 0], [.33, 0], [.33, 1]]],
    H: [.62, [0, 0], [[0, 1], [0, .5], [.62, .5], [.62, 0], [.62, 1]]],
    E: [.52, [.52, 0], [[0, 0], [0, .5], [.44, .5], [0, .5], [0, 1], [.52, 1]]],
    F: [.52, [.52, 0], [[0, 0], [0, .5], [.44, .5], [0, .5], [0, 1]]],
    I: [.02, [.01, 0], [[.01, 1]]],
    M: [.84, [0, 1], [[0, 0], [.42, .62], [.84, 0], [.84, 1]]],
  };
  const colours = ['#ffb41f', '#ff5c8f', '#a5f0cf', '#8fb0ff', '#ff7a4d', '#c4b1ff'];

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'wires'); svg.setAttribute('aria-hidden', 'true');
  const add = (parent, name, attrs) => { const el = document.createElementNS(NS, name); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.append(el); return el; };
  let wires = [];

  function build() {
    const W = screening.offsetWidth, H = screening.offsetHeight, tall = W < H * 1.1;
    const lines = tall ? ['PLAY', 'THE', 'FILM'] : ['PLAY', 'THE FILM'];
    const gap = .24, space = .5;
    const width = line => [...line].reduce((w, c) => w + (c === ' ' ? space - gap : glyphs[c][0] + gap), -gap);
    const pitch = 1.36, size = Math.min(W * .8 / Math.max(...lines.map(width)), H * (tall ? .58 : .64) / (lines.length * pitch - .36));
    const thick = size * .15, thin = Math.max(3, size * .045);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.replaceChildren();
    const tails = add(svg, 'g', {}), letters = add(svg, 'g', { class: 'letters' }), tips = add(svg, 'g', {});
    wires = [];
    let top = (H - (lines.length * pitch - .36) * size) / 2;
    lines.forEach((line, row) => {
      let x = (W - width(line) * size) / 2;
      for (const c of line) {
        if (c === ' ') { x += (space - gap) * size; continue; }
        const [w, from, bends] = glyphs[c], i = wires.length, colour = colours[i % colours.length];
        const at = (u, v) => `${(x + u * size).toFixed(1)} ${(top + v * size).toFixed(1)}`;
        const sx = x + from[0] * size, sy = top + from[1] * size;
        // Top row drops in from above or the sides, bottom row climbs from below.
        const side = (sx + sy * .3) % 7 < 3.5 ? -1 : 1, mid = sx / W - .5;
        let start, c1, c2;
        if (Math.abs(mid) > .24) {
          const out = Math.sign(mid), ex = out < 0 ? -60 : W + 60, ey = H * (row / lines.length + (i % 3) * .16);
          start = [ex, ey]; c1 = [ex - out * W * .3, ey - H * .25]; c2 = [sx + out * W * .1, sy + (from[1] ? 1 : -1) * size * 1.1];
        } else {
          const up = row === 0 || (tall && row === 1 && i % 2), ey = up ? -60 : H + 60;
          start = [sx + side * W * .22, ey]; c1 = [sx + side * W * .3, up ? H * .3 : H * .7]; c2 = [sx - side * size * .5, sy + (up ? -1 : 1) * size * 1.3];
        }
        const tail = `M${start} C${c1} ${c2} ${sx} ${sy}`;
        const letter = `M${at(...from)}` + bends.map(b => b.length === 2 ? `L${at(...b)}` : `C${at(b[0], b[1])} ${at(b[2], b[3])} ${at(b[4], b[5])}`).join('');
        const t = [add(tails, 'path', { class: 'tail', d: tail, stroke: colour, 'stroke-width': thin })];
        const flow = add(tails, 'path', { class: 'flow', d: tail, 'stroke-width': thin * .7, 'stroke-dasharray': '6 84' });
        const g = add(letters, 'g', {});
        const l = [add(g, 'path', { d: letter, stroke: colour, 'stroke-width': thick }), add(g, 'path', { class: 'glint', d: letter, 'stroke-width': thick * .18 })];
        const tip = add(tips, 'circle', { class: 'tip', r: thick * .62 });
        wires.push({ t, l, tip, flow, T: t[0].getTotalLength(), L: l[0].getTotalLength(), at: -1, state: 0 });
        x += (w + gap) * size;
      }
      top += pitch * size;
    });
  }

  // How far one wire has run: 0 off screen, 1 with its letter finished.
  function run(w, u) {
    if (w.at === u) return;
    w.at = u;
    const a = clamp(u / .55), b = clamp((u - .55) / .45);
    for (const p of w.t) { p.style.strokeDasharray = `${a * w.T} ${w.T + 9}`; p.style.visibility = a ? 'visible' : 'hidden'; }
    for (const p of w.l) { p.style.strokeDasharray = `${b * w.L} ${w.L + 9}`; p.style.visibility = b ? 'visible' : 'hidden'; }
    const moving = u > 0 && u < 1;
    w.tip.style.visibility = moving ? 'visible' : 'hidden';
    if (moving) { const q = b ? w.l[0].getPointAtLength(b * w.L) : w.t[0].getPointAtLength(a * w.T); w.tip.setAttribute('cx', q.x); w.tip.setAttribute('cy', q.y); }
  }

  let frame = 0, seen = -1, pulled = 0, lit = false, playing = false;
  function target() {
    const r = cinema.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - screening.offsetHeight));
  }
  function draw() {
    frame = 0;
    const to = target(), r = cinema.getBoundingClientRect();
    // Trail the scroll a little, so a jump still plays as movement.
    seen = seen < 0 ? to : Math.abs(to - seen) < .0006 ? to : seen + (to - seen) * .13;
    pulled += ((playing ? 1 : 0) - pulled) * .12;
    if (Math.abs((playing ? 1 : 0) - pulled) < .004) pulled = playing ? 1 : 0;

    const p = playing ? 1 : ease(clamp(seen / .3)), g = clamp((seen - .3) / .52);
    cinema.style.setProperty('--p', p.toFixed(4));
    cinema.style.setProperty('--g', (clamp(g * 4) * (1 - pulled)).toFixed(3));
    wires.forEach((w, i) => {
      const u = clamp((g - i / wires.length * .55) / .45) * (1 - pulled);
      run(w, u);
      const state = u >= 1 ? 2 : u > .02 ? 1 : 0;
      if (state !== w.state && !playing && !pulled) {
        if (state === 2) sound('plug', i); else if (state === 1 && w.state === 0) sound('whip', i); else if (w.state === 2) sound('unplug', i);
      }
      w.state = state;
    });
    const now = g >= 1 && !playing && !pulled;
    if (now !== lit) { lit = now; cinema.classList.toggle('lit', lit); if (!playing) sound(lit ? 'power' : 'dim'); }

    leave.hidden = p < .98;
    // The header and the sound button step aside while the screen belongs to the film.
    document.body.classList.toggle('watching', r.top < innerHeight * .35 && r.bottom > innerHeight * .6);
    if (seen !== to || pulled !== (playing ? 1 : 0)) wake();
  }
  const wake = () => { if (!frame && !calm.matches) frame = requestAnimationFrame(draw); };

  video.controls = false;
  watch.hidden = false;
  watch.addEventListener('click', () => {
    sound('reel');
    video.controls = true;
    video.play().catch(() => stop());
  });
  video.addEventListener('play', () => { playing = true; watch.hidden = true; leave.textContent = 'Close the film'; wake(); });
  function stop() {
    video.pause();
    playing = false; video.controls = false; watch.hidden = false; leave.textContent = 'Not now'; wake();
  }
  video.addEventListener('ended', () => { stop(); video.load(); });

  // Way out: back to the logo, with the film stopped.
  function exit() {
    if (playing) sound('dim');
    stop();
    document.querySelector('.closing').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  }
  leave.addEventListener('click', exit);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !leave.hidden && !document.fullscreenElement) exit(); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing) stop(); }, { threshold: 0 }).observe(cinema);

  if (calm.matches) return;
  cinema.classList.add('alive');
  leave.before(svg);
  build();
  addEventListener('scroll', wake, { passive: true });
  let size = '';
  new ResizeObserver(() => { const now = `${screening.offsetWidth}x${screening.offsetHeight}`; if (now !== size) { size = now; build(); wake(); } }).observe(screening);
  draw();
})();
