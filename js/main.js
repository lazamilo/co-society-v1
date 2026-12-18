(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Liquid glass refraction (Chromium) ----------
     For each .lg pane, draw a displacement map: flat in the middle, bending light inward along a
     rounded bezel, like the edge of a thick glass lens. Used as an SVG filter in backdrop-filter. */
  const ua = navigator.userAgent;
  const canRefract = /Chrome\//.test(ua) && !/Edg\/|OPR\//.test(ua) && CSS.supports('backdrop-filter', 'url(#x) blur(2px)') && !reduce;
  const defs = $('#lg-defs defs');
  let fid = 0;
  const buildMap = (w, h, r, bezel) => {
    const s = 0.5, W = Math.max(2, Math.round(w * s)), H = Math.max(2, Math.round(h * s));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
    const hx = w / 2, hy = h / 2, rr = Math.min(r, hx, hy);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = (x + .5) / s - hx, py = (y + .5) / s - hy;
      const qx = Math.abs(px) - (hx - rr), qy = Math.abs(py) - (hy - rr);
      let nx, ny, dist;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; dist = rr - l; }
      else if (qx > qy) { nx = 1; ny = 0; dist = rr - qx; }
      else { nx = 0; ny = 1; dist = rr - qy; }
      nx *= Math.sign(px) || 1; ny *= Math.sign(py) || 1;
      const t = Math.max(0, 1 - dist / bezel), m = t * t;
      const i = (y * W + x) * 4;
      d[i] = 128 - nx * m * 127; d[i + 1] = 128 - ny * m * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  };
  const refract = el => {
    const b = el.getBoundingClientRect();
    if (b.width < 8 || b.height < 8) return;
    const cs = getComputedStyle(el);
    const r = parseFloat(cs.borderTopLeftRadius) || 0;
    const bezel = Math.min(18, Math.min(b.width, b.height) / 3);
    const id = el.dataset.lgf || (el.dataset.lgf = 'lgf' + (++fid));
    let f = document.getElementById(id);
    if (!f) {
      f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
      f.id = id; f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', '100%'); f.setAttribute('height', '100%');
      f.setAttribute('color-interpolation-filters', 'sRGB');
      f.innerHTML = '<feImage result="m" preserveAspectRatio="none" x="0" y="0"/><feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G"/>';
      defs.appendChild(f);
    }
    const im = f.querySelector('feImage');
    im.setAttribute('width', b.width); im.setAttribute('height', b.height);
    im.setAttribute('href', buildMap(b.width, b.height, r, bezel));
    f.querySelector('feDisplacementMap').setAttribute('scale', Math.round(Math.min(40, bezel * 2)));
    el.style.setProperty('--lg-map', `url(#${id})`);
  };
  if (canRefract) {
    document.documentElement.classList.add('lg-refract');
    const ro = new ResizeObserver(es => es.forEach(e => refract(e.target)));
    const watch = () => $$('.lg').forEach(el => { if (!el.dataset.lgw) { el.dataset.lgw = 1; ro.observe(el); } });
    watch();
    window.__lgWatch = watch;
  }

  /* ---------- Hero words ---------- */
  const title = $('[data-split]');
  title.innerHTML = title.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');

  /* ---------- Nav: sits over the hero, becomes a smoked glass capsule once you scroll ---------- */
  const nav = $('#nav'), bar = $('.nav__bar');
  const onScroll = y => {
    const fixed = y > 140;
    if (fixed !== nav.classList.contains('is-fixed')) {
      nav.classList.toggle('is-fixed', fixed);
      bar.classList.toggle('lg', fixed);
      bar.classList.toggle('lg--smoke', fixed);
      window.__lgWatch && window.__lgWatch();
    }
  };

  /* Mobile menu */
  const burger = $('.nav__burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open);
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', !open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => burger.click()));

  /* Before / after */
  $$('[data-compare]').forEach(c => {
    const r = $('input', c);
    r.addEventListener('input', () => c.style.setProperty('--pos', r.value + '%'));
  });


  /* Voices: rotate quotes every 7 s; dots jump to a quote */
  const quotes = $$('.quote'), qDots = $$('.voices__dots button');
  let qi = 0, qTimer;
  const showQuote = i => {
    qi = (i + quotes.length) % quotes.length;
    quotes.forEach((q, k) => q.classList.toggle('is-on', k === qi));
    qDots.forEach((d, k) => d.classList.toggle('is-on', k === qi));
  };
  const qStart = () => { clearInterval(qTimer); if (!reduce) qTimer = setInterval(() => showQuote(qi + 1), 7000); };
  qDots.forEach((d, k) => d.addEventListener('click', () => { showQuote(k); qStart(); }));
  qStart();


  /* ---------- Dashboard: clickable views ---------- */
  const dash = $('#dash');
  if (dash) {
    const views = $$('.view', dash), navBtns = $$('.dash__nav button', dash);
    const units = {
      'A-101': { status: 'sold', type: 'Apartment', rooms: '3 rooms', area: '96 m²', floor: 'Ground', price: '8 450 000 SEK', thumbs: ['living-scandi.jpg', 'kitchen-marble.webp', 'lounge-oak.webp'] },
      'A-102': { status: 'available', type: 'Apartment', rooms: '2 rooms', area: '74 m²', floor: 'Ground', price: '6 200 000 SEK', thumbs: ['interior-palm-living.jpg', 'kitchen-marble.webp', 'living-scandi.jpg'] },
      'A-201': { status: 'available', type: 'Penthouse', rooms: '4 rooms', area: '128 m²', floor: '2 of 2', price: '11 900 000 SEK', thumbs: ['living-arches.webp', 'kitchen-marble.webp', 'lounge-gallery.webp'] },
      'A-202': { status: 'reserved', type: 'Penthouse', rooms: '5 rooms', area: '164 m²', floor: '2 of 2', price: '14 750 000 SEK', thumbs: ['atrium-stair.webp', 'lounge-oak.webp', 'living-arches.webp'] }
    };
    const statusText = { available: 'Available', reserved: 'Reserved', sold: 'Sold' };
    const polys = $$('.unit', dash);
    polys.forEach(p => p.dataset.status = units[p.dataset.unit].status);

    const pickUnit = id => {
      const u = units[id];
      polys.forEach(p => p.classList.toggle('is-sel', p.dataset.unit === id));
      $$('[data-f]', dash).forEach(el => {
        const f = el.dataset.f;
        if (f === 'id') el.textContent = id;
        else if (f === 'status') { el.textContent = statusText[u.status]; el.dataset.s = u.status; }
        else if (f === 'thumbs') el.innerHTML = u.thumbs.map(t => `<img src="assets/img/${t}" alt="" loading="lazy">`).join('');
        else if (u[f]) el.textContent = u[f];
      });
      const sold = u.status === 'sold';
      $$('.units__go, .units__popGo', dash).forEach(b => { b.disabled = sold; });
    };
    polys.forEach(p => {
      p.addEventListener('click', () => pickUnit(p.dataset.unit));
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickUnit(p.dataset.unit); } });
    });
    pickUnit('A-201');

    /* Facade direction toggle is visual only */
    $$('.units__dir button', dash).forEach(b => b.addEventListener('click', () => $$('.units__dir button', dash).forEach(o => o.classList.toggle('is-on', o === b))));

    /* Fit the portrait facade into the landscape stage, centred on the building */
    const stage = $('#unitStage'), pic = $('#unitPic');
    const fitPic = () => {
      /* Scale so the building (roughly 28% to 84% of the image height) fills the stage height,
         never narrower than needed; centre on the facade and let a blurred copy fill the sides. */
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W) return;
      const mob = W < 860, Hv = mob ? H - 200 : H; /* on phones the unit card covers the bottom 200px */
      const h = Math.max(H, Math.min(W * 1200 / 904, Hv / .6)), w = h * 904 / 1200;
      const x = w > W ? Math.min(0, Math.max(W - w, W * .5 - w * .62)) : (W - w) / 2;
      const y = Math.min(0, Math.max(H - h, Hv * .5 - h * .57));
      Object.assign(pic.style, { width: w + 'px', height: h + 'px', transform: `translate(${x}px, ${y}px)` });
    };
    new ResizeObserver(fitPic).observe(stage);

    /* Meeting: rooms, cursor and active speaker */
    const rooms = [
      { img: 'living-arches.webp', name: 'Villa Lindhagen · Living room', at: [34, 52], tag: 'Anna: Limestone fireplace' },
      { img: 'venue-hall.jpg', name: 'Hall Nineteen · Main hall', at: [52, 62], tag: 'Anna: Seats 220 for dinner' },
      { img: 'loft-highrise-day.jpg', name: 'Loft 31 · Lounge', at: [44, 58], tag: 'Anna: Floor-to-ceiling glass' },
      { img: 'kitchen-marble.webp', name: 'Villa Lindhagen · Kitchen', at: [46, 64], tag: 'Anna: Calacatta marble island' },
      { img: 'lounge-gallery.webp', name: 'Villa Lindhagen · Library', at: [52, 46], tag: 'Anna: Original artwork stays' }
    ];
    const roomImg = $('#meetRoom'), roomName = $('#meetName'), roomCount = $('#meetCount'), cursor = $('#meetCursor');
    let ri = 0;
    const setRoom = i => {
      ri = (i + rooms.length) % rooms.length;
      const r = rooms[ri];
      roomImg.classList.add('is-swap');
      setTimeout(() => { roomImg.src = 'assets/img/' + r.img; roomImg.classList.remove('is-swap'); }, 250);
      roomName.textContent = r.name;
      roomCount.textContent = `View 0${ri + 1} · ${ri + 1} of ${rooms.length}`;
      cursor.style.left = r.at[0] + '%'; cursor.style.top = r.at[1] + '%';
      $('span', cursor).textContent = r.tag;
    };
    $$('[data-room-step]', dash).forEach(b => b.addEventListener('click', () => setRoom(ri + +b.dataset.roomStep)));
    const cams = $$('.cam', dash);
    let ci = 0;
    setInterval(() => {
      if (!$('[data-view="meet"]', dash).classList.contains('is-on')) return;
      ci = (ci + 1) % cams.length;
      cams.forEach((c, k) => c.classList.toggle('is-talking', k === ci));
    }, 2600);

    /* View switching from the sidebar and from anything with data-go */
    const go = (name, room) => {
      views.forEach(v => v.classList.toggle('is-on', v.dataset.view === name));
      navBtns.forEach(b => b.classList.toggle('is-on', b.dataset.go === name));
      if (name === 'units') requestAnimationFrame(fitPic);
      if (name === 'meet') setRoom(room != null ? +room : ri);
    };
    $$('[data-go]', dash).forEach(b => b.addEventListener('click', e => {
      if (b.disabled) return;
      e.preventDefault();
      go(b.dataset.go, b.dataset.room);
    }));
  }

  /* Platform statement: glass swarm.
     Cards fly in from far out and assemble around the message as the section scrolls into view (scrubbed),
     drift with the pointer by depth, and open in a glass focus frame on click. Features open a focus view
     with the product layer for that feature. */
  (() => {
    const sec = $('.banner--swarm'); if (!sec) return;
    const cards = $$('.sw', sec);
    const seeds = cards.map((c, i) => {
      const x = parseFloat(c.style.getPropertyValue('--x')), y = parseFloat(c.style.getPropertyValue('--y'));
      const dx = x - 50, dy = y - 46, r = Math.hypot(dx, dy) || 1;
      const rnd = k => (Math.sin((i + 1) * 12.9898 * k) * 43758.5453) % 1;
      return { ux: dx / r, uy: dy / r, far: 60 + Math.abs(rnd(1)) * 50, rot: (rnd(2)) * 30, d: parseFloat(c.style.getPropertyValue('--d')) || .5, lag: i / cards.length };
    });
    let prog = reduce ? 1 : 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    const ease = t => 1 - Math.pow(1 - t, 3);
    const render = () => {
      mx += (tmx - mx) * .08; my += (tmy - my) * .08;
      cards.forEach((c, i) => {
        const s = seeds[i], k = ease(Math.min(1, Math.max(0, (prog - s.lag * .35) / .65))), f = 1 - k;
        const px = s.ux * s.far * f, py = s.uy * s.far * f;
        c.style.transform = `translate(calc(${px.toFixed(2)}vw + ${(mx * s.d * 26).toFixed(1)}px), calc(${py.toFixed(2)}vh + ${(my * s.d * 18).toFixed(1)}px)) rotate(${(s.rot * f).toFixed(1)}deg) scale(${(.55 + .45 * k).toFixed(3)})`;
        c.style.opacity = Math.min(1, k * 1.6).toFixed(3);
      });
    };
    const loop = () => { render(); requestAnimationFrame(loop); };
    if (window.gsap && window.ScrollTrigger && !reduce) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({ trigger: sec, start: 'top 95%', end: 'top 5%', scrub: true, onUpdate: st => { prog = st.progress; } });
    } else prog = 1;
    sec.addEventListener('pointermove', e => { const r = sec.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width - .5; tmy = (e.clientY - r.top) / r.height - .5; });
    sec.addEventListener('pointerleave', () => { tmx = tmy = 0; });
    requestAnimationFrame(loop);

    /* Focus frame */
    const focus = $('.focus', sec), img = $('.focus__img', sec), title = $('.focus__title', sec), meta = $('.focus__meta', sec);
    const scenes = $$('.scene', sec), feats = $$('.feature', sec);
    const FEATURE = [
      { src: 'assets/img/hero-penthouse-dusk.jpg', t: 'Immersive walkthroughs', m: 'Click a marker to move room to room' },
      { src: 'assets/img/coastal-long-room.webp', t: 'Guided tours', m: 'Anna is showing Marc around, live' },
      { src: 'assets/img/lounge-oak.webp', t: 'Engagement analytics', m: 'Every visit scored automatically' },
      { src: 'assets/img/kitchen-marble.webp', t: 'Share anywhere', m: 'One link, any device' },
    ];
    let last = null;
    const open = (src, t, m, scene) => {
      img.src = src; title.textContent = t; meta.textContent = m;
      scenes.forEach((el, k) => el.classList.toggle('is-on', k === scene));
      feats.forEach((el, k) => el.classList.toggle('is-on', k === scene));
      last = document.activeElement;
      focus.classList.add('is-open'); focus.setAttribute('aria-hidden', 'false');
      $('.focus__close', sec).focus({ preventScroll: true });
    };
    const close = () => {
      focus.classList.remove('is-open'); focus.setAttribute('aria-hidden', 'true');
      feats.forEach(el => el.classList.remove('is-on'));
      last && last.focus && last.focus({ preventScroll: true });
    };
    cards.forEach(c => c.addEventListener('click', () => open(c.dataset.src, c.dataset.title, c.dataset.meta, -1)));
    feats.forEach((f, k) => f.addEventListener('click', () => open(FEATURE[k].src, FEATURE[k].t, FEATURE[k].m, k)));
    $('.focus__close', sec).addEventListener('click', close);
    focus.addEventListener('click', e => { if (e.target === focus) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && focus.classList.contains('is-open')) close(); });
    const copy = $('.link__copy', sec);
    copy && copy.addEventListener('click', () => { copy.textContent = 'Copied'; setTimeout(() => copy.textContent = 'Copy link', 1600); });
  })();

  /* Carousel arrows */
  const row = $('#row');
  $$('[data-row]').forEach(b => b.addEventListener('click', () => {
    const card = $('.card', row);
    row.scrollBy({ left: +b.dataset.row * (card.offsetWidth + 16) * 2, behavior: 'smooth' });
  }));

  /* Film modal */
  const film = $('#film');
  $('[data-film]').addEventListener('click', () => { film.hidden = false; window.__lgWatch && window.__lgWatch(); });
  film.addEventListener('click', e => { if (e.target === film || e.target.closest('.film__x')) film.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') film.hidden = true; });

  /* Hero hotspot opens once so the idea is visible without hovering */
  const spot = $('.spot');
  setTimeout(() => spot && spot.classList.add('is-open'), 2200);
  setTimeout(() => spot && spot.classList.remove('is-open'), 6500);


  /* ---------- Doorway ----------
     A keyhole grows to fill the screen while the room behind it settles slightly,
     so it reads as stepping through a door. Then it simply holds. */
  const walk = $('.walk');
  const room = $('.walk__room'), layer = $('.walk__layer'), wTitle = $('.walk__title');
  const wSpans = $$('span', wTitle), rim = $('.walk__rim'), rimG = $('.walk__rimG');
  const clamp = v => Math.min(1, Math.max(0, v));
  const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  /* Keyhole outline in unit space: round head (radius 1, centre 0,0), a soft neck, and a slot that flares
     wider than the head with rounded bottom corners. Drawn as an SVG path, sampled once into points. */
  const KEY_H = 4.9;
  const KEY = (() => {
    const d = 'M .62 .785 A 1 1 0 1 0 -.62 .785 Q -.47 .95 -.48 1.2 L -1.42 4.62 Q -1.5 4.9 -1.22 4.9 L 1.22 4.9 Q 1.5 4.9 1.42 4.62 L .48 1.2 Q .47 .95 .62 .785 Z';
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d);
    const len = path.getTotalLength(), n = 140, pts = [];
    for (let i = 0; i < n; i++) { const q = path.getPointAtLength(len * i / n); pts.push([q.x, q.y]); }
    return pts;
  })();
  const renderWalk = p => {
    const W = innerWidth, H = innerHeight, mob = W < 860;
    const R = mob ? Math.min(W * .12, H * .062) : Math.min(W * .055, H * .085, 92);
    /* Headline and keyhole are centred together as one group in the screen */
    const tH = wTitle.offsetHeight, gap = mob ? 40 : 56, groupH = tH + gap + R * (1 + KEY_H);
    const top0 = Math.max(80, (H - groupH) / 2 + (mob ? 10 : 20));
    wTitle.style.top = top0 + 'px';
    const cx = W / 2, cy = top0 + tH + gap + R;
    const o = inOut(clamp(p / .8));
    const sEnd = Math.hypot(W / 2, Math.max(cy, H - cy)) / R * 1.04;
    const sc = Math.pow(sEnd, o);
    room.style.clipPath = o >= 1 ? 'none'
      : 'polygon(' + KEY.map(([x, y]) => `${(cx + x * R * sc).toFixed(1)}px ${(cy + y * R * sc).toFixed(1)}px`).join(',') + ')';
    if (rimG) { rimG.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(R * sc).toFixed(3)})`); rim.style.opacity = clamp(1 - o * 2.2); }
    layer.style.setProperty('--s', (1.08 - .08 * o).toFixed(4));
    layer.style.transformOrigin = `50% ${(cy / H * 100).toFixed(1)}%`;
    wTitle.style.opacity = clamp(1 - o * 1.8);
    wTitle.style.transform = `translateY(${-50 * o}px)`;
    if (wSpans[0]) { wSpans[0].style.transform = `translateX(${-14 * o}vw)`; wSpans[1].style.transform = `translateX(${14 * o}vw)`; }
  };
  renderWalk(0);
  addEventListener('resize', () => renderWalk(walk._p || 0));

  const counters = $$('[data-count]');
  if (!window.gsap || !window.ScrollTrigger || reduce) {
    counters.forEach(c => { c.textContent = c.dataset.count + c.dataset.suffix; });
    $('.dash')?.classList.add('is-in');
    walk.style.height = 'auto'; $('.walk__pin').style.position = 'relative'; renderWalk(1);
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ({ scroll }) => { ScrollTrigger.update(); onScroll(scroll); });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = $(a.getAttribute('href'));
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80, duration: 1.4 }); }
    }));
  } else {
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  }

  /* Hero entrance */
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.hero__media img', { scale: 1.15, duration: 2.6, ease: 'power3.out' })
    .from('.hero__title .w > span', { yPercent: 110, duration: 1.4, stagger: 0.06 }, 0.3)
    .from('.hero__lede, .hero__ctas', { y: 20, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.8)
    .from('.nav__bar > *', { y: -12, opacity: 0, duration: 1, stagger: 0.06 }, 0.5);
  gsap.to('.hero__media img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Parallax */
  $$('[data-inner]').forEach(img => gsap.fromTo(img, { yPercent: -6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('[data-parallax]').forEach(img => gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* Gentle rise for content blocks */
  $$('.intro > *, .cat, .collage__head > *, .cl, .card, .studio__copy > *, .platform__head > *, .foot__intro > *').forEach(el => {
    gsap.from(el, { y: 36, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.from('.banner__copy > *', { y: 40, opacity: 0, stagger: .12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.banner', start: 'top 55%' } });
  gsap.from('.close__copy > *', { y: 40, opacity: 0, stagger: .12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.close', start: 'top 55%' } });

  /* Walk-in scrub */
  ScrollTrigger.create({ trigger: walk, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: st => { walk._p = st.progress; renderWalk(st.progress); } });

  /* Count up */
  counters.forEach(c => {
    const o = { v: 0 };
    gsap.to(o, { v: +c.dataset.count, duration: 2, ease: 'power3.out', onUpdate: () => { c.textContent = Math.round(o.v) + c.dataset.suffix; }, scrollTrigger: { trigger: c, start: 'top 88%', once: true } });
  });

  /* Studio compare sweeps once */
  const cmp = $('[data-compare]'), o = { p: 18 };
  gsap.to(o, { p: 52, duration: 2.2, ease: 'power3.inOut', onUpdate: () => { cmp.style.setProperty('--pos', o.p + '%'); $('input', cmp).value = o.p; }, scrollTrigger: { trigger: cmp, start: 'top 70%', once: true } });

  /* Dashboard */
  ScrollTrigger.create({ trigger: '.dash', start: 'top 75%', once: true, onEnter: () => $('.dash').classList.add('is-in') });
  gsap.from('.dash', { y: 80, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.platform__stage', start: 'top 75%' } });
  gsap.fromTo('.platform__bg', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.platform__stage', start: 'top bottom', end: 'bottom top', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
