// Work: an image-led editorial grid (reveal on scroll) and a full-screen case study per project.
(function () {
  'use strict';

  var PROJECTS = [
  {
    "id": "cogniwire",
    "title": "Cogniwire",
    "desc": "My company. I co-founded Cogniwire LLP to make real-time EEG affordable for psychologists and researchers, and now we're a 12-person team doing all of it: headset hardware, signal processing and the software clinicians actually use. Our prototype has been validated at Spandana Hospital and Bangalore Neural Centre. I designed and built cogniwire.tech myself too, because I couldn't help it.",
    "role": "Co-Founder & CEO",
    "year": "2025",
    "tags": [
      "Neurotech",
      "BCI",
      "Founder"
    ],
    "images": [
      "/assets/images/projects/Cogniwire/h1.webp",
      "/assets/images/projects/Cogniwire/h2.webp",
      "/assets/images/projects/Cogniwire/h3.webp",
      "/assets/images/projects/Cogniwire/h4.webp"
    ],
    "link": "https://cogniwire.tech",
    "stats": [
      [
        "12",
        "people on the team"
      ],
      [
        "2",
        "hospitals validated our prototype"
      ],
      [
        "2025",
        "founded"
      ]
    ],
    "story": [
      [
        "The idea",
        "EEG is how you watch a brain work, and the good kit costs a fortune. We wanted psychologists and researchers to get real-time EEG without a lab budget."
      ],
      [
        "What we built",
        "Our own stack, end to end: the Rehave headset and its PCBs, signal processing and ML that turn raw signals into something readable, and the software clinicians use every day. I designed and built cogniwire.tech as well."
      ],
      [
        "Where it's at",
        "Validated at Spandana Hospital and Bangalore Neural Centre. Grand Champions at the Anveshana National Science Fair and winners of Startup Saga Belagavi."
      ]
    ]
  },
  {
    "id": "envisys",
    "title": "Envisys",
    "desc": "Envisys Technologies builds environmental test chambers in Bengaluru for aerospace, automotive and defence. I designed and built their website: the full chamber range, testing services, rentals and after-sales, fast and no fuss.",
    "role": "Company Website",
    "year": "2026",
    "tags": [
      "Web Design",
      "Frontend",
      "Product Site"
    ],
    "images": [
      "/assets/images/projects/Envisys/h1.webp",
      "/assets/images/projects/Envisys/h2.webp",
      "/assets/images/projects/Envisys/h3.webp",
      "/assets/images/projects/Envisys/h4.webp"
    ],
    "link": "https://envisystech.com",
    "client": "Envisys Technologies",
    "stats": [
      [
        "3",
        "industries: aerospace, automotive, defence"
      ],
      [
        "4",
        "sections: range, testing, rentals, after-sales"
      ],
      [
        "Live",
        "envisystech.com"
      ]
    ],
    "story": [
      [
        "The brief",
        "Envisys builds serious hardware: environmental test chambers for aerospace, automotive and defence. Their site had to look as engineered as the chambers."
      ],
      [
        "What I built",
        "A dark, cinematic product site: a hero chamber in a lit studio, an anatomy view that walks through the thermal system, payload and controls, and a fleet view of the whole chamber range. Plus testing services, rentals, after-sales and an AI assistant for enquiries."
      ],
      [
        "Where it's at",
        "Live at envisystech.com."
      ]
    ]
  },
  {
    "id": "madhwa",
    "cover": "/assets/images/projects/Madhwa/h1.webp",
    "title": "Madhwa Hrudayavaasa",
    "desc": "A web platform for a podcast channel with ~15k followers. I wrote custom ASCII-art algorithms for the look and wired up a Google API pipeline, so a new episode is live on the site the moment it's uploaded. Nobody touches it; it just runs.",
    "role": "Web Platform",
    "year": "2026",
    "tags": [
      "API Integration",
      "DevOps",
      "ASCII Art"
    ],
    "images": [
      "/assets/images/projects/Madhwa/h1.webp",
      "/assets/images/projects/Madhwa/h2.webp",
      "/assets/images/projects/Madhwa/h3.webp",
      "/assets/images/projects/Madhwa/h4.webp"
    ],
    "link": "https://madhwahrudayavasa.co.in",
    "stats": [
      [
        "~15k",
        "followers on the channel"
      ],
      [
        "0",
        "manual steps to publish an episode"
      ],
      [
        "ASCII",
        "custom art engine"
      ]
    ],
    "story": [
      [
        "The brief",
        "A podcast channel with a big, loyal audience needed a home on the web that keeps itself up to date."
      ],
      [
        "What I built",
        "Custom ASCII-art algorithms for the visual identity, and a Google API pipeline that picks up every new episode and deploys it automatically."
      ],
      [
        "Where it's at",
        "It runs on its own: a new episode is on the site the moment it's uploaded."
      ]
    ]
  },
  {
    "id": "rehave",
    "title": "Rehave",
    "desc": "Cogniwire's flagship, and my favourite thing I've ever built: an EEG headset that measures and trains cognitive load. I designed and 3D-printed the shell, made the custom PCBs that pick up the brain signals, and put the whole thing together. It holds 1 copyright, with a patent on the way.",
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
    "link": null,
    "stats": [
      [
        "1",
        "copyright held"
      ],
      [
        "1",
        "patent in process"
      ],
      [
        "In-house",
        "shell and boards, designed and built"
      ]
    ],
    "story": [
      [
        "The idea",
        "Measure cognitive load properly, then train it. Off-the-shelf headsets were either toys or lab gear, so we made our own."
      ],
      [
        "What I built",
        "I designed the headset in CAD, 3D-printed the shell, designed the custom PCBs that capture the brain signals cleanly, and assembled the whole thing."
      ],
      [
        "Where it's at",
        "Cogniwire's flagship and the headset at the heart of what we do. Copyrighted, with the patent on the way."
      ]
    ]
  },
  {
    "id": "aura-exe",
    "title": "Aura.exe",
    "desc": "Neuro-analysis software I rebuilt three times until it felt right: a Vue web app, then React/Electron, then a fast standalone C++ app. It decodes raw brain signals in real time with DSP and ML and writes analytical PDF reports, with Supabase auth and 3D visualisers.",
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
    "link": null,
    "stats": [
      [
        "3",
        "rebuilds: Vue → Electron → C++"
      ],
      [
        "Real-time",
        "EEG decoding"
      ],
      [
        "PDF",
        "analytical reports"
      ]
    ],
    "story": [
      [
        "The idea",
        "Raw EEG is noise until something makes sense of it. Aura is the software that does."
      ],
      [
        "What I built",
        "Three versions until it felt right: a Vue web app, a React/Electron hybrid, then a fast standalone C++ app with DSP and ML doing the decoding."
      ],
      [
        "Where it's at",
        "The C++ version decodes signals live, writes analytical PDF reports, and ships with Supabase auth and 3D visualisers."
      ]
    ]
  },
  {
    "id": "matha-app",
    "title": "Matha App",
    "desc": "The official Android app of Sriman Madhava Teertha Matha, live on Google Play. I built the whole React Native frontend: payments, bookings, receipts and real-time analytics.",
    "role": "Mobile Application",
    "year": "2026",
    "tags": [
      "React Native",
      "Mobile Dev",
      "Payments"
    ],
    "images": [
      "/assets/images/projects/MathaApp/s1.webp",
      "/assets/images/projects/MathaApp/s2.webp",
      "/assets/images/projects/MathaApp/s3.webp",
      "/assets/images/projects/MathaApp/s4.webp"
    ],
    "link": "https://play.google.com/store/apps/details?id=com.muttmobile&hl=en",
    "client": "Sriman Madhavateertha Matha",
    "stats": [
      [
        "100+",
        "downloads on Google Play"
      ],
      [
        "EN · ಕನ್ನಡ",
        "bilingual"
      ],
      [
        "Live",
        "on Google Play"
      ]
    ],
    "story": [
      [
        "The brief",
        "The matha wanted devotees to reach it from their phones: sevas, bookings, news and the daily panchanga, all in one place."
      ],
      [
        "What I built",
        "The whole React Native frontend: seva bookings with secure payments and receipts, latest news and discourses, the matha's heritage and pratima gallery, a full panchanga calendar, and real-time analytics behind it."
      ],
      [
        "Where it's at",
        "Live on Google Play with 100+ downloads, in English and Kannada."
      ]
    ]
  },
  {
    "id": "kharosthi",
    "title": "Kharosthi Decryptor",
    "desc": "An ancient script, a pile of ML and a lot of curiosity: a framework that reads Kharosthi and translates it into English, built on NLTK and classification models.",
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
    "link": null,
    "stats": [
      [
        "Ancient",
        "script, 3rd century BCE onwards"
      ],
      [
        "NLTK",
        "+ classification models"
      ],
      [
        "→ English",
        "translation"
      ]
    ],
    "story": [
      [
        "The idea",
        "Could a model learn to read a script that's been out of everyday use for well over a thousand years?"
      ],
      [
        "What I built",
        "An ML framework on NLTK and classification models that parses Kharosthi's patterns and translates them into English."
      ]
    ]
  },
  {
    "id": "yanam-robo",
    "title": "Yanam Robo",
    "desc": "A self-driving robot that takes orders in Kannada. It runs SLAM on custom embedded hardware (Raspberry Pi and MCUs) and was trained on a big local Kannada voice dataset, so it finds its own way around and talks back.",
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
    "link": "https://www.youtube.com/watch?v=HwEFCBI_ZVM",
    "stats": [
      [
        "ಕನ್ನಡ",
        "voice commands"
      ],
      [
        "SLAM",
        "navigation"
      ],
      [
        "Pi + MCUs",
        "custom hardware"
      ]
    ],
    "story": [
      [
        "The idea",
        "Most voice-controlled robots only understand English. Yanam takes orders in Kannada."
      ],
      [
        "What I built",
        "SLAM-based navigation on custom embedded hardware (Raspberry Pi and MCUs), trained on a large local Kannada voice dataset."
      ],
      [
        "Where it's at",
        "Finds its own way around and responds on its own. The demo is on YouTube."
      ]
    ]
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
        (p.client ? '<div><span>Client</span>' + esc(p.client) + '</div>' : '') +
        '<div><span>Year</span>' + esc(p.year) + '</div>' +
        '<div><span>Focus</span>' + p.tags.map(esc).join(', ') + '</div>' +
        (p.link ? '<div><span>Live</span><a href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + ' &#8599;</a></div>' : '') +
      '</div>' +
      '<p class="c-desc">' + esc(p.desc) + '</p>' +
      (p.stats ? '<div class="c-stats">' + p.stats.map(function (st) { return '<div><strong>' + esc(st[0]) + '</strong><span>' + esc(st[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      (p.story ? '<div class="c-story">' + p.story.map(function (st) { return '<div><h3>' + esc(st[0]) + '</h3><p>' + esc(st[1]) + '</p></div>'; }).join('') + '</div>' : '') +
      '<div class="c-gallery' + (p.id === 'matha-app' ? ' c-gallery--phones' : '') + '">' + p.images.map(function (src) { return '<figure><img src="' + esc(src) + '" alt="' + esc(p.title) + ' screenshot" loading="lazy"></figure>'; }).join('') + '</div>' +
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
