// Home page motion. Original code for santoshv.cogniwire.tech.
// Order of the page: intro → hero (portal) → brain reveal → about → projects → orbit gallery
// → skills → awards → contact → footer. Needs gsap, ScrollTrigger and Lenis (loaded before this file).
(function () {
  'use strict';

  const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  // ---------- environment ----------
  const returning = !!sessionStorage.getItem('index-return-fade');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skipIntro = returning || reduce;
  const touch = navigator.maxTouchPoints > 1;
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const narrow = () => (document.documentElement.clientWidth || innerWidth) <= 768;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  if (history.scrollRestoration) history.scrollRestoration = skipIntro ? 'auto' : 'manual';

  // ---------- small DOM helpers ----------
  // Split an element's text into masked characters: <span class="mask"><span class="c">x</span></span>
  function splitChars(el, cls) {
    const text = el.textContent;
    el.textContent = '';
    return Array.from(text).map((ch) => {
      const mask = document.createElement('span');
      mask.className = 'mask';
      const c = document.createElement('span');
      c.className = cls || 'c';
      c.textContent = ch === ' ' ? ' ' : ch;
      mask.appendChild(c);
      el.appendChild(mask);
      return c;
    });
  }

  // Wrap every word of every text node in <span class="w">, leaving inline markup (links, accents) intact.
  function splitWords(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const words = [];
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const w = document.createElement('span');
        w.className = 'w';
        w.textContent = part;
        frag.appendChild(w);
        words.push(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return words;
  }

  // Glyphs that fonts render inconsistently are drawn as inline SVG instead.
  const svg = (d, rot) => '<svg class="roll-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"' +
    (rot ? ' style="transform:rotate(' + rot + 'deg)"' : '') + '><path d="' + d + '"/></svg>';
  const ARROW = 'M4 12h15M13 6l6 6-6 6';
  const ICONS = { '🡲': svg(ARROW), '🡺': svg(ARROW), '🡼': svg(ARROW, -135), '🞣': svg('M12 3v18M3 12h18') };

  // Rolling-letter links: each character gets a top copy and a bottom copy that swap on hover (CSS does the roll).
  function buildRoll(el, text) {
    const html = (ch) => ICONS[ch] || ch;
    Array.from(text).forEach((ch, i) => {
      if (ch === ' ') { el.insertAdjacentHTML('beforeend', '<span class="roll-gap">&nbsp;</span>'); return; }
      const wrap = document.createElement('span');
      wrap.className = 'ch-wrap';
      wrap.style.setProperty('--i', i);
      wrap.innerHTML = '<span class="ch-top">' + html(ch) + '</span><span class="ch-bot">' + html(ch) + '</span>';
      el.appendChild(wrap);
    });
  }
  $$('[data-chr]').forEach((el) => buildRoll(el, el.dataset.chr));
  $$('[data-chr-contact]').forEach((el) => { buildRoll(el, el.dataset.chrContact); el.removeAttribute('data-chr-contact'); });
  $$('[data-chr-footer]').forEach((el) => { buildRoll(el, el.dataset.chrFooter); el.removeAttribute('data-chr-footer'); });

  // ---------- smooth scroll ----------
  const lenis = new window.Lenis({ lerp: 0.07 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // ---------- scroll lock while the intro plays ----------
  const toTop = () => { if (scrollY) scrollTo(0, 0); };
  const block = (e) => e.preventDefault();
  function lockScroll() {
    lenis.stop();
    scrollTo(0, 0);
    addEventListener('scroll', toTop);
    if (touch) document.addEventListener('touchmove', block, { passive: false });
    else document.documentElement.style.overflow = 'hidden';
  }
  function unlockScroll() {
    removeEventListener('scroll', toTop);
    document.removeEventListener('touchmove', block);
    document.documentElement.style.overflow = '';
    lenis.start();
    lenis.scrollTo(0, { immediate: true });
  }

  // =====================================================================
  // 1. INTRO: name rises, a thin red line fills as the page loads, then the dark curtain lifts to the hero
  // =====================================================================
  const introBg = $('intro-bg');
  const nameLayer = $('name-layer');
  const preloader = $('preloader-content');
  const hero = $('hero');

  const nameChars = [];
  ['preloader-logo', 'preloader-first', 'preloader-last', 'preloader-dot'].forEach((id) => {
    const el = $(id);
    if (el) nameChars.push(...splitChars(el, 'c'));
  });
  const loadLine = document.createElement('span');
  loadLine.className = 'intro-line';
  preloader.appendChild(loadLine);

  // resolves when the page has loaded (fonts + hero art), but never makes anyone wait more than 2.4s
  const pageReady = new Promise((res) => {
    if (document.readyState === 'complete') res();
    else addEventListener('load', res, { once: true });
    setTimeout(res, 2400);
  });

  // the hero UI the intro reveals at the end
  const heroChrome = gsap.timeline({ paused: true })
    .to('#hero-tagline', { opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.inOut' }, 0)
    .to('#hero-bar', { opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.inOut' }, 0.3)
    .fromTo('#hero-line', { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power3.inOut' }, 0.3)
    .fromTo('#hero-bar .ch-top', { clipPath: 'inset(100% 0 0 0)' },
      { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: 'power3.out', stagger: 0.03 }, 0.5);

  function finishIntro() {
    if (introBg) introBg.remove();
    nameLayer.style.display = 'none';
    unlockScroll();
    setupPage();
  }

  if (skipIntro) {
    gsap.set(hero, { opacity: 1 });
    heroChrome.progress(1);
    Promise.resolve().then(finishIntro); // after this whole file has run, so everything below exists
  } else {
    lockScroll();
    gsap.set(preloader, { opacity: 1 });
    gsap.set(nameChars, { yPercent: 115 });
    gsap.set(loadLine, { scaleX: 0 });

    const intro = gsap.timeline({ delay: 0.15 });
    intro
      .to(nameChars, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.035 })
      .to(loadLine, { scaleX: 0.6, duration: 0.9, ease: 'power2.inOut' }, 0.2)
      .add(() => {
        intro.pause();
        pageReady.then(() => intro.resume());
      })
      .to(loadLine, { scaleX: 1, duration: 0.45, ease: 'power2.out' })
      .to(nameChars, { yPercent: -115, duration: 0.6, ease: 'expo.in', stagger: 0.02 }, '+=0.05')
      .to(loadLine, { scaleX: 0, transformOrigin: 'right center', duration: 0.5, ease: 'power3.in' }, '<')
      // one calm curtain: the dark intro lifts away while the hero settles in from a slight zoom
      .set(hero, { opacity: 1, scale: 1.06, transformOrigin: '50% 40%' })
      .to(introBg, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.1')
      .to(hero, { scale: 1, duration: 1.6, ease: 'expo.out', clearProps: 'transform' }, '<0.25')
      .add(() => heroChrome.play(), '-=1.1')
      .add(finishIntro);

    // a tab opened in the background shouldn't sit on the intro when it's finally viewed
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && intro.progress() < 1) intro.progress(1);
    });
  }

  // =====================================================================
  // Everything below needs the page unlocked
  // =====================================================================
  let pageSet = false;
  function setupPage() {
    if (pageSet) return;
    pageSet = true;
    // one broken section must not take the rest of the page down with it
    const run = (name, fn, arg) => { try { return fn(arg); } catch (err) { console.error('[home] ' + name + ' failed:', err); } };
    run('reveal', setupReveal);
    run('about', setupAbout);
    const projects = run('projects', setupProjects);
    run('orbit', setupOrbit);
    run('timeline', setupTimeline);
    run('skills', setupSkills);
    run('awards', setupAwards);
    run('contact', setupContact);
    run('footer', setupFooter);
    if (projects) run('detail', setupDetail, projects);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  // =====================================================================
  // 2. BRAIN REVEAL: the fracture canvas grows out of the portal; src/brainFracture.ts draws it
  // =====================================================================
  function setupReveal() {
    const wrap = $('reveal-image-wrap');
    const phrase = $('reveal-phrase');
    const phraseChars = Array.from(phrase.textContent).map((ch) => {
      const s = document.createElement('span');
      s.className = 'rp-char';
      s.textContent = ch === ' ' ? ' ' : ch;
      return s;
    });
    phrase.textContent = '';
    phraseChars.forEach((s) => phrase.appendChild(s));
    gsap.set(phraseChars, touch ? { opacity: 0 } : { opacity: 0, filter: 'blur(10px)' });

    // brain progress: 0 until the canvas starts growing, 0→0.82 while it grows, 0.82→1 as the page moves on
    const GROW_AT = 0.3, GROW_LEN = 0.7, HANDOFF = 0.82;
    const brain = (p) => {
      p = clamp01(p);
      window.__brainP = p;
      if (window.brainFracture) window.brainFracture(p);
    };

    const tl = gsap.timeline({ paused: true })
      .fromTo('#hero-tagline', { opacity: 1 }, { opacity: 0, duration: 0.15, ease: 'none' }, 0)
      .fromTo('#hero-line', { opacity: 1 }, { opacity: 0, duration: 0.15, ease: 'none' }, 0)
      .fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: 0.01 }, GROW_AT)
      .fromTo('.reveal-seq', { scale: 0 }, { scale: 1, duration: GROW_LEN, ease: 'none' }, GROW_AT)
      .to(phraseChars, {
        opacity: 1, ...(touch ? {} : { filter: 'blur(0px)' }),
        duration: 0.06, ease: 'none', stagger: 0.007,
      }, 0.62);

    ScrollTrigger.create({
      trigger: '#scroll-wrap', start: 'top top', end: 'bottom bottom', scrub: 0.5, animation: tl,
      onUpdate: (self) => brain(self.progress < GROW_AT ? 0 : ((self.progress - GROW_AT) / GROW_LEN) * HANDOFF),
    });

    // the about section slides up over the brain: it drifts away, dims, and the phrase letters leave
    const exit = gsap.timeline({ paused: true })
      .to(wrap, { y: '-50vh', ease: 'none', duration: 1 }, 0)
      .to('#reveal-overlay', { opacity: 0.7, ease: 'none', duration: 0.66 }, 0)
      .to(phraseChars, { opacity: 0, duration: 0.2, ease: 'none', immediateRender: false, stagger: { each: 0.01, from: 'end' } }, 0);
    ScrollTrigger.create({
      trigger: '#section-after', start: 'top bottom', end: 'top top', scrub: true, animation: exit,
      onUpdate: (self) => brain(HANDOFF + self.progress * (1 - HANDOFF)),
      onLeave: () => brain(1),
      onLeaveBack: () => brain(HANDOFF),
    });
  }

  // =====================================================================
  // 3. ABOUT: photo un-masks, headline words rise, body and meta settle in
  // =====================================================================
  function setupAbout() {
    const head = document.querySelector('.about-headline');
    if (!head) return;
    const words = splitWords(head);
    words.forEach((w) => { const m = document.createElement('span'); m.className = 'w-mask'; w.parentNode.insertBefore(m, w); m.appendChild(w); });
    const photo = document.querySelector('.about-image-inner');
    const img = document.querySelector('.about-photo-img');
    const rest = $$('.about-label, .about-body, .about-info-btn, .about-meta-row');

    if (reduce) return;
    gsap.set(words, { yPercent: 110 });
    gsap.set(rest, { opacity: 0, y: 24 });
    gsap.set(photo, { clipPath: 'inset(100% 0 0 0)' });
    gsap.set(img, { scale: 1.25 });

    ScrollTrigger.create({
      trigger: '#about', start: 'top 70%', once: true,
      onEnter: () => {
        gsap.to(photo, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut' });
        gsap.to(img, { scale: 1, duration: 1.8, ease: 'expo.out', delay: 0.2 });
        gsap.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.03, delay: 0.25 });
        gsap.to(rest, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.55 });
      },
    });
    // gentle drift of the portrait while the section passes
    gsap.fromTo(img, { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }

  // =====================================================================
  // 4. PROJECTS: the list item nearest the middle of the screen lights up and drives the preview card
  // =====================================================================
  function setupProjects() {
    const items = $$('.proj-item');
    const card = $('proj-card');
    const cover = $('proj-cover');
    const date = $('proj-date');
    const preview = $('proj-preview');
    const cursor = $('proj-cursor');
    let current = -1, inView = false;

    items.forEach((it, i) => { it.dataset.n = String(i + 1).padStart(2, '0'); });
    items.forEach((it) => { const im = new Image(); im.src = it.dataset.img; });
    gsap.set(card, { opacity: 0 });

    ScrollTrigger.create({
      trigger: '#projects', start: 'top 80%', end: 'bottom 20%',
      onToggle: (self) => { inView = self.isActive; preview.classList.toggle('visible', inView); if (!inView) clear(); },
    });

    function swap(i) {
      cover.src = items[i].dataset.img;
      date.textContent = items[i].dataset.date;
    }
    function activate(i) {
      if (i === current) return;
      if (current >= 0) items[current].classList.remove('active');
      items[i].classList.add('active');
      if (current < 0) { swap(i); gsap.to(card, { opacity: 1, duration: 0.4, ease: 'power2.out' }); }
      else gsap.to(card, { opacity: 0, duration: 0.16, ease: 'power2.in', onComplete: () => { swap(i); gsap.to(card, { opacity: 1, duration: 0.3, ease: 'power2.out' }); } });
      current = i;
    }
    function clear() {
      if (current >= 0) items[current].classList.remove('active');
      current = -1;
      gsap.to(card, { opacity: 0, duration: 0.25 });
    }

    // items further from the centre slide right a little, like a dial
    const slide = items.map((it) => gsap.quickTo(it, 'x', { duration: 0.6, ease: 'power2.out' }));
    function track() {
      if (!inView) return;
      const mid = innerHeight / 2;
      let best = -1, bestD = Infinity;
      items.forEach((it, i) => {
        const r = it.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (!narrow()) slide[i](Math.min(d / mid, 1) * 80);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best >= 0 && bestD < innerHeight * 0.45) activate(best); else clear();
    }
    lenis.on('scroll', track);

    // click an item: first click focuses it, second opens its detail view
    let openDetail = () => {};
    items.forEach((it, i) => it.addEventListener('click', () => {
      if (it.classList.contains('active')) { openDetail(it.dataset.id, it); return; }
      activate(i);
      const top = it.getBoundingClientRect().top + scrollY;
      lenis.scrollTo(top - innerHeight / 2 + it.offsetHeight / 2, { duration: 1.2 });
    }));
    cover.addEventListener('click', () => { if (current >= 0) openDetail(items[current].dataset.id, items[current]); });

    // the card tilts toward the pointer; a "See project" pill follows it over the image
    const cx = gsap.quickTo(cursor, 'left', { duration: 0.35, ease: 'power3.out' });
    const cy = gsap.quickTo(cursor, 'top', { duration: 0.35, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    cover.addEventListener('mouseenter', () => cursor.classList.add('active'));
    cover.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    addEventListener('mousemove', (e) => {
      if (!inView) return;
      cx(e.clientX); cy(e.clientY);
      const r = card.getBoundingClientRect();
      ry(Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2))) * 6);
      rx(-Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2))) * 5);
    }, { passive: true });

    // the hand-drawn line behind the list draws itself as you scroll
    const line = $('fluid-line');
    if (line) {
      const len = line.getTotalLength();
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(line, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '#projects', start: 'top 70%', end: 'bottom 20%', scrub: 1 } });
    }

    return { items, onOpen: (fn) => { openDetail = fn; } };
  }

  // =====================================================================
  // 5. ORBIT GALLERY: covers fly in from the left, circle the phrase on a tilted ellipse, and leave right
  // =====================================================================
  function setupOrbit() {
    if (narrow()) return;
    const W = innerWidth;
    const size = Math.min(Math.max(120, W * 0.14), 210);
    const RX = W * 0.34, RZ = 500, TILT = 180, OFF = W * 0.85;
    const SLICES = 10;

    // each cover becomes 10 vertical strips bent around a cylinder, so it curves with the orbit
    const radius = (RX + RZ) / 2;
    const bend = (size / radius) * (180 / Math.PI);
    const cards = $$('.cg-img').map((img) => {
      const src = img.getAttribute('src');
      const el = document.createElement('div');
      el.className = 'cg-img';
      for (let s = 0; s < SLICES; s++) {
        const strip = document.createElement('div');
        const w = size / SLICES + 1.5; // overlap hides seams
        strip.className = 'cg-slice';
        strip.style.cssText =
          'width:' + w.toFixed(1) + 'px;left:50%;margin-left:' + (-w / 2).toFixed(1) + 'px;' +
          'background-image:url(' + src + ');background-size:' + size + 'px ' + size + 'px;' +
          'background-position:' + (-s * size / SLICES).toFixed(1) + 'px 0;' +
          'transform-origin:50% 50% ' + (-radius).toFixed(1) + 'px;' +
          'transform:rotateY(' + ((s - (SLICES - 1) / 2) * (bend / SLICES)).toFixed(2) + 'deg)';
        el.appendChild(strip);
      }
      img.replaceWith(el);
      el.style.opacity = '0';
      return el;
    });

    // position along the path for t in 0..1: fly in (12%), one full lap (76%), fly out (12%)
    function at(t) {
      if (t <= 0.12) { const p = t / 0.12; return { x: -OFF * (1 - p), y: TILT, z: RZ * p, r: 0 }; }
      if (t <= 0.88) {
        const p = (t - 0.12) / 0.76, a = Math.PI / 2 - p * Math.PI * 2;
        const z = Math.sin(a) * RZ;
        return { x: Math.cos(a) * RX, y: (z / RZ) * TILT, z, r: p * 360 };
      }
      const p = (t - 0.88) / 0.12;
      return { x: OFF * p, y: TILT, z: RZ * (1 - p), r: 360 };
    }

    const phrase = $('cg-phrase');
    const words = splitWords(phrase);
    const GAP = 0.09, SPAN = 1 + GAP * (cards.length - 1);

    ScrollTrigger.create({
      trigger: '#circle-gallery', start: 'top top', end: 'bottom bottom', pin: '#circle-gallery-pin',
      onUpdate: ({ progress }) => {
        cards.forEach((el, i) => {
          const t = progress * SPAN - i * GAP;
          if (t <= 0 || t >= 1) { el.style.opacity = '0'; return; }
          const p = at(t);
          el.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,' + p.z.toFixed(1) + 'px) rotateY(' + p.r.toFixed(1) + 'deg)';
          el.style.opacity = String(t < 0.06 ? t / 0.06 : t > 0.94 ? (1 - t) / 0.06 : 1);
          el.style.zIndex = String(Math.round(p.z + 600));
        });

        // the phrase floats up through the middle of the orbit, words un-blurring one after another
        const g = (progress - 0.25) / 0.5;
        if (g < 0 || g > 1) { phrase.style.opacity = '0'; return; }
        phrase.style.transform = 'translateY(' + (200 * (0.5 - g)).toFixed(1) + 'px)';
        phrase.style.opacity = String(g < 0.1 ? g / 0.1 : g > 0.75 ? (1 - g) / 0.25 : 1);
        words.forEach((w, i) => {
          const k = g >= 0.4 ? 1 : clamp01(((g / 0.4) * (words.length + 4) - i) / 3);
          w.style.opacity = String(k);
          w.style.filter = 'blur(' + (8 * (1 - k)).toFixed(1) + 'px)';
        });
      },
    });
  }

  // =====================================================================
  // 6. SIDE TIMELINE: one segment per section, filled as you read; click to jump
  // =====================================================================
  function setupTimeline() {
    const box = $('scroll-timeline'), bar = $('st-bar'), label = $('st-label'), pct = $('scroll-pct');
    const sections = [['about', 'About'], ['projects', 'Projects'], ['circle-gallery', 'Gallery'], ['skills', 'Skills'], ['contact', 'Contact']]
      .filter(([id]) => !(id === 'circle-gallery' && narrow()))
      .map(([id, name]) => ({ id, name, el: $(id) }));
    const first = sections[0].el, last = sections[sections.length - 1].el;
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    const total = top(last) + last.offsetHeight - top(first) || 1;

    sections.forEach((s) => {
      s.ratio = s.el.offsetHeight / total;
      const seg = document.createElement('div');
      seg.className = 'st-seg';
      seg.style.flex = s.ratio.toFixed(4);
      seg.title = s.name;
      s.fill = document.createElement('div');
      s.fill.className = 'st-seg-fill';
      seg.appendChild(s.fill);
      seg.addEventListener('click', () => lenis.scrollTo(s.el, { duration: 1.2 }));
      bar.appendChild(seg);
    });

    ScrollTrigger.create({
      trigger: first, start: 'top bottom', endTrigger: last, end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        const max = document.documentElement.scrollHeight - innerHeight;
        pct.textContent = '(' + (max > 0 ? Math.round((scrollY / max) * 100) : 0) + ')';
        const show = progress > 0 && progress < 0.9;
        box.classList.toggle('visible', show);
        pct.classList.toggle('visible', show);
        if (!show) return;
        let acc = 0, active = 0;
        sections.forEach((s, i) => {
          const local = clamp01((progress - acc) / s.ratio);
          s.fill.style.height = (local * 100).toFixed(1) + '%';
          if (progress >= acc) active = i;
          acc += s.ratio;
        });
        label.textContent = sections[active].name;
        label.style.top = (progress * 100).toFixed(1) + '%';
      },
    });
  }

  // =====================================================================
  // 7. SKILLS: accordion (one group open at a time) and a red arrow that travels as you read
  // =====================================================================
  function setupSkills() {
    const groups = $$('.skill-group');
    const body = (g) => g.querySelector('.skill-body');
    groups.forEach((g) => { if (g.classList.contains('open')) body(g).style.height = body(g).scrollHeight + 'px'; });
    groups.forEach((g) => g.querySelector('.skill-header').addEventListener('click', () => {
      if (g.classList.contains('open')) return;
      groups.forEach((o) => { if (o.classList.contains('open')) { o.classList.remove('open'); gsap.to(body(o), { height: 0, duration: 0.45, ease: 'power3.inOut' }); } });
      g.classList.add('open');
      gsap.to(body(g), { height: body(g).scrollHeight, duration: 0.45, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() });
    }));

    const arrow = $('skills-arrow');
    if (arrow) {
      gsap.fromTo(arrow, { x: 0 }, {
        x: () => {
          const col = arrow.parentElement, cs = getComputedStyle(col);
          return col.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - arrow.offsetWidth;
        },
        ease: 'none',
        scrollTrigger: { trigger: '#skills', start: 'top top', endTrigger: '#contact', end: 'top center', scrub: 0.5, invalidateOnRefresh: true },
      });
    }
  }

  // =====================================================================
  // 8. AWARDS: rows near the middle of the screen fill white
  // =====================================================================
  function setupAwards() {
    $$('.award-item').forEach((row) => ScrollTrigger.create({
      trigger: row, start: 'top 65%', end: 'bottom 35%', toggleClass: { targets: row, className: 'active-award' },
    }));
  }

  // =====================================================================
  // 9. CONTACT: a white circle swells up from the bottom; title slides in; text and art drift past
  // =====================================================================
  function setupContact() {
    const blobWrap = $('contact-blob-wrap'), blob = $('contact-blob'), bg = $('contact-bg');
    const title = $('contact-title');
    const socials = $('contact-socials'), mail = $('contact-mail');
    if (!blob) return;
    const show = (on) => { blobWrap.style.visibility = on ? 'visible' : 'hidden'; bg.style.display = on ? 'block' : 'none'; };
    show(false);
    ScrollTrigger.create({ trigger: '#contact', start: 'top bottom', endTrigger: '#footer-transition', end: 'bottom bottom', onToggle: (s) => show(s.isActive) });

    const vhPx = (k) => () => innerHeight * k;
    gsap.set(title, { x: () => innerWidth * 1.1 });
    ['contact-frame', 'contact-frame-2', 'contact-dispo', 'contact-dispo-2'].forEach((id, i) => gsap.set($(id), { yPercent: -50, y: vhPx(id === 'contact-frame-2' ? 1.3 : 1.1) }));
    gsap.set(['#contact-frame-img', '#contact-frame-img-2'], { yPercent: -30 });

    const tl = gsap.timeline({ scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
    tl.fromTo(blob, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'none' }, 0)
      .to(['#scroll-timeline', '#scroll-pct'], { opacity: 0, duration: 0.08 }, 0.1)
      .to(title, { x: 0, duration: 0.3, ease: 'power3.out' }, 0.18)
      .fromTo(socials, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.2, ease: 'none' }, 0.28)
      .fromTo(mail, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.2, ease: 'none' }, 0.36);

    const START = 0.22, LEN = 0.65, up = vhPx(-1.4);
    tl.to('#contact-frame', { y: up, duration: LEN, ease: 'none' }, START)
      .to('#contact-frame-img', { yPercent: 30, duration: LEN, ease: 'none' }, START)
      .to('#contact-frame-2', { y: up, duration: LEN, ease: 'none' }, START + 0.07)
      .to('#contact-frame-img-2', { yPercent: 30, duration: LEN, ease: 'none' }, START + 0.07)
      .to('#contact-dispo', { y: vhPx(-1.65), duration: LEN, ease: 'none' }, START)
      .to('#contact-dispo-2', { y: up, duration: LEN, ease: 'none' }, START)
      .to(['#contact-dispo', '#contact-dispo-2'], { opacity: 0, clipPath: 'inset(100% 0 0% 0)', duration: 0.15, ease: 'power2.in' }, START + 0.45);
  }

  // =====================================================================
  // 10. FOOTER: the white contact sheet lifts away to reveal it; ASCII art you can scratch with the cursor
  // =====================================================================
  function setupFooter() {
    const footer = $('footer');
    let visible = false;

    // --- image → characters. Brighter pixels get denser glyph sets.
    const SETS = [' ', '·.,', ':;`-~^', '=+<>?!:;', '|/\\()[]{}«»', '÷×±≈≠≤≥∞∑∏√∫', '¤†‡§¶©®™°¬', '%&#$@¥€£¢'];
    const escHTML = (ch) => (ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch);
    function toAscii(img, cols) {
      let seed = 42;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const rows = Math.round(cols * (img.height / img.width));
      const c = document.createElement('canvas');
      c.width = cols; c.height = rows;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, cols, rows);
      const px = ctx.getImageData(0, 0, cols, rows).data;
      const lines = [], level = [];
      for (let y = 0; y < rows; y++) {
        let line = ''; const lv = [];
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4, a = px[i + 3];
          if (a < 15) { line += ' '; lv.push(-1); continue; }
          const lum = ((0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255) * (a / 255);
          const k = Math.min(SETS.length - 1, Math.floor(lum * (SETS.length - 1) * 0.8));
          const set = SETS[k];
          line += set[Math.floor(rnd() * set.length)];
          lv.push(k);
        }
        lines.push(line); level.push(lv);
      }
      return { text: lines.join('\n'), level };
    }

    // --- cursor "scratch": cells under the pointer flash red with inverted glyphs for a moment
    function scratch(pre, level) {
      const rows = level.length, cols = level[0] ? level[0].length : 1;
      const base = pre.textContent.split('\n').map((l) => Array.from(l));
      const hit = level.map((r) => r.map(() => 0));
      const life = level.map((r, y) => r.map((_, x) => (((Math.sin(x * 12.99 + y * 78.23) * 43758.55) % 1 + 1) % 1 > 0.5 ? 200 : 100)));
      const wobble = level.map((r, y) => r.map((_, x) => ((((Math.sin(x * 12.99 + y * 78.23) * 43758.55) % 1 + 1) % 1) * 5 - 2.5)));
      let running = false;
      pre.addEventListener('mousemove', (e) => {
        const r = pre.getBoundingClientRect();
        const mx = (e.clientX - r.left) / (r.width / cols), my = (e.clientY - r.top) / (r.height / rows);
        const now = performance.now(), R = 2.5;
        for (let y = Math.max(0, Math.floor(my - R - 3)); y <= Math.min(rows - 1, Math.ceil(my + R + 3)); y++) {
          for (let x = Math.max(0, Math.floor(mx - R - 3)); x <= Math.min(cols - 1, Math.ceil(mx + R + 3)); x++) {
            const rr = R + wobble[y][x];
            if ((x - mx) ** 2 + (y - my) ** 2 < rr * rr) hit[y][x] = now;
          }
        }
        if (!running) { running = true; requestAnimationFrame(draw); }
      });
      function draw() {
        const now = performance.now();
        let live = false, out = '';
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const k = level[y][x];
            if (k <= 0) { out += ' '; continue; }
            if (hit[y][x] && now - hit[y][x] < life[y][x]) {
              live = true;
              const set = SETS[SETS.length - 1 - k];
              out += '<span class="ascii-hot">' + escHTML(set[Math.floor(Math.random() * set.length)]) + '</span>';
            } else out += escHTML(base[y][x]);
          }
          out += '\n';
        }
        pre.innerHTML = out;
        if (live) requestAnimationFrame(draw);
        else { running = false; pre.textContent = base.map((l) => l.join('')).join('\n'); }
      }
    }

    [['assets/images/footer/left.png', 'ascii-left'], ['assets/images/footer/right.png', 'ascii-right']].forEach(([src, id]) => {
      const img = new Image();
      img.onload = () => { const pre = $(id); if (!pre) return; const a = toAscii(img, 80); pre.textContent = a.text; scratch(pre, a.level); };
      img.src = src;
    });

    // --- ASCII halves slide in from the edges, then follow the mouse a touch
    const reveal = { trigger: '#footer-transition', start: 'top bottom+=500', end: 'bottom bottom', scrub: true };
    gsap.fromTo('.footer-ascii.left', { xPercent: -100 }, { xPercent: 0, ease: 'none', scrollTrigger: reveal });
    gsap.fromTo('.footer-ascii.right', { xPercent: 100 }, { xPercent: 0, ease: 'none', scrollTrigger: reveal });
    const L = $('ascii-left'), Rr = $('ascii-right');
    let mx = 0, my = 0, sx = 0, sy = 0;
    addEventListener('mousemove', (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
    function drift() {
      if (!visible) return;
      sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05;
      if (L) L.style.transform = 'translate(' + Math.min(0, sx * -15 - 15) + 'px,' + sy * -10 + 'px)';
      if (Rr) Rr.style.transform = 'translate(' + Math.max(0, sx * 15 + 15) + 'px,' + sy * -10 + 'px)';
      requestAnimationFrame(drift);
    }

    // --- top links roll in, then the big words rise letter by letter from the middle outwards
    const topChars = $$('#footer .footer-top .ch-top');
    gsap.fromTo(topChars, { clipPath: 'inset(100% 0 0 0)' }, {
      clipPath: 'inset(0% 0 0 0)', ease: 'power3.out', stagger: 0.015,
      scrollTrigger: { trigger: '#footer-transition', start: 'center bottom+=500', end: 'bottom bottom', scrub: true },
    });
    const left = document.querySelector('.footer-name-first'), right = document.querySelector('.footer-name-last'), dot = document.querySelector('.footer-name-dot');
    if (left && right) {
      const lc = splitChars(left, 'c'), rc = splitChars(right, 'c').concat(dot ? splitChars(dot, 'c') : []);
      left.firstChild && left.firstChild.classList.add('first-letter');
      const order = [];
      for (let i = 0, l = lc.slice().reverse(); i < Math.max(l.length, rc.length); i++) { if (rc[i]) order.push(rc[i]); if (l[i]) order.push(l[i]); }
      gsap.fromTo(order, { yPercent: 110 }, {
        yPercent: 0, ease: 'power3.out', stagger: 0.04,
        scrollTrigger: { trigger: '#footer-transition', start: 'center bottom+=500', end: 'bottom bottom', scrub: true },
      });
    }

    ScrollTrigger.create({
      trigger: '#footer-transition', start: 'top bottom+=500', end: 'bottom bottom',
      onEnter: () => { footer.style.visibility = 'visible'; visible = true; drift(); },
      onEnterBack: () => { visible = true; drift(); },
      onLeaveBack: () => { footer.style.visibility = 'hidden'; visible = false; },
    });

    // --- the white contact sheet rounds its bottom corners and lifts off the screen
    const sheet = $('contact-blob-wrap'), bg = $('contact-bg'), contact = $('contact');
    const lift = gsap.timeline({
      scrollTrigger: {
        trigger: '#footer-transition', start: 'top bottom+=550', end: 'bottom bottom', scrub: true,
        onUpdate: ({ progress }) => { const away = progress > 0.2; bg.style.display = away ? 'none' : 'block'; contact.style.pointerEvents = away ? 'none' : ''; },
      },
    });
    lift.set(sheet, { height: '110vh', overflow: 'hidden' }, 0)
      .fromTo(sheet, { borderRadius: '0 0 0px 0px' }, { borderRadius: '0 0 50px 50px', duration: 0.15, ease: 'power2.out' }, 0)
      .to(sheet, { y: () => -(innerHeight * 1.8 + 400), immediateRender: false, duration: 1, ease: 'none' }, 0)
      .to('#contact-pin', { y: '-40vh', immediateRender: false, duration: 1, ease: 'none' }, 0)
      .fromTo(['#contact-socials', '#contact-mail'], { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: 0.1, ease: 'none', immediateRender: false }, 0)
      .fromTo('#contact-title', { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: 0.25, ease: 'power2.in', immediateRender: false }, 0);
  }

  // =====================================================================
  // 11. PROJECT DETAIL: the clicked title flies to the top-left, the page dims, a gallery opens
  // =====================================================================
  const PROJECTS = {
    cogniwire: {
      desc: "My company. I co-founded Cogniwire LLP to make real-time EEG affordable for psychologists and researchers, and now we're a 12-person team doing all of it: headset hardware, signal processing and the software clinicians actually use. Our prototype has been validated at Spandana Hospital and Bangalore Neural Centre. I designed and built cogniwire.tech myself too, because I couldn't help it.",
      year: '2025', tags: ['Neurotech', 'BCI', 'Founder'], link: 'https://cogniwire.tech',
      images: [1, 2, 3, 4].map((i) => 'assets/images/projects/Cogniwire/h' + i + '.webp'),
    },
    envisys: {
      desc: "Envisys Technologies builds environmental test chambers in Bengaluru for aerospace, automotive and defence. I designed and built their website: the full chamber range, testing services, rentals and after-sales, fast and no fuss.",
      year: '2026', tags: ['Web Design', 'Frontend', 'Product Site'], link: 'https://envisystech.com',
      images: [1, 2, 3, 4].map((i) => 'assets/images/projects/Envisys/h' + i + '.webp'),
    },
    madhwa: {
      desc: "A web platform for a podcast channel with ~15k followers. I wrote custom ASCII-art algorithms for the look and wired up a Google API pipeline, so a new episode is live on the site the moment it's uploaded. Nobody touches it; it just runs.",
      year: '2026', tags: ['API Integration', 'DevOps', 'ASCII Art'], link: 'https://madhwahrudayavasa.co.in',
      images: [1, 2, 3, 4].map((i) => 'assets/images/projects/Madhwa/h' + i + '.webp'),
    },
    rehave: {
      desc: "Cogniwire's flagship, and my favourite thing I've ever built: an EEG headset that measures and trains cognitive load. I designed and 3D-printed the shell, made the custom PCBs that pick up the brain signals, and put the whole thing together. It holds 1 copyright, with a patent on the way.",
      year: '2026', tags: ['PCB Design', 'CAD', 'Hardware'],
      images: [1, 2, 3, 4, 5, 6].map((i) => 'assets/images/projects/Rehave/' + i + '.png'),
    },
    'aura-exe': {
      desc: "Neuro-analysis software I rebuilt three times until it felt right: a Vue web app, then React/Electron, then a fast standalone C++ app. It decodes raw brain signals in real time with DSP and ML and writes analytical PDF reports, with Supabase auth and 3D visualisers.",
      year: '2026', tags: ['C++', 'Electron', 'Machine Learning', 'Supabase'],
      images: [1, 2, 3, 4].map((i) => 'assets/images/projects/AuraExe/' + i + '.png'),
    },
    'matha-app': {
      desc: "The official Android app of Sriman Madhava Teertha Matha, live on Google Play with 100+ downloads. I built the whole React Native frontend: seva bookings with payments and receipts, news, the heritage gallery and a full panchanga calendar.",
      year: '2026', tags: ['React Native', 'Mobile Dev', 'Payments'], link: 'https://play.google.com/store/apps/details?id=com.muttmobile&hl=en',
      images: [1, 2, 3, 4].map((i) => 'assets/images/projects/MathaApp/s' + i + '.webp'),
    },
    kharosthi: {
      desc: "An ancient script, a pile of ML and a lot of curiosity: a framework that reads Kharosthi and translates it into English, built on NLTK and classification models.",
      year: '2024', tags: ['Python', 'NLTK', 'AI/ML'], images: ['assets/images/projects/Kharosthi/1.jpg'],
    },
    'yanam-robo': {
      desc: "A self-driving robot that takes orders in Kannada. It runs SLAM on custom embedded hardware (Raspberry Pi and MCUs) and was trained on a big local Kannada voice dataset, so it finds its own way around and talks back.",
      year: '2025', tags: ['SLAM', 'Embedded Systems', 'Computer Vision'], link: 'https://www.youtube.com/watch?v=HwEFCBI_ZVM',
      images: ['assets/images/projects/YanamRobo/1.jpg'],
    },
  };

  function setupDetail(projects) {
    const panel = $('project-detail'), fly = $('flying-title'), fade = $('page-fade');
    const titleWrap = $('detail-title-wrap'), title = $('detail-title'), year = $('detail-year');
    const desc = $('detail-desc'), tags = $('detail-tags'), visit = $('detail-visit'), back = $('detail-back');
    const thumbsBox = $('detail-thumbs'), thumbs = $('detail-thumbs-inner'), selected = $('detail-selected'), gallery = $('detail-gallery-wrap');
    const parts = [desc, tags, visit, back];
    let open = false, source = null, raf = 0, pics = [], active = -1, shown = null;
    let railY = 0, railMax = 0, railTo = null;
    let tx = 0, ty = 0; // tilt targets for the big image
    window._projectOpen = false;

    const copyType = (from) => {
      const cs = getComputedStyle(from);
      fly.textContent = from.textContent;
      Object.assign(fly.style, { fontSize: cs.fontSize, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom });
    };
    const pick = (i) => {
      if (i === active || !pics[i]) return;
      if (active >= 0 && pics[active]) pics[active].classList.remove('active');
      pics[i].classList.add('active');
      active = i;
      if (shown) shown.src = pics[i].src;
    };

    // the thumbnail nearest the rail's centre grows and becomes the big image
    function railLoop() {
      if (!open) return;
      const box = thumbsBox.getBoundingClientRect(), mid = box.top + box.height / 2;
      let best = 0, bestD = Infinity;
      pics.forEach((im, i) => {
        const r = im.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
        const t = Math.max(0, 1 - d / (box.height * 0.45));
        im.style.width = (100 + t * t * t * 40) + '%';
      });
      pick(best);
      if (shown) shown.style.transform = 'rotateY(' + tx.toFixed(2) + 'deg) rotateX(' + ty.toFixed(2) + 'deg)';
      raf = requestAnimationFrame(railLoop);
    }

    function openProject(id, item) {
      const p = PROJECTS[id];
      if (!p || open) return;
      open = true; window._projectOpen = true; source = item;
      history.pushState({ project: id }, '', '#' + id);
      lenis.stop();
      ['scroll-timeline', 'scroll-pct'].forEach((k) => $(k) && $(k).style.setProperty('display', 'none', 'important'));

      const r = item.getBoundingClientRect();
      copyType(item);
      gsap.set(fly, { left: r.left, top: r.top, opacity: 1, x: 0, y: 0 });
      item.style.visibility = 'hidden';

      title.textContent = item.textContent;
      year.textContent = p.year;
      desc.textContent = p.desc;
      tags.innerHTML = p.tags.map((t) => '<span class="detail-tag">' + t + '</span>').join('');
      if (p.link) { visit.href = p.link; visit.classList.add('has-link'); } else { visit.removeAttribute('href'); visit.classList.remove('has-link'); }

      thumbs.innerHTML = p.images.map((src) => '<img src="' + src + '" alt="" decoding="async">').join('');
      selected.innerHTML = '<img src="' + p.images[0] + '" alt="' + item.textContent + ' screenshot" decoding="async">';
      shown = selected.querySelector('img');
      pics = $$('img', thumbs);
      active = -1; pick(0);
      pics.forEach((im, i) => im.addEventListener('click', () => pick(i)));
      railY = 0; gsap.set(thumbs, { y: 0 });

      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      gsap.timeline()
        .to(fade, { opacity: 1, duration: 0.8, ease: 'power2.inOut' }, 0)
        .to(fly, { top: innerHeight * 0.22, left: rem * 4, fontSize: Math.min(Math.max(innerWidth * 0.05, rem * 3), rem * 5), paddingTop: 0, paddingBottom: 0, duration: 1, ease: 'power3.inOut' }, 0.3)
        .to(panel, { opacity: 1, duration: 0.4, ease: 'power2.out', onStart: () => panel.classList.add('active') }, 1)
        .set(fly, { opacity: 0 }, 1.1)
        .set(titleWrap, { opacity: 1 }, 1.1)
        .to(desc, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.2)
        .to([tags, back], { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.3)
        .to(visit, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.4)
        .fromTo(gallery, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power3.out' }, 1.2)
        .add(() => {
          railMax = Math.max(0, thumbs.scrollHeight - thumbsBox.clientHeight);
          railTo = gsap.quickTo(thumbs, 'y', { duration: 0.8, ease: 'power2.out' });
          raf = requestAnimationFrame(railLoop);
        });
    }

    function closeProject() {
      if (!open) return;
      open = false; window._projectOpen = false;
      cancelAnimationFrame(raf); railTo = null;
      history.pushState(null, '', location.pathname);
      ['scroll-timeline', 'scroll-pct'].forEach((k) => $(k) && $(k).style.removeProperty('display'));

      const r = title.getBoundingClientRect();
      copyType(title);
      Object.assign(fly.style, { paddingTop: '0', paddingBottom: '0' });
      gsap.set(fly, { left: r.left, top: r.top, opacity: 1, x: 0, y: 0 });
      gsap.set(titleWrap, { opacity: 0 });

      const tl = gsap.timeline()
        .to(parts, { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
        .to(gallery, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0)
        .to(panel, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.2)
        .to(fade, { opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.5);
      if (source) {
        const sr = source.getBoundingClientRect(), cs = getComputedStyle(source);
        tl.to(fly, { left: sr.left, top: sr.top, fontSize: parseFloat(cs.fontSize), paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, duration: 0.9, ease: 'power3.inOut' }, 0.3);
      }
      tl.add(() => {
        panel.classList.remove('active');
        gsap.set([titleWrap, gallery].concat(parts), { opacity: 0 });
        gsap.set(fly, { opacity: 0 });
        pics = []; active = -1; shown = null;
        if (source) { source.style.visibility = ''; source = null; }
        lenis.start();
        ScrollTrigger.refresh();
      });
    }

    // scroll / swipe moves the thumbnail rail, not the page
    const moveRail = (d) => { railY = Math.max(-railMax, Math.min(0, railY - d)); if (railTo) railTo(railY); };
    panel.addEventListener('wheel', (e) => { if (!open) return; e.preventDefault(); moveRail(Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX); }, { passive: false });
    let touchY = 0;
    panel.addEventListener('touchstart', (e) => { if (open) touchY = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchmove', (e) => { if (!open) return; e.preventDefault(); const y = e.touches[0].clientY; moveRail(touchY - y); touchY = y; }, { passive: false });
    addEventListener('mousemove', (e) => {
      if (!open || !shown) return;
      const r = shown.getBoundingClientRect();
      tx += ((Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2))) * 8) - tx) * 0.25;
      ty += ((-Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2))) * 6) - ty) * 0.25;
    }, { passive: true });
    addEventListener('keydown', (e) => { if (open && e.key === 'Escape') closeProject(); });
    back.addEventListener('click', closeProject);
    addEventListener('popstate', () => { if (open) closeProject(); });

    projects.onOpen(openProject);

    // warm the cache with every project image once the page is idle
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
    setTimeout(() => {
      const all = [...new Set(projects.items.map((i) => i.dataset.img).concat(...Object.values(PROJECTS).map((p) => p.images)))];
      const next = () => { all.splice(0, 2).forEach((src) => { const im = new Image(); im.decoding = 'async'; im.src = src; }); if (all.length) idle(next); };
      idle(next);
    }, 4000);
  }

  // =====================================================================
  // 12. PAGE TRANSITIONS to Work / Info / Contact: the link label flies to the corner as the page fades
  // =====================================================================
  const ROUTES = {
    work: { label: 'Work', key: 'work-transition', href: 'works/' },
    info: { label: 'Info', key: 'info-transition', href: 'info/' },
    contact: { label: 'Contact', key: 'contact-transition', href: 'contact/' },
  };
  let leaving = false;
  $$('a[data-page-link]').forEach((a) => {
    const r = ROUTES[a.dataset.pageLink];
    if (r && (!a.getAttribute('href') || a.getAttribute('href') === '#')) a.setAttribute('href', r.href);
  });
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element && e.target.closest('a[data-page-link]');
    const r = a && ROUTES[a.dataset.pageLink];
    if (!r || leaving || window._projectOpen) return;
    e.preventDefault();
    leaving = true;
    const overlay = $('work-transition-overlay'), text = $('work-flying-text');
    const box = a.getBoundingClientRect();
    a.style.visibility = 'hidden';
    text.textContent = r.label;
    gsap.set(overlay, { opacity: 0 });
    gsap.set(text, { left: box.left, top: box.top, fontSize: getComputedStyle(a).fontSize, opacity: 1, x: 0, y: 0 });
    gsap.timeline()
      .to(overlay, { opacity: 1, duration: 0.7, ease: 'power2.inOut' }, 0)
      .to(text, { left: '3rem', top: '3rem', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', duration: 1, ease: 'power3.inOut' }, 0.2)
      .add(() => { sessionStorage.setItem(r.key, '1'); location.href = r.href; }, 1.3);
  }, true);

  // coming back (back button / bfcache): clear the transition and fade the page in
  addEventListener('pageshow', (e) => {
    const flagged = !!sessionStorage.getItem('index-return-fade');
    if (flagged) sessionStorage.removeItem('index-return-fade');
    leaving = false;
    $$('a[data-page-link]').forEach((a) => { a.style.visibility = ''; });
    ['work-transition-overlay', 'page-fade', 'flying-title', 'work-flying-text'].forEach((id) => { const el = $(id); if (el) { gsap.killTweensOf(el); gsap.set(el, { opacity: 0 }); } });
    if (e.persisted) { lenis.scrollTo(0, { immediate: true }); ScrollTrigger.refresh(); }
    if (flagged || e.persisted) {
      const fade = $('page-fade');
      gsap.set(fade, { opacity: 1 });
      requestAnimationFrame(() => gsap.to(fade, { opacity: 0, duration: 0.65, ease: 'power2.out' }));
    }
  });
})();
