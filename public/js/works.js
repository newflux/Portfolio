// Work: an image-led editorial grid (reveal on scroll) and a full-screen case study per project.
(function () {
  'use strict';

  var PROJECTS = [
  {
    "id": "cogniwire",
    "title": "Cogniwire",
    "desc": "My company, Cogniwire LLP. As Co-Founder & CEO I lead a 12-person team building affordable, real-time EEG neurotechnology for psychologists and researchers, from headset hardware and signal processing to the software clinicians use. Our prototype has been validated at Spandana Hospital and Bangalore Neural Centre. I also designed and engineered cogniwire.tech end-to-end with GSAP.",
    "role": "Co-Founder & CEO",
    "year": "2025",
    "tags": [
      "Neurotech",
      "BCI",
      "Founder"
    ],
    "images": [
      "/assets/images/projects/Cogniwire/1.png",
      "/assets/images/projects/Cogniwire/2.png",
      "/assets/images/projects/Cogniwire/3.png"
    ],
    "link": "https://cogniwire.tech"
  },
  {
    "id": "envisys",
    "title": "Envisys",
    "desc": "Designed and developed the company website for Envisys Technologies, a Bengaluru manufacturer of environmental test chambers for aerospace, automotive and defense. A fast product site covering their full chamber range, testing services, rentals and after-sales support.",
    "role": "Company Website",
    "year": "2026",
    "tags": [
      "Web Design",
      "Frontend",
      "Product Site"
    ],
    "images": [
      "/assets/images/projects/Envisys/1.jpg",
      "/assets/images/projects/Envisys/2.webp"
    ],
    "link": "https://envisystech.com"
  },
  {
    "id": "madhwa",
    "cover": "/assets/images/projects/Madhwa/2.png",
    "title": "Madhwa Hrudayavaasa",
    "desc": "A high-traffic web platform built for a podcast channel (~15k followers). Integrated custom ASCII art algorithms and automated Google API DevOps pipelines to dynamically fetch and deploy new podcast catalogues instantly upon upload.",
    "role": "Web Platform",
    "year": "2026",
    "tags": [
      "API Integration",
      "DevOps",
      "ASCII Art"
    ],
    "images": [
      "/assets/images/projects/Madhwa/1.png",
      "/assets/images/projects/Madhwa/2.png"
    ],
    "link": "https://madhwahrudayavaasa.co.in"
  },
  {
    "id": "rehave",
    "title": "Rehave",
    "desc": "Cogniwire's flagship: a custom EEG headset that assesses and trains cognitive load. My most ambitious hardware-software crossover. I designed, 3D-printed (CAD), and assembled an end-to-end neurotech headset. Engineered custom PCBs to accurately capture brain signals. Currently holding 1 copyright and an active patent process for this cognitive system.",
    "role": "Neurotech Hardware",
    "year": "2026",
    "tags": [
      "PCB Design",
      "CAD",
      "Hardware"
    ],
    "images": [
      "/assets/images/projects/Rehave/1.png",
      "/assets/images/projects/Rehave/2.png",
      "/assets/images/projects/Rehave/3.png",
      "/assets/images/projects/Rehave/4.png",
      "/assets/images/projects/Rehave/5.png",
      "/assets/images/projects/Rehave/6.png"
    ],
    "link": null
  },
  {
    "id": "aura-exe",
    "title": "Aura.exe",
    "desc": "A 3-iteration neuro-analysis ecosystem. Evolved from a Vue web app, to a React/Electron hybrid, into a blazing-fast C++ standalone application. Leveraged DSP and ML algorithms to decode raw brain signals in real-time and generate analytical PDF reports, backed by Supabase auth and 3D visualizers.",
    "role": "Standalone Application",
    "year": "2026",
    "tags": [
      "C++",
      "Electron",
      "Machine Learning",
      "Supabase"
    ],
    "images": [
      "/assets/images/projects/AuraExe/1.png",
      "/assets/images/projects/AuraExe/2.png",
      "/assets/images/projects/AuraExe/3.png",
      "/assets/images/projects/AuraExe/4.png"
    ],
    "link": null
  },
  {
    "id": "matha-app",
    "title": "Matha App",
    "desc": "The official Android app of Sriman Madhava Teertha Matha, live on Google Play. Built in React Native, I architected the full frontend: secure payments, seamless bookings, receipt generation and real-time analytics.",
    "role": "Mobile Application",
    "year": "2026",
    "tags": [
      "React Native",
      "Mobile Dev",
      "Payments"
    ],
    "images": [
      "/assets/images/projects/MathaApp/1.png",
      "/assets/images/projects/MathaApp/2.png",
      "/assets/images/projects/MathaApp/3.png"
    ],
    "link": "https://play.google.com/store/apps/details?id=com.muttmobile&hl=en"
  },
  {
    "id": "kharosthi",
    "title": "Kharosthi Decryptor",
    "desc": "A bespoke machine learning framework built to decrypt and translate the ancient Kharosthi script into English. Leveraged NLTK and advanced ML classification models to parse unknown linguistic patterns.",
    "role": "Machine Learning Framework",
    "year": "2024",
    "tags": [
      "Python",
      "NLTK",
      "AI/ML"
    ],
    "images": [
      "/assets/images/projects/Kharosthi/1.jpg"
    ],
    "link": null
  },
  {
    "id": "yanam-robo",
    "title": "Yanam Robo",
    "desc": "An autonomous vehicular robot trained entirely on native Kannada voice commands. Engineered using SLAM algorithms and custom embedded hardware (Raspberry Pi/MCUs). Trained against a massive localized dataset to navigate and respond dynamically.",
    "role": "Autonomous Robotics",
    "year": "2025",
    "tags": [
      "SLAM",
      "Embedded Systems",
      "Computer Vision"
    ],
    "images": [
      "/assets/images/projects/YanamRobo/1.jpg"
    ],
    "link": "https://www.youtube.com/watch?v=HwEFCBI_ZVM"
  }
];

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var list = document.getElementById('w-list');
  var caseEl = document.getElementById('w-case');
  var caseBody = document.getElementById('w-case-body');
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  document.getElementById('w-count').textContent = '(' + pad(PROJECTS.length) + ')';

  // ---- cards ----
  list.innerHTML = ''; // drop the crawlable text list baked into the HTML
  PROJECTS.forEach(function (p, i) {
    var phones = p.images.length > 1 && p.id === 'matha-app'; // portrait phone shots: show three side by side, never stretched
    var media = phones
      ? '<div class="w-card-phones">' + p.images.slice(0, 3).map(function (src) { return '<img src="' + esc(src) + '" alt="" loading="lazy">'; }).join('') + '</div>'
      : '<img class="w-card-img" src="' + esc(p.cover || p.images[0]) + '" alt="" loading="' + (i < 2 ? 'eager' : 'lazy') + '">';
    var li = document.createElement('li');
    li.className = 'w-card w-card--' + (i % 4);
    li.innerHTML =
      '<button class="w-card-btn" data-i="' + i + '" aria-label="Open ' + esc(p.title) + ' case study">' +
        '<span class="w-card-media' + (phones ? ' is-phones' : '') + '">' + media + '<span class="w-card-view" aria-hidden="true">View</span></span>' +
        '<span class="w-card-meta">' +
          '<span class="w-card-n">' + pad(i + 1) + '</span>' +
          '<span class="w-card-t">' + esc(p.title) + '</span>' +
          '<span class="w-card-r">' + esc(p.role) + ' &middot; ' + esc(p.year) + '</span>' +
        '</span>' +
      '</button>';
    list.appendChild(li);
  });

  // ---- smooth scroll ----
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.08 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // ---- intro ----
  var g = window.gsap;
  if (g) {
    g.set('.w-mask > span', { yPercent: 110 });
    var tl = g.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('#w-intro', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' })
      .to('.w-title .w-mask > span', { yPercent: 0, duration: 1.3, stagger: 0.08 }, '-=0.45')
      .from(['.w-kicker', '.w-lede', '.w-count'], { opacity: 0, y: 20, duration: 1, stagger: 0.06 }, '-=1')
      ;
  } else {
    document.getElementById('w-intro').remove();
  }

  // ---- cards: reveal on enter ----
  var cards = [].slice.call(list.querySelectorAll('.w-card'));
  if (g && 'IntersectionObserver' in window) {
    g.set(cards, { opacity: 0, y: 60 });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        g.to(e.target, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out' });
        var m = e.target.querySelector('.w-card-media');
        g.fromTo(m, { clipPath: 'inset(18% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.out' });
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    cards.forEach(function (c) { io.observe(c); });
  }

  // ---- case study ----
  var lastFocus = null;
  function openCase(i) {
    var p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
    caseBody.innerHTML =
      '<p class="c-n">' + pad(i + 1) + ' / ' + pad(PROJECTS.length) + '</p>' +
      '<h2 class="c-title" id="w-case-title">' + esc(p.title) + '</h2>' +
      '<p class="c-role">' + esc(p.role) + '</p>' +
      '<div class="c-meta">' +
        '<div><span>Year</span>' + esc(p.year) + '</div>' +
        '<div><span>Focus</span>' + p.tags.map(esc).join(', ') + '</div>' +
        (p.link ? '<div><span>Live</span><a href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + ' &#8599;</a></div>' : '') +
      '</div>' +
      '<p class="c-desc">' + esc(p.desc) + '</p>' +
      '<div class="c-gallery">' + p.images.map(function (src) { return '<figure><img src="' + esc(src) + '" alt="' + esc(p.title) + ' screenshot" loading="lazy"></figure>'; }).join('') + '</div>' +
      '<button class="c-next" data-i="' + ((i + 1) % PROJECTS.length) + '"><span>Next project</span><strong>' + esc(next.title) + '</strong></button>';
    caseEl.hidden = false;
    caseEl.scrollTop = 0;
    lastFocus = document.activeElement;
    if (lenis) lenis.stop();
    document.documentElement.classList.add('case-open');
    if (g) {
      g.fromTo(caseEl, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.9, ease: 'expo.inOut' });
      g.from(caseBody.children, { y: 40, opacity: 0, duration: 1, stagger: 0.05, ease: 'expo.out', delay: 0.4 });
    }
    document.getElementById('w-case-close').focus({ preventScroll: true });
  }
  function closeCase() {
    var done = function () {
      caseEl.hidden = true; caseBody.innerHTML = '';
      document.documentElement.classList.remove('case-open');
      if (lenis) lenis.start();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    if (g) g.to(caseEl, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.inOut', onComplete: done });
    else done();
  }
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.w-card-btn');
    if (b) openCase(+b.dataset.i);
  });
  caseBody.addEventListener('click', function (e) {
    var n = e.target.closest('.c-next');
    if (n) { caseEl.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(function () { openCase(+n.dataset.i); }, reduce ? 0 : 350); }
  });
  document.getElementById('w-case-close').addEventListener('click', closeCase);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !caseEl.hidden) closeCase(); });

  // deep link: /works#rehave opens that project
  var hashI = PROJECTS.findIndex(function (p) { return '#' + p.id === location.hash; });
  if (hashI >= 0) setTimeout(function () { openCase(hashI); }, 900);
})();
