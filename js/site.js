/* GOAT ST. — shared behaviour (no dependencies) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Opening hours (edit here) ---------- */
  const TZ = 'America/Edmonton';           // Radium Hot Springs, BC = Mountain Time
  const OPEN = 10 * 60, CLOSE = 23 * 60;    // 10:00 am – 11:00 pm, every day
  const BLOCKS = [
    { id: 'brunch',      from: 10 * 60, to: 14 * 60 },
    { id: 'lunchdinner', from: 14 * 60, to: 21 * 60 },
    { id: 'late',        from: 21 * 60, to: 23 * 60 },
  ];
  const fmt = m => { const h = Math.floor(m / 60), ap = h >= 12 ? 'pm' : 'am'; return `${h % 12 || 12} ${ap}`; };
  let mins = 0;
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    mins = +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value;
  } catch { const d = new Date(); mins = d.getHours() * 60 + d.getMinutes(); }
  const isOpen = mins >= OPEN && mins < CLOSE;
  const cur = BLOCKS.find(b => mins >= b.from && mins < b.to);

  $$('.status').forEach(el => {
    el.dataset.open = isOpen ? 1 : 0;
    $('.txt', el).textContent = isOpen
      ? `Open now · ${cur ? ({brunch:'Brunch',lunchdinner:'Lunch & Dinner',late:'Late night'})[cur.id] : 'Open'} · until late`
      : `Closed now · opens ${fmt(OPEN)} daily`;
  });
  if (isOpen && cur) {
    $$(`[data-block="${cur.id}"]`).forEach(el => el.classList.add('is-now'));
    $$('[data-hours="today"]').forEach(el => el.classList.add('is-now'));
  }

  /* ---------- Header ---------- */
  const hdr = $('.hdr'), burger = $('.burger');
  const onScroll = () => hdr.classList.toggle('solid', scrollY > 40);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  burger?.addEventListener('click', () => {
    const o = hdr.classList.toggle('open');
    burger.setAttribute('aria-expanded', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });
  $$('.nav a').forEach(a => a.addEventListener('click', () => { hdr.classList.remove('open'); document.body.style.overflow = ''; burger?.setAttribute('aria-expanded', false); }));

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(el => io.observe(el));
  } else $$('.rv').forEach(el => el.classList.add('in'));

  /* ---------- Menu: highlight tab for visible section ---------- */
  const tabs = $$('.tabs a');
  if (tabs.length) {
    const secs = tabs.map(a => $(a.getAttribute('href')));
    const mark = () => {
      let cur = secs[0];
      secs.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * .4) cur = s; });
      tabs.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
    };
    mark(); addEventListener('scroll', mark, { passive: true });
    // Center the tapped tab by moving only the tab strip. scrollIntoView() would cancel the page's own scroll.
    tabs.forEach(a => a.addEventListener('click', () => {
      const strip = a.parentElement;
      strip.scrollLeft = a.offsetLeft - strip.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2;
    }));
  }

  /* ---------- Gallery: filter + lightbox ---------- */
  const grid = $('.masonry');
  if (grid) {
    const links = $$('a', grid);
    $$('.chip').forEach(c => c.addEventListener('click', () => {
      $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === c));
      links.forEach(a => a.hidden = c.dataset.f !== 'all' && a.dataset.cat !== c.dataset.f);
    }));
    const lb = $('.lb'), img = $('img', lb), cap = $('figcaption', lb);
    let idx = 0;
    const vis = () => links.filter(a => !a.hidden);
    const show = i => { const v = vis(); idx = (i + v.length) % v.length; img.src = v[idx].href; img.alt = v[idx].querySelector('img').alt; cap.textContent = `${img.alt} · ${idx + 1}/${v.length}`; };
    links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(vis().indexOf(a)); lb.showModal(); }));
    $('.x', lb).onclick = () => lb.close();
    $('.pv', lb).onclick = () => show(idx - 1);
    $('.nx', lb).onclick = () => show(idx + 1);
    lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    let sx = 0; lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1)); });
  }
})();
