// The small interactive pieces on the services, products, lab and contact pages.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const one = s => document.querySelector(s);
  // Run a drawing loop only while its element is on screen.
  function whileSeen(el, draw) {
    let on = false, id = 0;
    const step = now => { id = 0; draw(now); if (on) id = requestAnimationFrame(step); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) id = requestAnimationFrame(step); }).observe(el);
  }

  // Services: put together a project and turn it into a brief.
  const kit = one('#kit');
  if (kit) {
    const mock = one('.mock'), go = one('#kit-go'), say = one('#kit-say');
    const update = () => {
      const kind = kit.querySelector('[name=kind]:checked').value;
      const parts = [...kit.querySelectorAll('[name=part]:checked')].map(i => i.value);
      mock.dataset.kind = kit.querySelector('[name=kind]:checked').id;
      for (const b of mock.querySelectorAll('[data-has]')) b.classList.toggle('in', parts.includes(b.dataset.has));
            const tail = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
      const brief = `I’d like to build ${kind}${parts.length ? ` with ${tail}` : ''}.`;
      say.textContent = brief;
      go.href = `/contact#brief=${encodeURIComponent(brief)}`;
    };
    kit.addEventListener('change', update);
    update();
  }

  // Contact: write the message, carry it into the visitor's own email app.
  const brief = one('#brief');
  if (brief) {
    const moods = {
      hi: ['Hello!', '', 'Hey! Take your time.', 'Hi! I was wondering…'],
      idea: ['An idea', 'I have an idea: ', 'Ooh, an idea! Rough ones count too.', 'A booking site for my studio, with payments'],
      question: ['A quick question', 'Quick question: ', 'Ask away. There are no silly ones.', 'Can you…?'],
      broken: ['Something broke', 'Tool:\nBrowser and device:\nWhat happened: ', 'Oh no! Thanks for telling us.', 'What happened?'],
    };
    const text = new URLSearchParams(location.hash.slice(1)).get('brief');
    const address = one('.document .email').getAttribute('href');
    const note = one('#note'), send = one('#send'), sent = one('#sent'), copy = one('#copy');
    const bubble = one('#bubble'), floaty = one('.floaty');
    const mood = () => moods[note.elements.mood.value];
    const untouched = () => !brief.value.trim() || Object.values(moods).some(m => m[1] === brief.value);
    function speak(line) {
      if (bubble.textContent === line) return;
      bubble.textContent = line;
      if (!calm.matches) bubble.animate([{ scale: .85 }, { scale: 1.04, offset: .6 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
    }
    function update() {
      const words = brief.value.trim();
      send.href = `${address}?subject=${encodeURIComponent(mood()[0])}&body=${encodeURIComponent(words || 'Hi! Just wanted to say hello.')}`;
      floaty.classList.toggle('looking', document.activeElement === brief || !untouched());
      speak(untouched() ? mood()[2] : words.length < 90 ? 'We’re all ears. Well, all t.' : 'Oh, this is getting good!');
    }
    note.addEventListener('change', e => {
      if (e.target.name !== 'mood') return;
      if (untouched()) brief.value = mood()[1];
      brief.placeholder = mood()[3];
      update();
    });
    for (const e of ['input', 'focus', 'blur']) brief.addEventListener(e, update);
    send.addEventListener('click', () => {
      sent.textContent = 'Your email app should be open now. Press send there and you’ve made our day. If nothing opened, copy our address instead.';
      speak('Yay, a message! Thank you.');
      if (!calm.matches) one('.boat').animate([{ translate: '0', opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .85 }, { translate: `${-floaty.offsetWidth * .62}px`, opacity: 0 }], { duration: 3600, easing: 'ease-in-out' });
    });
    copy.addEventListener('click', async () => {
      const plain = address.replace('mailto:', '');
      try { await navigator.clipboard.writeText(plain); sent.textContent = 'Copied. Paste it into any email and write whatever you like.'; }
      catch { sent.textContent = `Here it is: ${plain}`; }
    });
    let pushes = 0;
    one('#nudge').addEventListener('click', () => {
      speak(['Wheee!', 'Again! Again!', 'Okay, now I’m dizzy.'][pushes++ % 3]);
      if (!calm.matches) one('.bob').animate([{ transform: 'none' }, { transform: 'translate(-26px,4px) rotate(-9deg)' }, { transform: 'translate(20px,-6px) rotate(8deg)' }, { transform: 'translate(-8px,2px) rotate(-3deg)' }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
    });
    if (text) { note.elements.mood.value = 'idea'; brief.value = text.slice(0, 600); }
    update();
  }

  // Products: a toy till.
  const till = one('.till');
  if (till) {
    const slip = one('#slip'), total = one('#total'), bill = new Map();
    const money = n => `₹${n}`;
    function show() {
      slip.replaceChildren(...[...bill].map(([name, { price, n }]) => {
        const li = document.createElement('li');
        for (const s of [name, `× ${n}`, money(price * n)]) { const c = document.createElement('span'); c.textContent = s; li.append(c); }
        return li;
      }));
      total.textContent = money([...bill.values()].reduce((sum, b) => sum + b.price * b.n, 0));
      till.classList.toggle('blank', !bill.size);
    }
    till.addEventListener('click', e => {
      const b = e.target.closest('[data-price]');
      if (b) { const was = bill.get(b.dataset.name) || { price: +b.dataset.price, n: 0 }; was.n++; bill.set(b.dataset.name, was); show(); }
      if (e.target.closest('#clear')) { bill.clear(); show(); }
    });
    show();
  }

  // Lab: a light board that shows whatever you type.
  const board = one('#leds');
  if (board) {
    const input = one('#words'), ctx = board.getContext('2d');
    const rows = 13, small = innerWidth < 760, cols = small ? 34 : 72, cell = 20;
    board.width = cols * cell; board.height = rows * cell;
    const off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true });
    let bits = [], wide = 1, glow = new Float32Array(rows * cols), touch = new Float32Array(rows * cols);
    function set() {
      const text = input.value.trim() || 'type something';
      const font = '800 13px Anybody, sans-serif';
      o.font = font; wide = Math.ceil(o.measureText(text).width) + 14;
      off.width = wide; off.height = rows;
      o.font = font; o.textBaseline = 'alphabetic'; o.fillStyle = '#fff'; o.fillText(text, 1, 10.5);
      const d = o.getImageData(0, 0, wide, rows).data;
      bits = Array.from({ length: wide * rows }, (_, i) => d[i * 4 + 3] > 110);
    }
    input.addEventListener('input', set);
    document.fonts.load('800 13px Anybody').then(set, set);
    set();
    board.addEventListener('pointermove', e => {
      const r = board.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * cols, y = (e.clientY - r.top) / r.height * rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const d = Math.hypot(i + .5 - x, j + .5 - y); if (d < 2.2) touch[j * cols + i] = 1; }
    });
    whileSeen(board, now => {
      const shift = calm.matches ? 0 : Math.floor(now / 70);
      ctx.fillStyle = '#063528'; ctx.fillRect(0, 0, board.width, board.height);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i, on = bits[j * wide + (i + shift) % wide] ? 1 : 0;
        glow[k] += (on - glow[k]) * .45; touch[k] *= .95;
        const g = glow[k], h = touch[k], x = (i + .5) * cell, y = (j + .5) * cell;
        ctx.fillStyle = h > .1 && h > g ? `rgba(255,92,143,${.15 + h * .85})` : `rgba(${g > .1 ? '255,225,77' : '151,234,176'},${.1 + g * .9})`;
        ctx.beginPath(); ctx.arc(x, y, cell * (.27 + .13 * Math.max(g, h)), 0, 7); ctx.fill();
      }
    });
  }

  // Lab: a robot arm with three pieces to put together.
  const arm = one('#arm');
  if (arm) {
    const say = one('#arm-say'), L = [23, 21, 7], root = [50, 50];
    const joints = [[...root], [44, 30], [58, 20], [60, 26]];
    const pieces = [...arm.querySelectorAll('.piece')].map((el, i) => ({ el, home: [[14, 46.5], [31, 47.7], [87, 44]][i], at: [], done: false }));
    const goal = [68, 28];
    let aim = [62, 24], held = null, easeTo = [62, 24];
    const place = p => p.el.setAttribute('transform', `translate(${p.at[0]} ${p.at[1]}) scale(.8)`);
    function reset() { for (const p of pieces) { p.at = [...p.home]; p.done = false; p.el.classList.remove('set'); place(p); } held = null; arm.classList.remove('built'); say.textContent = ''; }
    function solve(target) {
      const reach = L[0] + L[1] - .5, wrist = [target[0], target[1] - L[2]];
      let dx = wrist[0] - root[0], dy = wrist[1] - root[1], d = Math.hypot(dx, dy);
      if (d > reach) { dx *= reach / d; dy *= reach / d; d = reach; }
      d = Math.max(d, 4);
      const base = Math.atan2(dy, dx), bend = Math.acos(clamp((L[0] ** 2 + d * d - L[1] ** 2) / (2 * L[0] * d), -1, 1));
      const a = base + (dx < 0 ? bend : -bend);
      joints[1] = [root[0] + Math.cos(a) * L[0], root[1] + Math.sin(a) * L[0]];
      joints[2] = [root[0] + dx, root[1] + dy];
      joints[3] = [joints[2][0], joints[2][1] + L[2]];
    }
    const parts = Object.fromEntries(['upper', 'fore', 'elbow', 'wrist', 'grip'].map(k => [k, arm.querySelector(`.${k}`)]));
    function draw() {
      const [, e, w, g] = joints;
      parts.upper.setAttribute('d', `M${root}L${e}`);
      parts.fore.setAttribute('d', `M${e}L${w}`);
      parts.elbow.setAttribute('transform', `translate(${e})`);
      parts.wrist.setAttribute('transform', `translate(${w})`);
      const o = held ? 2.3 : 3.6;
      parts.grip.setAttribute('d', `M${w}V${g[1] - 3.5}M${g[0] - o} ${g[1]}v-3.5h${o * 2}v3.5`);
      if (held) { held.at = [clamp(g[0], 3, 97), clamp(g[1] + 1.5, 3, 47)]; place(held); }
    }
    function toggle() {
      const g = joints[3];
      if (held) {
        const p = held; held = null;
        if (Math.hypot(p.at[0] - goal[0] - +p.el.dataset.x, p.at[1] - goal[1] - +p.el.dataset.y) < 6) {
          p.at = [goal[0] + +p.el.dataset.x, goal[1] + +p.el.dataset.y]; p.done = true; p.el.classList.add('set');
        } else p.at[1] = p.home[1];
        place(p);
        if (pieces.every(q => q.done)) { arm.classList.add('built'); say.textContent = 'Built. Nice handling.'; }
        else say.textContent = p.done ? 'That fits.' : 'Dropped. Pick it up again.';
      } else {
        held = pieces.filter(p => !p.done).map(p => [Math.hypot(p.at[0] - g[0], p.at[1] - g[1]), p]).sort((a, b) => a[0] - b[0]).find(([d]) => d < 9)?.[1] || null;
        say.textContent = held ? 'Got it. Carry it to the outline.' : 'Move closer to a piece.';
      }
    }
    const point = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(arm.getScreenCTM().inverse()); return [clamp(q.x, 3, 97), clamp(q.y, 5, 45)]; };
    const step = () => { easeTo = easeTo.map((v, i) => v + (aim[i] - v) * (calm.matches ? 1 : .22)); solve(easeTo); draw(); };
    arm.addEventListener('pointermove', e => { aim = point(e); });
    // Touch: drag a piece across. Mouse: click to grip, click to let go.
    let far = 0, from = [0, 0];
    arm.addEventListener('pointerdown', e => {
      aim = point(e); from = aim; far = 0; arm.setPointerCapture(e.pointerId);
      if (!held) { easeTo = aim; step(); toggle(); far = held ? 1 : 0; }
    });
    arm.addEventListener('pointerup', e => {
      const p = point(e), moved = Math.hypot(p[0] - from[0], p[1] - from[1]) > 4;
      if (held && (moved || !far)) { easeTo = aim = p; step(); toggle(); }
    });
    arm.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
      if (d) { aim = [clamp(aim[0] + d[0], 3, 97), clamp(aim[1] + d[1], 5, 45)]; e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); easeTo = aim; step(); toggle(); }
    });
    one('#arm-reset').addEventListener('click', reset);
    reset();
    whileSeen(arm, step);
  }

  // Lab: clocks that pull each other into step (the Kuramoto model).
  const field = one('#clocks');
  if (field) {
    const ctx = field.getContext('2d'), pull = one('#pull'), readout = one('#step');
    let W, H, cols, rows, R, clocks = [], last = 0;
    const scatter = () => { for (const c of clocks) c.a = Math.random() * Math.PI * 2; };
    function size() {
      const r = field.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; field.width = W * d; field.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const pitch = W < 760 ? 46 : 66;
      cols = Math.floor(W / pitch); rows = Math.floor(H / pitch); R = pitch * .4;
      clocks = Array.from({ length: cols * rows }, (_, i) => clocks[i] || { a: Math.random() * Math.PI * 2, w: 1.3 + (Math.random() - .5) * .9 });
    }
    addEventListener('resize', size);
    one('#scatter').addEventListener('click', scatter);
    size();
    let shown = 0;
    whileSeen(field, now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      let x = 0, y = 0;
      for (const c of clocks) { x += Math.cos(c.a); y += Math.sin(c.a); }
      const r = Math.hypot(x, y) / clocks.length, mean = Math.atan2(y, x), k = pull.value / 100 * 3;
      ctx.clearRect(0, 0, W, H);
      const ox = (W - cols * R * 2.5) / 2 + R * 1.250, oy = (H - rows * R * 2.5) / 2 + R * 1.250;
      clocks.forEach((c, i) => {
        c.a += (c.w + k * r * Math.sin(mean - c.a)) * dt * (calm.matches ? .25 : 1);
        const px = ox + (i % cols) * R * 2.5, py = oy + Math.floor(i / cols) * R * 2.5;
        const near = (Math.cos(c.a - mean) + 1) / 2;
        ctx.fillStyle = near > .93 ? '#4a1fd1' : '#e2d8ff'; ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.fill();
        ctx.strokeStyle = near > .93 ? '#fff' : '#1d0d52'; ctx.lineWidth = R * .2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(c.a) * R * .66, py + Math.sin(c.a) * R * .66); ctx.stroke();
      });
      if (now - shown > 250) { shown = now; readout.textContent = `${Math.round(r * 100)}% in step`; }
    });
  }
})();
