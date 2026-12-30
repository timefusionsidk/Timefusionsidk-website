// Samples: pick a slit and it opens; the others close up into spines. On phones it is a list that unfolds.
(() => {
  const list = document.querySelector('.look .slits');
  if (!list) return;
  const look = document.querySelector('.look'), header = document.querySelector('header'), theme = document.querySelector('meta[name=theme-color]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width:900px)');
  const items = [...list.children];
  const slit = li => li.querySelector('.slit');
  let open = null, timer = 0;

  list.classList.add('alive');
  items.forEach(li => { li.querySelector('.about').hidden = true; slit(li).setAttribute('aria-expanded', 'false'); });

  function show(li, n) {
    const shots = li.querySelector('.shots');
    let img = shots.querySelector(`[data-n="${n}"]`) || (n === 0 && shots.firstElementChild);
    if (!img) {
      img = li.querySelectorAll('.views img')[n].cloneNode();
      img.loading = 'eager'; img.dataset.n = n;
      shots.append(img);
      img.getBoundingClientRect();
    }
    [...shots.children].forEach(s => s.classList.toggle('front', s === img));
    li.querySelectorAll('.views button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  }
  const at = li => [...li.querySelectorAll('.views button')].findIndex(b => b.getAttribute('aria-pressed') === 'true');

  // Turn through the three pictures by itself until the visitor takes over.
  function turn(li) {
    clearInterval(timer);
    if (calm.matches) return;
    timer = setInterval(() => { if (!document.hidden) show(li, (at(li) + 1) % 3); }, 3400);
  }

  function pick(li, { link = true, jump = false } = {}) {
    clearInterval(timer);
    if (open) { open.classList.remove('on'); open.querySelector('.about').hidden = true; slit(open).setAttribute('aria-expanded', 'false'); show(open, 0); }
    const before = li && slit(li).getBoundingClientRect().top;
    open = li;
    list.classList.toggle('picked', Boolean(li));
    if (li) {
      li.classList.add('on');
      li.querySelector('.about').hidden = false;
      slit(li).setAttribute('aria-expanded', 'true');
      show(li, 0); turn(li);
    }
    // The page takes the colours of the open sample.
    for (const el of [look, header]) for (const v of ['--ground', '--ink']) li ? el.style.setProperty(v, li.style.getPropertyValue(v)) : el.style.removeProperty(v);
    if (theme) theme.content = li ? li.style.getPropertyValue('--ground') : '#2348ef';
    if (link) history.replaceState(null, '', li ? `#${li.id}` : location.pathname);
    // On phones, keep the row you tapped under your finger when one above it folds away.
    if (li && phone.matches) jump ? li.scrollIntoView({ behavior: 'instant' }) : scrollBy({ top: slit(li).getBoundingClientRect().top - before, behavior: 'instant' });
  }

  items.forEach((li, i) => {
    slit(li).addEventListener('click', () => {
      if (open !== li) { pick(li); window.sfx?.play('layer', i); } else { pick(null); window.sfx?.play('drawer', false); }
    });
    slit(li).addEventListener('keydown', e => {
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      slit(items[(to + items.length) % items.length]).focus();
    });
    li.querySelectorAll('.views button').forEach((b, n) => b.addEventListener('click', () => { clearInterval(timer); show(li, n); }));
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) { const was = open; pick(null); slit(was).focus(); } });

  // timefusionsidk.com/samples#fashion opens that sample straight away.
  const linked = () => { const li = items.find(x => `#${x.id}` === location.hash); if (li && li !== open) pick(li, { link: false, jump: true }); };
  addEventListener('hashchange', linked);
  linked();
})();
