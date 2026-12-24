// Home page: the logo as a machine you can take apart. Scrolling rides down through its six layers.
// A small orthographic renderer on a 2D canvas; every layer is the same "t", extruded.
(() => {
  const story = document.querySelector('.story');
  if (!story) return;
  const canvas = story.querySelector('canvas'), ctx = canvas.getContext('2d');
  const header = document.querySelector('header'), consent = document.getElementById('consent');
  const panels = [...story.querySelectorAll('.chapter')];
  const labels = [...story.querySelectorAll('.labels a')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const N = 6, THICK = 2.6;

  // The logo outline as points, curves flattened.
  const curve = (a, c, b, n = 16) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
  const OUT = [[20, 10], [28, 10], [28, 20], [37, 20], [37, 27], [28, 27], [28, 34], ...curve([28, 34], [28, 38], [36, 36]), [36, 43], ...curve([36, 43], [20, 47], [20, 34]), [20, 27], [13, 27], [13, 20], [20, 20]];
  const T = new Path2D('M20 10h8v10h9v7h-9v7q0 4 8 2v7q-16 4-16-9v-7h-7v-7h7z');

  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const gear = (cx, cy, r, turn, teeth = 9) => {
    const pts = [];
    for (let i = 0; i < teeth; i++) for (const [k, d] of [[0, .84], [.2, 1.1], [.5, 1.1], [.7, .84]]) {
      const a = turn + (i + k) / teeth * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r * d, cy + Math.sin(a) * r * d]);
    }
    return pts;
  };

  // Camera state for this frame.
  let S = 10, cx = 0, cy = 0, cos = 1, sin = 0, flat = 1, up = 0;
  const px = (x, y) => cx + ((x - 25) * cos - (y - 27) * sin) * S;
  const py = (x, y, z) => cy + (((x - 25) * sin + (y - 27) * cos) * flat - z * up) * S;

  const shades = {};
  function shade(hex, k) {
    const key = hex + Math.round(k * 12);
    if (!shades[key]) {
      const n = parseInt(hex.slice(1), 16), f = 1 - Math.round(k * 12) / 12 * .42;
      shades[key] = `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * f)).join()})`;
    }
    return shades[key];
  }
  function walls(pts, z, h, color) {
    const quads = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      // Outline runs clockwise on screen, so (dy, -dx) points outwards.
      const nx = b[1] - a[1], ny = a[0] - b[0], len = Math.hypot(nx, ny) || 1;
      const facing = (nx * sin + ny * cos) / len;
      if (facing <= .001) continue;
      quads.push([(a[0] + b[0]) / 2 * sin + (a[1] + b[1]) / 2 * cos, a, b, ((nx * cos - ny * sin) / len + 1) / 2]);
    }
    quads.sort((p, q) => p[0] - q[0]);
    for (const [, a, b, light] of quads) {
      ctx.fillStyle = ctx.strokeStyle = shade(color, light);
      ctx.lineWidth = .7;
      ctx.beginPath();
      ctx.moveTo(px(...a), py(...a, z + h));
      ctx.lineTo(px(...b), py(...b, z + h));
      ctx.lineTo(px(...b), py(...b, z));
      ctx.lineTo(px(...a), py(...a, z));
      ctx.closePath();
      ctx.fill();
      if (ctx.globalAlpha === 1) ctx.stroke();
    }
  }
  function solid(pts, z, h, top, side) {
    walls(pts, z, h, side);
    ctx.fillStyle = top;
    ctx.beginPath();
    pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](px(...p), py(...p, z + h)));
    ctx.closePath();
    ctx.fill();
  }
  // Draw in the plane of a layer's top face, in logo units.
  function onFace(z, draw) {
    ctx.save();
    ctx.transform(cos * S, sin * flat * S, -sin * S, cos * flat * S, px(0, 0), py(0, 0, z));
    draw();
    ctx.restore();
  }
  const line = (pts, color, w = .5) => {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.stroke();
  };
  const bar = (x, y, w, color, h = .9) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); };
  const dot = (x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

  // What is printed on, and stands on, each layer.
  const code = [[21.5, 11.8, 3], [21.5, 13.6, 5], [22.5, 15.4, 3.6], [22.5, 17.2, 4.6], [21.5, 29, 5], [22.5, 30.8, 3.4], [22.5, 32.6, 4.4], [21.8, 34.4, 3], [22.6, 36.2, 4]];
  const cubes = [[20, 10], [28, 10], [37, 20], [37, 27], [36, 36], [36, 43], [13, 27], [13, 20]];
  const layers = [
    { face: '#ffffff', side: '#9db1ff', art(t) {
      const c = ['#2348ef', '#ff5c8f', '#ffb41f', '#13a578'];
      ctx.fillStyle = '#dfe6ff'; ctx.fillRect(13, 20, 24, 2.2);
      ['#ff5c8f', '#ffb41f', '#13a578'].forEach((k, i) => dot(14.4 + i * 1.3, 21.1, .42, k));
      const typed = (t * 7) % (code.length + 5);
      code.forEach(([x, y, w], i) => bar(x, y, w * clamp(typed - i), c[i % 4]));
      ctx.fillStyle = '#2348ef'; ctx.fillRect(14.4, 23.4, 5, 2.4);
      bar(29, 23.4, 6.4, '#b9c6ff'); bar(29, 25, 4.4, '#b9c6ff');
      bar(29.5, 38.4, 5, '#2348ef', 2.4);
    }, parts: () => [[box(21.2, 22.9, 5.6, 3.2), 1.2, '#2348ef', '#1a37bd']] },
    { face: '#ffefc7', side: '#e2560a', art() {
      for (let i = 0; i < 6; i++) { bar(21.4, 28.4 + i * 1.7, 2.6 + (i * 7 % 3) * .5, '#c22e00', .7); bar(25.6, 28.4 + i * 1.7, 1.3, '#c22e00', .7); }
      ctx.fillStyle = '#3b1a00';
      for (const [x, y] of [[0, 0], [3.8, 0], [0, 3.8]]) {
        ctx.fillRect(14 + x, 20.7 + y, 2.4, 2.4); ctx.fillStyle = '#ffefc7'; ctx.fillRect(14.4 + x, 21.1 + y, 1.6, 1.6);
        ctx.fillStyle = '#3b1a00'; ctx.fillRect(14.8 + x, 21.5 + y, .8, .8);
      }
      for (const [x, y] of [[2.8, .2], [2.8, 1.7], [.4, 2.8], [1.8, 2.8], [3.2, 2.8], [4.6, 2.8], [3, 4.2], [4.4, 4.3], [5.6, 3.8], [3.6, 5.5], [5.2, 5.4]]) ctx.fillRect(14 + x, 20.7 + y, .7, .7);
      ctx.font = '900 6px Anybody, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('₹', 24, 17.2);
      bar(28.6, 38.2, 6, '#c22e00', 2.6);
    }, parts: t => [22, 25.1, 28.2, 31.3, 34.4].map((x, i) => [box(x, 22.1, 2.1, 2.8), Math.floor(t * 2.5) % 5 === i ? .4 : 1.1, i % 2 ? '#ffb41f' : '#ff7a2b', '#a33600']) },
    { face: '#29b583', side: '#8be0b4', art(t) {
      const g = '#d9ffe9';
      for (const p of [[[24, 11.5], [24, 21]], [[22, 12.5], [22, 19], [23, 20], [23, 21]], [[26, 12.5], [26, 19], [25, 20], [25, 21]], [[14.5, 22], [21, 22]], [[14.5, 25], [21, 25]], [[27, 22], [35.5, 22]], [[27, 25], [32, 25], [33, 24], [35.5, 24]], [[23, 26], [23, 36], [27, 40.5], [34.5, 40.5]], [[25, 26], [25, 34], [28.5, 38], [34.5, 38]]]) {
        line(p, g, .38); for (const e of [p[0], p[p.length - 1]]) { dot(...e, .62, g); dot(...e, .26, '#0a7a58'); }
      }
      // A pulse running along the board.
      const k = t * .5 % 1; dot(23, mix(26, 36, k), .5, '#ffe14d');
    }, parts: t => [[box(21.2, 20.7, 5.6, 5.6), 1.3, '#0d1640', '#060b22'], ...[0, 1, 2].map(i => [box(29.6 + i * 1.9, 21, 1.1, 1.1), .9, Math.floor(t * 3) % 3 === i ? '#ffe14d' : '#ff6b6b', '#8c1f1f']), [box(22.3, 29.5, 3.4, 1.6), .8, '#ffb41f', '#96610a']] },
    { face: '#ffd6e5', side: '#c4185b', art() {
      line([[14.5, 21.5], [35.5, 21.5]], '#f58bb2', .3); line([[14.5, 25.5], [35.5, 25.5]], '#f58bb2', .3);
      for (const [x, y] of [[21.2, 11.2], [26.8, 11.2], [14.2, 23.5], [35.8, 23.5], [34.6, 37.7], [34.6, 41.5]]) { dot(x, y, .55, '#a30040'); line([[x - .3, y], [x + .3, y]], '#ffd6e5', .16); }
    }, parts: t => [[24, 23.5, 1, 0], [24, 16.7, -1, .35], [30.8, 23.5, -1, .35], [17.2, 23.5, -1, .35], [24, 30.3, -1, .35], [26.2, 37, 1, .1]].map(([x, y, d, o]) => [gear(x, y, 3.45, d * t * .8 + o), 1.3, d > 0 ? '#a30040' : '#ff5c8f', '#6d0a2e']) },
    { face: '#eee8ff', side: '#5a2fe0', art(t) {
      for (let i = 10; i < 48; i += 1.5) { line([[12, i], [38, i]], '#cfc0ff', .12); line([[i, 9], [i, 47]], '#cfc0ff', .12); }
      for (let r = 1.2; r < 12; r += 1.5) { ctx.strokeStyle = '#4a1fd1'; ctx.lineWidth = .3; ctx.globalAlpha = clamp(1.1 - r / 11); ctx.beginPath(); ctx.arc(24, 23.5, r + (t * .7 % 1.5), 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1;
      line(Array.from({ length: 40 }, (_, i) => [22 + i * .36, 39.5 - Math.sin(i * .33 + t * 1.5) * 1.9 * (1 - i / 60)]), '#ff5c8f', .6);
    }, parts: t => [[13.4, 1], [16, 3], [30, 4.5], [32.6, 2.5], [35, 1.3]].map(([x, h], i) => [box(x, 22.6, 1.5, 1.5), h * (.8 + .2 * Math.sin(t * 1.3 + i)), '#a78bff', '#4a1fd1']) },
    { face: '#d3fae7', side: '#0f9b72', art() {
      line([[24, 12.5], [24, 19]], '#087a5b', .5); line([[15, 23.5], [35, 23.5]], '#087a5b', .5); line([[24, 28.5], [24, 36]], '#087a5b', .5);
      ctx.strokeStyle = '#087a5b'; ctx.lineWidth = .35; ctx.setLineDash([.9, .7]); ctx.stroke(T); ctx.setLineDash([]);
    }, parts: t => [...cubes.map(([x, y]) => [box(x - .8, y - .8, 1.6, 1.6), 1.2, '#ffffff', '#4fc49c']), [box(23, 14.8 + Math.sin(t) * 1.6, 2, 2), 1.3, '#ff5c8f', '#a30040'], [box(24 + Math.sin(t * .7) * 8, 22.5, 2, 2), 1.3, '#2348ef', '#1a37bd'], [box(23, 31.5 + Math.cos(t * .9) * 2, 2, 2), 1.3, '#ffb41f', '#b86f00']] },
  ];

  let W = 0, H = 0, narrow = false;
  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; narrow = W < 760;
    canvas.width = W * d; canvas.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  // Key poses, one per chapter: hero, six layers, back together.
  // gap: space between layers. at: layer the camera looks at. tilt: 1 is face on.
  const pose = i => i <= 0 ? { gap: 7.4, at: 2.5, tilt: .56, yaw: -.62, zoom: narrow ? .0078 : .0136, rest: 1 }
    : i > N ? { gap: 0, at: 2.5, tilt: 1, yaw: 0, zoom: narrow ? .0125 : .0175, rest: 1 }
    : { gap: 34, at: i - 1, tilt: .7, yaw: -.42, zoom: narrow ? .0122 : .0198, rest: 0 };
  const start = { gap: 0, at: 2.5, tilt: 1, yaw: 0, zoom: .0175, rest: 1 };

  let where = 0, seen = 0, spin = 0, push = 0, lean = 0, born = 0, part = '';
  function scrolled() {
    const step = panels[1].offsetTop - panels[0].offsetTop || innerHeight;
    where = clamp((scrollY - story.offsetTop) / step, 0, N + 1);
  }
  function draw(now) {
    if (!born) born = now;
    const t = calm.matches ? 1.8 : now / 1000;
    seen = calm.matches ? where : seen + (where - seen) * .14;
    if (Math.abs(where - seen) < .0005) seen = where;
    if (!grabbed) { spin += push; push *= .94; spin *= .985; }
    const i = Math.floor(seen), f = ease(clamp(((seen - i) - .12) / .76)), a = pose(i), b = pose(Math.min(i + 1, N + 1)), p = {};
    const intro = calm.matches ? 1 : ease(clamp((now - born - 350) / 1500));
    for (const k in a) p[k] = mix(start[k], mix(a[k], b[k], f), intro);

    const room = narrow || !consent || consent.hidden ? H : H - consent.offsetHeight;
    const base = narrow ? Math.min(H, W * 1.9) : Math.min(room, W * .68);
    S = base * p.zoom;
    // Once it has closed up, the flat logo becomes the piano.
    const keys = calm.matches ? +(seen > N + .5) : ease(clamp((seen - N - .8) / .2));
    const yaw = p.yaw + (spin + lean * .12) * (1 - keys);
    cos = Math.cos(yaw); sin = Math.sin(yaw); flat = p.tilt; up = Math.sqrt(1 - flat * flat);
    cx = W * (narrow ? mix(.5, .32, intro * clamp(1 - seen)) : .665);
    const mid = narrow ? mix(.31, .74, 1 - ease(clamp(seen * 1.4))) : .53;
    cy = room * mid;

    ctx.clearRect(0, 0, W, H);
    for (let n = N - 1; n >= 0; n--) {
      const away = Math.abs(n - p.at);
      const alpha = clamp(p.rest + (1 - p.rest) * ((narrow ? 1.25 : 1.55) - away * 1.15));
      if (alpha <= .01 || keys === 1) { labels[n].style.visibility = 'hidden'; continue; }
      const L = layers[n], z = (p.at - n) * (p.gap + THICK * (p.gap > 1 ? 1 : mix(.7, 1, p.gap))) - THICK / 2;
      const y = cy - z * up * S;
      if (y < -H * .5 || y > H * 1.5) continue;
      ctx.globalAlpha = alpha * (1 - keys);
      // Fully closed, only the top sheet is face on: the plain white logo.
      const open = clamp(p.gap / 3);
      solid(OUT, z, THICK, L.face, L.side);
      if (open > 0) {
        ctx.globalAlpha = alpha * open;
        onFace(z + THICK, () => { ctx.clip(T); L.art(t); });
        ctx.globalAlpha = alpha * open;
        const parts = L.parts(t).map(q => [q, Math.max(...q[0].map(v => v[0] * sin + v[1] * cos))]).sort((m, k) => m[1] - k[1]);
        for (const [[pts, h, top, side]] of parts) solid(pts, z + THICK, h * open, top, side);
      }
      const tag = labels[n], show = clamp(intro * 4 - 3) * clamp(1 - seen * 4);
      tag.style.opacity = show;
      tag.style.visibility = show > .05 ? 'visible' : 'hidden';
      if (show > .05) tag.style.transform = `translate(${Math.max(...OUT.map(v => px(...v))) + 6}px,${py(36, 40, z + THICK / 2) - 22}px)`;
    }
    ctx.globalAlpha = 1;
    Object.assign(piano.style, { left: `${px(13, 10)}px`, top: `${py(13, 10, 0)}px`, width: `${24 * S}px`, height: `${37 * S}px`, opacity: keys, visibility: keys > .05 ? 'visible' : 'hidden' });

    const at = Math.round(clamp(seen, 0, N + 1)), name = panels[at].dataset.part;
    if (name !== part) { part = name; story.dataset.part = header.dataset.part = name; }
    panels.forEach((el, n) => { const d = Math.abs(seen - n); el.firstElementChild.style.opacity = clamp(1.9 - d * 3.6); });
  }

  let grabbed = false, last = 0;
  const hand = story.querySelector('.sticky');
  hand.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('a, .piano')) return;
    grabbed = true; last = e.clientX; hand.setPointerCapture(e.pointerId); wake();
  });
  hand.addEventListener('pointermove', e => {
    if (grabbed) { push = -(e.clientX - last) * .008; spin += push; last = e.clientX; }
    else if (e.pointerType === 'mouse' && !calm.matches) lean = -(e.clientX / W - .5);
    if (calm.matches) wake();
  });
  for (const k of ['pointerup', 'pointercancel']) hand.addEventListener(k, () => { grabbed = false; });

  // The closing piano: each upright bar of the logo is a key.
  const piano = story.querySelector('.piano');
  const keys = [...piano.querySelectorAll('.bar')].map(el => ({ el, col: +el.dataset.col, a: +el.dataset.a, b: +el.dataset.b }));
  const cols = Array.from({ length: 20 }, () => ({ y: 0, v: 0 }));
  let ringing = false, under = -1;
  function ring() {
    let alive = false;
    for (const c of cols) {
      c.v = (c.v - c.y * .16) * .93; c.y += c.v;
      if (Math.abs(c.y) + Math.abs(c.v) > .01) alive = true; else c.y = c.v = 0;
    }
    for (const { el, col, a, b } of keys) {
      const grow = clamp(cols[col].y, -(b - a) * .4, narrow ? 1.4 : 4);
      el.setAttribute('y', a - grow);
      el.setAttribute('height', b - a + grow * 2);
    }
    ringing = alive;
    if (alive) requestAnimationFrame(ring);
  }
  function strike(i) {
    window.sfx?.play('string', i);
    if (calm.matches) return;
    for (const [j, k] of [[i - 1, .45], [i, 1], [i + 1, .45]]) if (cols[j]) cols[j].v += 1.5 * k;
    if (!ringing) { ringing = true; requestAnimationFrame(ring); }
  }
  // Sweep every key between two pointer positions, so fast drags don't skip any.
  function sweep(e) {
    const r = piano.getBoundingClientRect(), c = clamp(Math.floor((e.clientX - r.left) / r.width * 20), 0, 19);
    if (under < 0) strike(under = c);
    while (under !== c) strike(under += Math.sign(c - under));
  }
  piano.addEventListener('pointerdown', e => { under = -1; sweep(e); });
  piano.addEventListener('pointermove', sweep);
  for (const k of ['pointerleave', 'pointerup', 'pointercancel']) piano.addEventListener(k, () => { under = -1; });
  const tune = [4, 7, 9, 11, 9, 7, 9, 12, 14, 12, 16, 19];
  let playing = [];
  story.querySelector('#tune').addEventListener('click', () => {
    playing.forEach(clearTimeout);
    playing = tune.map((n, i) => setTimeout(strike, i * 190, n));
  });

  let live = false, frame = 0;
  function loop(now) { frame = 0; draw(now); if (live && !calm.matches) wake(); }
  function wake() { if (!frame) frame = requestAnimationFrame(loop); }
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) wake(); }).observe(story);
  addEventListener('scroll', () => { scrolled(); wake(); }, { passive: true });
  addEventListener('resize', () => { size(); scrolled(); wake(); });
  document.fonts?.ready.then(wake);
  story.classList.add('alive');
  size(); scrolled(); seen = where;
  if (where > .05) born = -1e4;
  wake();
})();
