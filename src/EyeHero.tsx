import { useEffect, useRef } from 'react';

// Minimal birds — positioned in the upper sky area
const BIRDS = [
  { top: '12%', delay: '0s',  dur: '25s', size: 28 },
  { top: '20%', delay: '14s', dur: '30s', size: 20 },
  { top: '8%',  delay: '22s', dur: '35s', size: 16 },
];

export default function EyeHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Prefer a CSS scroll-driven animation: it runs on the compositor and rasterises the hero once.
    // Driving scale() from JS made Chrome re-render all hero layers at each new zoom level (0.5s+ stalls).
    if (CSS.supports('animation-timeline: scroll()')) {
      el.classList.add('sda');
      return;
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const maxScroll = 1200;
        const scrollY = window.scrollY;
        const t = Math.min(scrollY / maxScroll, 1);

        // Zoom into hole
        const scale = 1 + t * 15;
        el.style.transform = `scale(${scale})`;

        // Fade out text early
        const textOpacity = String(Math.max(0, 1 - t / 0.25));
        if (nameRef.current) nameRef.current.style.opacity = textOpacity;
        if (subRef.current) subRef.current.style.opacity = textOpacity;

        // Fade out portal in later part of scroll
        const opacity = t > 0.6 ? Math.max(0, 1 - (t - 0.6) / 0.4) : 1;
        el.style.opacity = String(opacity);
        // fully zoomed + faded: drop the 16x-scaled layers from compositing (their drift animations kept the GPU busy)
        el.style.visibility = t >= 0.999 ? 'hidden' : 'visible';
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const imgUrl = 'url(/assets/images/portal_transparent.webp)';

  return (
    <>
      <style>{`
        @keyframes birdFly {
          0%   { transform: translateX(-15vw) translateY(0px) scale(1); opacity: 0; }
          10%  { opacity: 0.9; }
          90%  { opacity: 0.9; }
          100% { transform: translateX(115vw) translateY(-15px) scale(0.8); opacity: 0; }
        }
        .sky-bird {
          animation: birdFly linear infinite;
          position: absolute;
          pointer-events: none;
        }
        @keyframes cloudDrift {
          0%   { transform: scale(1)    translate(0, 0); }
          25%  { transform: scale(1.04) translate(-1.5%, 0.5%); }
          50%  { transform: scale(1.02) translate(0.5%, -0.5%); }
          75%  { transform: scale(1.05) translate(-0.5%, 1%); }
          100% { transform: scale(1)    translate(0, 0); }
        }
        .sv-name-static {
          font-family: 'Tiro Devanagari Sanskrit', serif;
          font-size: clamp(5rem, 19vw, 21rem);
          font-weight: normal;
          color: #fbf8f2;
          text-shadow: 0 1px 2px rgba(30,60,110,0.22), 0 4px 14px rgba(30,60,110,0.22), 0 14px 60px rgba(20,40,80,0.30);
          margin: 0;
          line-height: 1;
        }
        .sv-name-sub {
          position: absolute; left: 48px; bottom: 15vh; z-index: 5;
          text-align: left; line-height: 1.25;
          margin: 0;
          font-family: 'Samarkan', 'Tiro Devanagari Sanskrit', serif; font-style: italic;
          font-size: clamp(1.15rem, 1.7vw, 1.75rem);
          color: #fff;
          text-shadow: 0 1px 3px rgba(0,0,0,0.7), 0 2px 16px rgba(0,0,0,0.5);
        }
        /* Phones: the figure is wide relative to the screen, so the word grows to stay readable around him. */
        @media (max-width: 700px) { .sv-shade { height: 13% !important; } .sv-clouds-front { opacity: 0.35 !important; } .sv-name-static { font-size: 30vw; } .sv-name-sub { left: 24px; bottom: auto; top: 7.5vh; } }
        #eye-portal {
          will-change: transform, opacity;
          transform-origin: 50% 23%;
        }
        /* same curve as the JS fallback: scale 1→16 over 1200px, fade out over the last 40%, text gone by 300px */
        @keyframes svZoom {
          0%    { transform: scale(1);  opacity: 1; }
          60%   { opacity: 1; }
          100%  { transform: scale(16); opacity: 0; }
        }
        @keyframes svFade { to { opacity: 0; } }
        #eye-portal.sda { animation: svZoom linear both; animation-timeline: scroll(root block); animation-range: 0px 1200px; }
        #eye-portal.sda .sv-fade { animation: svFade linear both; animation-timeline: scroll(root block); animation-range: 0px 300px; }
      `}</style>

      <div
        id="eye-portal"
        ref={containerRef}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {/* ── Layer 1: Full portal image with living cloud animation ── */}
        <div style={{
          position: 'absolute',
          inset: '-3%',
          zIndex: 1,
          backgroundImage: imgUrl,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          animation: 'cloudDrift 16s ease-in-out infinite',
        }} />

        {/* ── Layer 2: Birds on the sky ── */}
        {BIRDS.map((b, i) => (
          <svg
            key={i}
            className="sky-bird"
            style={{
              top: b.top,
              left: '-15vw',
              width: b.size,
              zIndex: 2,
              animationDuration: b.dur,
              animationDelay: b.delay,
            }}
            viewBox="0 0 40 16" fill="none"
          >
            <path
              d="M20 8 Q12 1 2 6 Q10 8 20 8 Q30 8 38 6 Q28 1 20 8Z"
              fill="rgba(10,10,10,0.8)"
            />
          </svg>
        ))}

        {/* ── Layer 3: name, behind the man; anchored above the link bar so they never overlap ── */}
        <div
          ref={nameRef}
          className="sv-fade"
          style={{
            position: 'absolute',
            zIndex: 2,
            bottom: '9vh',
            width: '100%',
            textAlign: 'center',
          }}
        >
          <p className="sv-name-static" lang="sa" aria-hidden="true">सन्तोषः</p>
        </div>
        <p ref={subRef} className="sv-name-sub sv-fade" aria-hidden="true">Santosh V.<br />Co-Founder &amp; CEO, Cogniwire</p>

        {/* ── Layer 3b: the lower cloud bank, drawn over the name so it sits inside the clouds ── */}
        <div className="sv-clouds-front" style={{
          position: 'absolute',
          inset: '-3%',
          zIndex: 3,
          backgroundImage: 'url(/assets/images/portal_clouds_front.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.72,
          animation: 'cloudDrift 16s ease-in-out infinite',
        }} />

        {/* ── Layer 4: the man only (segmented cutout), drawn over the name so he occludes it exactly ── */}
        <div style={{
          position: 'absolute',
          inset: '-3%',
          zIndex: 4,
          backgroundImage: 'url(/assets/images/portal_man_cutout.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          animation: 'cloudDrift 16s ease-in-out infinite',
        }} />

        {/* ── Layer 5: bottom shade so the white link bar reads over bright clouds ── */}
        <div className="sv-shade" style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: '30%', zIndex: 5,
          background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
        }} />
      </div>
    </>
  );
}
