// The home page stage: one logo, six tools. Each scene works on the same "t".
(() => {
  const stage = document.querySelector('.stage');
  if (!stage) return;
  const header = document.querySelector('header');
  const NS = 'http://www.w3.org/2000/svg';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tabs = [...stage.querySelectorAll('[role=tab]')];
  const $ = (scene, s) => stage.querySelector(`#scene-${scene} ${s}`);
  const $$ = (scene, s) => [...stage.querySelectorAll(`#scene-${scene} ${s}`)];
  const field = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const linear = t => t;
  const outCubic = t => 1 - (1 - t) ** 3;
  const outBack = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

  // One scene animation at a time; touching anything cancels it.
  let run = 0;
  const settle = () => { run++; };
  function tween(from, to, ms, draw, ease = outCubic) {
    const id = ++run;
    if (calm.matches) return draw(to);
    let start;
    draw(from);
    requestAnimationFrame(function step(now) {
      if (id !== run) return;
      start ??= now;
      const t = clamp((now - start) / ms, 0, 1);
      draw(from + (to - from) * ease(t));
      if (t < 1) requestAnimationFrame(step);
    });
  }

  const svg = stage.querySelector('.art');
  function point(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x, p.y];
  }
  function drag(el, move, begin) {
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      settle();
      el.setPointerCapture(e.pointerId);
      const p = point(e);
      if (begin) begin(...p);
      move(...p);
      const go = ev => move(...point(ev));
      const stop = () => {
        el.removeEventListener('pointermove', go);
        el.removeEventListener('pointerup', stop);
        el.removeEventListener('pointercancel', stop);
      };
      el.addEventListener('pointermove', go);
      el.addEventListener('pointerup', stop);
      el.addEventListener('pointercancel', stop);
    });
  }

  const scenes = {};

  // AudioLift: bars that ring when plucked.
  scenes.audiolift = (() => {
    const bars = $$('audiolift', '.bar').map(el => ({ el, col: +el.dataset.col, a: +el.dataset.a, b: +el.dataset.b }));
    const cols = Array.from({ length: 20 }, () => ({ y: 0, v: 0 }));
    const scale = [0, 2, 4, 7, 9];
    let ticking = false, audio, last = -1;
    // Sound only ever starts from a press.
    function wake() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!audio && Audio) audio = new Audio();
      if (audio) audio.resume();
    }
    function note(i) {
      if (!audio || document.documentElement.classList.contains('quiet')) return;
      const t = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 196 * 2 ** ((scale[i % 5] + 12 * Math.floor(i / 5)) / 12);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(.13, t + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .7);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + .75);
    }
    function frame() {
      let alive = false;
      for (const c of cols) {
        c.v = (c.v - c.y * .16) * .93;
        c.y += c.v;
        if (Math.abs(c.y) + Math.abs(c.v) > .01) alive = true; else c.y = c.v = 0;
      }
      for (const { el, col, a, b } of bars) {
        const grow = clamp(cols[col].y, -(b - a) * .4, 4);
        el.setAttribute('y', a - grow);
        el.setAttribute('height', b - a + grow * 2);
      }
      ticking = alive;
      if (alive) requestAnimationFrame(frame);
    }
    function pluck(i, force = 1.5) {
      if (calm.matches) return;
      for (const [j, k] of [[i - 1, .45], [i, 1], [i + 1, .45]]) if (cols[j]) cols[j].v += force * k;
      if (!ticking) { ticking = true; requestAnimationFrame(frame); }
    }
    function strum(loud) {
      if (calm.matches) { if (loud) [0, 7, 14].forEach(note); return; }
      let next = 0;
      tween(0, 19, 900, v => { for (; next <= v; next++) { pluck(next); if (loud) note(next); } }, linear);
    }
    // Sweep every bar between two pointer samples, so fast drags don't skip any.
    function sweep(x) {
      const c = clamp(Math.floor((x - 13) / 1.2), 0, 19);
      if (last < 0) last = c - Math.sign(c || -1);
      while (last !== c) { last += Math.sign(c - last); pluck(last); note(last); }
    }
    const grab = $('audiolift', '.grab');
    drag(grab, sweep, () => { wake(); last = -1; });
    let over = -1;
    grab.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      const c = clamp(Math.floor((point(e)[0] - 13) / 1.2), 0, 19);
      if (c !== over) pluck(over = c, .8);
    });
    field('play').addEventListener('click', () => { wake(); strum(true); });
    return { enter: () => strum(false) };
  })();

  // ClipTurn: rotate, flip and crop.
  scenes.clipturn = (() => {
    const input = field('turn');
    const home = [9, 7.5, 41, 46.5];
    let box = [...home], angle = 0, flip = 1, facing = 1, grabbed = 0;
    const spins = $$('clipturn', '.spin'), rects = [$('clipturn', '#crop rect'), $('clipturn', '.frame')];
    const handles = $$('clipturn', '.corner');
    const side = i => [i === 1 || i === 2, i > 1];
    function draw() {
      const [x1, y1, x2, y2] = box;
      for (const el of spins) el.setAttribute('transform', `translate(25 27) rotate(${angle}) scale(${flip} 1) translate(-25 -27)`);
      for (const el of rects) for (const [k, v] of Object.entries({ x: x1, y: y1, width: x2 - x1, height: y2 - y1 })) el.setAttribute(k, v);
      handles.forEach((g, i) => {
        const [right, low] = side(i);
        g.setAttribute('transform', `translate(${right ? x2 : x1} ${low ? y2 : y1})`);
        g.querySelector('path').setAttribute('d', `M0 ${low ? -4 : 4}V0H${right ? -4 : 4}`);
      });
    }
    function turn(a) {
      angle = a;
      input.value = Math.round(((a % 360) + 540) % 360 - 180);
      input.setAttribute('aria-valuetext', `${input.value} degrees`);
      draw();
    }
    const at = (x, y) => Math.atan2(y - 27, x - 25) * 180 / Math.PI;
    for (const el of spins) drag(el, (x, y) => turn(at(x, y) - grabbed), (x, y) => { grabbed = at(x, y) - angle; });
    handles.forEach((g, i) => drag(g, (x, y) => {
      const [right, low] = side(i);
      if (right) box[2] = clamp(x, box[0] + 8, 54); else box[0] = clamp(x, -4, box[2] - 8);
      if (low) box[3] = clamp(y, box[1] + 8, 50); else box[1] = clamp(y, 6, box[3] - 8);
      draw();
    }));
    input.addEventListener('input', () => { settle(); turn(+input.value); });
    field('flip').addEventListener('click', () => { facing = -facing; tween(flip, facing, 350, v => { flip = v; draw(); }); });
    return { enter() { box = [...home]; flip = facing = 1; tween(-100, -14, 800, turn, outBack); } };
  })();

  // ClearCut: wipe the background away.
  scenes.clearcut = (() => {
    const input = field('wipe');
    function set(x) {
      x = clamp(x, -1, 51);
      $('clearcut', '#left rect').setAttribute('width', x + 1);
      $('clearcut', '.wipe').setAttribute('transform', `translate(${x} 0)`);
      input.value = Math.round((51 - x) / .52);
      input.setAttribute('aria-valuetext', `${input.value}% removed`);
    }
    for (const s of ['.grab-x', '.scenery', '.subject', '.wipe']) drag($('clearcut', s), set);
    input.addEventListener('input', () => { settle(); set(51 - input.value * .52); });
    return { enter: () => tween(51, 24, 1100, set) };
  })();

  // Tempo: a real countdown, up to a minute.
  scenes.tempo = (() => {
    const input = field('seconds'), button = field('start'), say = field('tempo-say'), scene = field('scene-tempo');
    let left = 40, ends = 0, timer = 0;
    function set(v) {
      left = clamp(v, 0, 60);
      const y = 44 - left / 60 * 34, s = Math.ceil(left - .001);
      $('tempo', '#level rect').setAttribute('y', y);
      $('tempo', '.mark').setAttribute('transform', `translate(0 ${y})`);
      $('tempo', '.digits').textContent = s >= 60 ? '1:00' : `0:${String(s).padStart(2, '0')}`;
      input.value = s;
      input.setAttribute('aria-valuetext', `${s} seconds`);
    }
    function pause() { clearInterval(timer); timer = 0; button.textContent = 'Start'; }
    function clear() { settle(); pause(); say.textContent = ''; scene.removeAttribute('transform'); }
    function tick() {
      set((ends - performance.now()) / 1000);
      if (left) return;
      pause();
      say.textContent = 'Time’s up.';
      tween(1, 0, 900, k => scene.setAttribute('transform', `rotate(${Math.sin(k * 26) * 7 * k} 25 44)`), linear);
    }
    const pick = (_, y) => set(Math.max(1, Math.round((44 - y) / 34 * 60)));
    drag($('tempo', '.grab-y'), pick, clear);
    drag($('tempo', '.mark'), pick, clear);
    input.addEventListener('input', () => { const v = +input.value; clear(); set(v); });
    button.addEventListener('click', () => {
      const running = timer;
      clear();
      if (running) return;
      if (!left) set(40);
      ends = performance.now() + left * 1000;
      timer = setInterval(tick, 50);
      button.textContent = 'Pause';
    });
    return { enter() { clear(); tween(0, 40, 900, set); }, leave: pause };
  })();

  // BodyMetric: measure the t, get the figure.
  scenes.bodymetric = (() => {
    const tall = field('cm'), heavy = field('kg');
    const part = s => $('bodymetric', s);
    let cm = 170, kg = 65;
    function draw() {
      const sy = cm / 185, sx = .55 + kg / 145, top = 44 - 34 * sy, half = 12 * sx;
      part('.body').setAttribute('transform', `translate(25 44) scale(${sx} ${sy}) translate(-25 -44)`);
      part('.height .line').setAttribute('d', `M4 ${top}V44M2.5 44h3`);
      part('.height .knob').setAttribute('transform', `translate(4 ${top})`);
      part('.height text').setAttribute('transform', `translate(2 ${(top + 44) / 2}) rotate(-90)`);
      part('.height text').textContent = `${Math.round(cm)} cm`;
      part('.weight .line').setAttribute('d', `M${25 - half} 46.6H${25 + half}M${25 - half} 45.1v3`);
      part('.weight .knob').setAttribute('transform', `translate(${25 + half} 46.6)`);
      part('.weight text').setAttribute('transform', 'translate(25 50.2)');
      part('.weight text').textContent = `${Math.round(kg)} kg`;
      const bmi = (kg / (cm / 100) ** 2).toFixed(1);
      part('.digits').setAttribute('transform', `translate(${25 + 3 * sx + 1.2} ${44 - 24 * sy - 1.7})`);
      part('.digits').textContent = bmi;
      field('bmi').textContent = `BMI ${bmi}`;
      tall.value = Math.round(cm);
      heavy.value = Math.round(kg);
      tall.setAttribute('aria-valuetext', `${tall.value} centimetres`);
      heavy.setAttribute('aria-valuetext', `${heavy.value} kilograms`);
    }
    drag(part('.height .knob'), (_, y) => { cm = Math.round(clamp((44 - y) / 34 * 185, 140, 200)); draw(); });
    drag(part('.weight .knob'), x => { kg = Math.round(clamp(((x - 25) / 12 - .55) * 145, 40, 110)); draw(); });
    tall.addEventListener('input', () => { settle(); cm = +tall.value; draw(); });
    heavy.addEventListener('input', () => { settle(); kg = +heavy.value; draw(); });
    return { enter: () => tween(0, 1, 900, k => { cm = 140 + 30 * k; kg = 105 - 40 * k; draw(); }, outBack) };
  })();

  // VectorMint: from pixels to points you can pull.
  scenes.vectormint = (() => {
    const input = field('detail');
    // Points marked 1 steer the foot's curves rather than sit on the outline.
    const home = [[20, 10], [28, 10], [28, 20], [37, 20], [37, 27], [28, 27], [28, 34], [28, 38, 1], [36, 36], [36, 43], [20, 47, 1], [20, 34], [20, 27], [13, 27], [13, 20], [20, 20]];
    const sizes = [6, 4.5, 3, 2, 1.2];
    const words = ['Very chunky', 'Chunky', 'Rough', 'Fine', 'Very fine', 'Vector'];
    const probe = document.createElement('canvas').getContext('2d');
    let pts = home.map(p => [...p]);
    const path = () => pts.map((p, i) => {
      const lead = !i ? 'M' : p[2] ? 'Q' : pts[i - 1][2] ? '' : 'L';
      return `${lead}${p[0]} ${p[1]}`;
    }).join(' ') + 'Z';
    const nodes = pts.map((p, i) => {
      const g = document.createElementNS(NS, 'g');
      g.innerHTML = `${p[2] ? '<circle r=".8" class="steer"/>' : '<rect x="-.8" y="-.8" width="1.6" height="1.6"/>'}<circle r="2.6" class="hit"/>`;
      $('vectormint', '.nodes').append(g);
      drag(g, (x, y) => { pts[i][0] = clamp(x, -4, 54); pts[i][1] = clamp(y, 6, 50); draw(); });
      return g;
    });
    function draw() {
      $('vectormint', '.shape').setAttribute('d', path());
      nodes.forEach((g, i) => g.setAttribute('transform', `translate(${pts[i][0]} ${pts[i][1]})`));
      $('vectormint', '.arms').setAttribute('d', [7, 10].map(i => `M${[pts[i - 1], pts[i], pts[i + 1]].map(p => `${p[0]} ${p[1]}`).join('L')}`).join(''));
    }
    let shown = -1;
    function detail(n) {
      n = Math.round(n);
      if (n === shown) return;
      shown = n;
      input.value = n;
      input.setAttribute('aria-valuetext', words[n]);
      field('scene-vectormint').classList.toggle('raster', n < 5);
      if (n === 5) return draw();
      const s = sizes[n], outline = new Path2D(path());
      let cells = '';
      for (let y = 4; y < 51; y += s) for (let x = -5; x < 55; x += s) {
        if (probe.isPointInPath(outline, x + s / 2, y + s / 2)) cells += `<rect x="${x}" y="${y}" width="${s * .94}" height="${s * .94}"/>`;
      }
      $('vectormint', '.pixels').innerHTML = cells;
    }
    input.addEventListener('input', () => { settle(); detail(+input.value); });
    field('reset').addEventListener('click', () => {
      const from = pts.map(p => [...p]);
      detail(5);
      tween(0, 1, 500, k => {
        pts = home.map((p, i) => [from[i][0] + (p[0] - from[i][0]) * k, from[i][1] + (p[1] - from[i][1]) * k, p[2]]);
        draw();
      }, outBack);
    });
    return { enter() { pts = home.map(p => [...p]); shown = -1; tween(0, 5, 1100, detail, linear); } };
  })();

  // Switching tools floods the stage with the new colour, from the tab you pressed.
  const flood = stage.querySelector('.flood');
  let current = '';
  function select(id, tab) {
    if (id === current) return;
    settle();
    if (current) scenes[current].leave?.();
    flood.getAnimations().forEach(a => a.cancel());
    if (tab && !calm.matches) {
      const s = stage.getBoundingClientRect(), t = tab.getBoundingClientRect();
      const x = t.left + t.width / 2 - s.left, y = t.top + t.height / 2 - s.top;
      const reach = Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y));
      stage.style.setProperty('--was', getComputedStyle(stage).getPropertyValue('--ground'));
      flood.hidden = false;
      flood.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${reach}px at ${x}px ${y}px)` }], { duration: 600, easing: 'cubic-bezier(.5,0,.2,1)' })
        .onfinish = () => { flood.hidden = true; stage.style.removeProperty('--was'); };
    } else {
      flood.hidden = true;
      stage.style.removeProperty('--was');
    }
    current = stage.dataset.tool = header.dataset.tool = id;
    for (const t of tabs) {
      const on = t.dataset.tool === id;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      field(`panel-${t.dataset.tool}`).hidden = !on;
      field(`scene-${t.dataset.tool}`).toggleAttribute('hidden', !on);
    }
    scenes[id].enter();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab.dataset.tool, tab));
    tab.addEventListener('keydown', e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      next.focus();
      select(next.dataset.tool, next);
    });
  });
  select('audiolift');
})();
