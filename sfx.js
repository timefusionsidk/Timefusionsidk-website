// Sound effects, all made in the browser so there are no audio files to load.
// Nothing plays until the visitor clicks, taps or presses a key, and the button mutes it all.
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  const root = document.documentElement;
  const one = s => document.querySelector(s);
  let ctx, out, hiss, woke = 0, muted = false;
  try { muted = localStorage.getItem('sound') === 'off'; } catch {}

  function wake() {
    if (muted) return;
    if (!ctx) {
      ctx = new Audio();
      const limit = ctx.createDynamicsCompressor();
      out = ctx.createGain(); out.gain.value = .55;
      out.connect(limit).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') { woke = performance.now(); ctx.resume(); }
  }
  const ready = () => ctx && !muted && !document.hidden && (ctx.state === 'running' || performance.now() - woke < 300);

  function envelope(t, dur, vol, attack = .006) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    g.connect(out);
    return g;
  }
  // A note, optionally sliding to another pitch.
  function tone(freq, { at = 0, dur = .12, vol = .16, type = 'sine', to, attack } = {}) {
    if (!ready()) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    o.connect(envelope(t, dur, vol, attack));
    o.start(t); o.stop(t + dur + .02);
  }
  // Filtered noise, for splashes, clicks and paper.
  function noise({ at = 0, dur = .1, vol = .1, freq = 2000, to, q = 1, type = 'bandpass', attack } = {}) {
    if (!ready()) return;
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = hiss; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    s.connect(f).connect(envelope(t, dur, vol, attack));
    s.start(t, Math.random() * .4); s.stop(t + dur + .02);
  }
  const step = n => 262 * 2 ** (([0, 2, 4, 7, 9][((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
  const run = (notes, gap, opts) => notes.forEach((n, i) => tone(step(n), { ...opts, at: i * gap }));
  const last = {};
  const every = (key, ms) => { const now = performance.now(); if (now - (last[key] || 0) < ms) return false; last[key] = now; return true; };

  const sounds = {
    string: i => tone(196 * 2 ** (([0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5)) / 12), { dur: .7, vol: .2, type: 'triangle', attack: .008 }),
    tap: () => { tone(520, { to: 300, dur: .07, vol: .2 }); noise({ dur: .025, vol: .05, freq: 3200 }); },
    pop: n => tone(step(n), { to: step(n) * 1.6, dur: .11, vol: .2 }),
    unpop: () => tone(440, { to: 220, dur: .11, vol: .16 }),
    send: () => { noise({ dur: .5, vol: .12, freq: 500, to: 3500, attack: .15 }); run([5, 7, 9, 10, 12], .09, { dur: .5, type: 'triangle' }); },
    key: () => { if (every('key', 35)) tone(700 + Math.random() * 500, { dur: .045, vol: .07, type: 'triangle' }); },
    splash: () => { noise({ dur: .55, vol: .2, freq: 1800, to: 350, type: 'lowpass' }); tone(180, { to: 520, dur: .25, vol: .16, at: .05 }); tone(520, { to: 260, dur: .3, vol: .1, at: .3 }); },
    ding: () => { tone(1320, { dur: .6, vol: .12 }); tone(1980, { dur: .4, vol: .06, at: .02 }); },
    beep: () => tone(1480, { dur: .09, vol: .09, type: 'square' }),
    register: () => { noise({ dur: .08, vol: .18, freq: 900 }); tone(1568, { at: .08, dur: .5, vol: .14 }); tone(2093, { at: .16, dur: .7, vol: .14 }); },
    tear: () => noise({ dur: .22, vol: .16, freq: 3500, to: 1200 }),
    servo: speed => { if (every('servo', 90)) tone(110 + speed * 40, { to: 130 + speed * 55, dur: .1, vol: .045, type: 'sawtooth' }); },
    grab: () => { noise({ dur: .05, vol: .2, freq: 1500, q: 4 }); tone(300, { to: 450, dur: .09, type: 'square', vol: .07 }); },
    clunk: () => { tone(150, { to: 70, dur: .18, vol: .35 }); noise({ dur: .05, vol: .14, freq: 800 }); },
    miss: () => tone(220, { to: 130, dur: .22, vol: .14, type: 'triangle' }),
    win: () => run([5, 7, 9, 10, 9, 10], .1, { dur: .35, type: 'triangle', vol: .18 }),
    shuffle: () => { for (let i = 0; i < 9; i++) noise({ at: i * .035, dur: .03, vol: .12, freq: 1500 + Math.random() * 3000, q: 6 }); },
    chime: () => [5, 7, 8, 10].forEach((n, i) => tone(step(n), { at: i * .05, dur: 1.4, vol: .09 })),
    sparkle: x => { if (every('sparkle', 70)) tone(step(8 + Math.round(x * 9)), { dur: .09, vol: .05 }); },
    ratchet: () => noise({ dur: .02, vol: .12, freq: 2400, q: 8 }),
    hover: n => { if (every('hover', 55)) tone(step(8 + n % 8), { dur: .06, vol: .035, type: 'triangle' }); },
    // The t on the contact page talks in little blips, one for each few letters.
    babble: text => { const n = Math.min(14, Math.ceil(text.length / 3)); for (let i = 0; i < n; i++) { const f = 330 + (text.charCodeAt(i * 3) * 37) % 260; tone(f, { to: f * 1.18, at: i * .062, dur: .07, vol: .07, type: 'square' }); } },
    drawer: open => { noise({ dur: .16, vol: .1, freq: open ? 500 : 2000, to: open ? 2200 : 500 }); tone(open ? 330 : 494, { to: open ? 494 : 330, dur: .14, vol: .12 }); },
    // The film: a wire whips in, clicks home on its own note, and the sign powers up.
    whip: i => noise({ dur: .3, vol: .13, freq: 700 + i * 90, to: 3600, q: 3, attack: .12 }),
    plug: i => { noise({ dur: .035, vol: .2, freq: 2600, q: 2 }); tone(90, { to: 55, dur: .09, vol: .22 }); tone(step(i), { at: .02, dur: .45, vol: .13, type: 'triangle' }); },
    unplug: i => { noise({ dur: .03, vol: .13, freq: 1500, q: 2 }); tone(step(i), { to: step(i) * .6, dur: .13, vol: .08, type: 'triangle' }); },
    power: () => {
      for (const at of [0, .08, .17, .24, .31]) noise({ at, dur: .04, vol: .16, freq: 4200 + at * 3000, q: 2 });
      tone(55, { dur: 1.6, vol: .16, type: 'sawtooth', attack: .3 }); tone(110, { to: 220, dur: .7, vol: .1, attack: .3 });
      [0, 2, 4, 5, 9].forEach((n, i) => tone(step(n + 5), { at: .35 + i * .035, dur: 1.5, vol: .08, type: 'triangle' }));
    },
    dim: () => { tone(220, { to: 48, dur: .5, vol: .16, type: 'sawtooth' }); noise({ dur: .3, vol: .08, freq: 2400, to: 300 }); },
    spark: () => { if (every('spark', 160)) for (let i = 0; i < 4; i++) noise({ at: i * .03, dur: .02, vol: .14, freq: 3500 + Math.random() * 3000, q: 4 }); },
    // Wires yanked out, then a projector running up to speed.
    reel: () => { noise({ dur: .45, vol: .2, freq: 3800, to: 260 }); let at = .15; for (let i = 0; i < 16; i++) { noise({ at, dur: .022, vol: .11, freq: 1700, q: 5 }); at += .11 - i * .0052; } },
    // One note for each layer of the home page logo, with a puff of air as it moves.
    layer: n => { noise({ dur: .28, vol: .07, freq: 400, to: 2200, attack: .1 }); tone(step(n + 4), { dur: .55, vol: .15, type: 'triangle' }); tone(step(n + 9), { dur: .3, vol: .04, at: .03 }); },
    together: () => { noise({ dur: .4, vol: .09, freq: 2500, to: 300, attack: .2 }); [0, 2, 3, 5, 8].forEach(n => tone(step(n), { at: .2, dur: 1.3, vol: .09, type: 'triangle' })); },
  };
  const play = (name, arg) => { if (ready()) sounds[name](arg); };

  window.sfx = { play };

  // The mute button.
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'sound';
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="horn" d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 9q2 3 0 6M18.5 6.5q4 5.500 0 11"/><path class="off" d="M16.500 9.500l5 5M21.500 9.500l-5 5"/></svg>';
  function show() {
    root.classList.toggle('quiet', muted);
    button.setAttribute('aria-label', 'Sound effects');
    button.setAttribute('aria-pressed', String(!muted));
    button.title = muted ? 'Turn sound on' : 'Turn sound off';
  }
  button.addEventListener('click', () => {
    muted = !muted; show();
    try { localStorage.setItem('sound', muted ? 'off' : 'on'); } catch {}
    if (!muted) { wake(); play('ding'); }
  });
  // Floating in the corner on wide screens; beside the menu where space is tight.
  const small = matchMedia('(max-width:1000px)');
  const park = () => { const menu = one('header .narrow'); if (small.matches && menu) menu.before(button); else document.body.append(button); };
  small.addEventListener('change', park);
  park();
  show();

  for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(type, wake, true);

  // Anything pressable gets a tap, unless it has a sound of its own.
  addEventListener('click', e => {
    const el = e.target.closest?.('a, button, summary, [role=tab]');
    if (!el || el === button) return;
    if (el.matches('[data-price]')) play('beep');
    else if (el.id === 'clear') play('tear');
    else if (el.id === 'send' || el.id === 'kit-go') play('send');
    else if (el.id === 'copy') play('ding');
    else if (el.id === 'nudge') play('splash');
    else if (el.id === 'scatter') play('shuffle');
    else if (el.matches('summary')) play('drawer', !el.parentElement.open);
    else if (!['play', 'tune', 'watch', 'leave'].includes(el.id)) play('tap');
  });
  addEventListener('change', e => {
    const el = e.target;
    if (el.name === 'part') play(el.checked ? 'pop' : 'unpop', 4 + document.querySelectorAll('[name=part]:checked').length);
    else if (el.name === 'kind' || el.name === 'mood') play('pop', 5 + [...document.getElementsByName(el.name)].indexOf(el));
  });
  addEventListener('input', e => {
    if (e.target.type === 'range') { if (every('range', 60)) play('pop', 3 + Math.round((e.target.value - e.target.min) / ((e.target.max || 100) - e.target.min) * 10)); }
    else if (e.target.matches('textarea, input[type=text], input:not([type])')) play('key');
  });

  // Passing over anything pressable gives a quiet note, higher as you move along a row.
  addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const el = e.target.closest?.('a, button, summary, .pick');
    if (!el || el.contains(e.relatedTarget)) return;
    if (el.id === 'watch') { if (one('.cinema.lit')) play('spark'); return; }
    const row = el.closest('li') || el;
    play('hover', [...row.parentElement.children].indexOf(row));
  });

  // Watch what the page says happened.
  const watch = (el, fn, opts = { childList: true, characterData: true, subtree: true }) => { if (el) new MutationObserver(fn).observe(el, opts); };

  const armSay = one('#arm-say');
  watch(armSay, () => {
    const said = armSay.textContent;
    if (said.startsWith('Got it')) play('grab');
    else if (said === 'That fits.') play('clunk');
    else if (said.startsWith('Built')) { play('clunk'); play('win'); }
    else if (said) play('miss');
  });

  const bubble = one('#bubble');
  watch(bubble, () => play('babble', bubble.textContent));

  const inStep = one('#step');
  let together = false;
  watch(inStep, () => {
    const n = parseInt(inStep.textContent, 10);
    if (n >= 95 && !together) play('chime');
    together = n >= 95 || (together && n > 60);
  });

  const story = one('.story');
  if (story) {
    const order = ['services', 'products', 'electronics', 'robotics', 'research', 'tools'];
    let was = story.dataset.part;
    watch(story, () => {
      const now = story.dataset.part;
      if (now === was) return;
      if (order.includes(now)) play('layer', 5 - order.indexOf(now));
      else if (was === 'tools') play('together');
      was = now;
    }, { attributeFilter: ['data-part'] });
  }

  // Sounds that follow the pointer: spinning the logo, the robot arm, the light board.
  let px = 0, py = 0, spun = 0;
  addEventListener('pointermove', e => {
    const moved = Math.hypot(e.clientX - px, e.clientY - py), t = e.target;
    px = e.clientX; py = e.clientY;
    if (!t.closest) return;
    if (t.closest('.story .sticky') && e.buttons) { spun += moved; if (spun > 28) { spun = 0; play('ratchet'); } }
    else if (t.closest('#arm') && moved > 2) play('servo', Math.min(3, moved / 8));
    else if (t.id === 'leds') play('sparkle', e.offsetX / t.clientWidth);
  }, { passive: true });
})();
