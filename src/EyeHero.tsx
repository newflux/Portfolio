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
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const imgUrl = 'url(/assets/images/portal_transparent.png)';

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
          font-family: 'Poppins', sans-serif;
          font-size: clamp(4rem, 16vw, 17rem);
          font-weight: 800;
          letter-spacing: 0.1em;
          color: #f4efe6;
          text-shadow: 0 6px 30px rgba(0,0,0,0.35);
          margin: 0;
          line-height: 1.05;
        }
        .sv-name-sub {
          position: absolute; left: 0; right: 0; bottom: 13vh; z-index: 5;
          text-align: center;
          margin: 0;
          font-family: 'Sarpanch', sans-serif; font-weight: 700;
          letter-spacing: 0.12em; text-transform: uppercase;
          font-size: clamp(0.75rem, 1.1vw, 1.05rem);
          color: #fff;
          text-shadow: 0 1px 3px rgba(0,0,0,0.7), 0 2px 16px rgba(0,0,0,0.5);
        }
        .sv-name-wrap { z-index: 2; }
        /* On narrow screens the figure covers most of the word, so the name moves in front. */
        @media (max-width: 700px) { .sv-name-wrap { z-index: 5; } }
        #eye-portal {
          will-change: transform, opacity;
          transform-origin: 50% 23%;
        }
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
          className="sv-name-wrap"
          style={{
            position: 'absolute',
            bottom: '16vh',
            width: '100%',
            textAlign: 'center',
          }}
        >
          <p className="sv-name-static" lang="sa" aria-hidden="true">सन्तोष</p>
        </div>
        <p ref={subRef} className="sv-name-sub" aria-hidden="true">Santosh V. — Founder &amp; CEO, Cogniwire</p>

        {/* ── Layer 4: The Man (Clean Cutout) ──
            This puts the man IN FRONT of the text, but since it's a transparent PNG of just the man,
            there is no weird square and the background clouds are untouched. */}
        <div style={{
          position: 'absolute',
          inset: '-3%',
          zIndex: 4,
          backgroundImage: 'url(/assets/images/portal_man_alpha.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          animation: 'cloudDrift 16s ease-in-out infinite',
          // Tight to the figure: a wider band dragged cloud texture across the name.
          WebkitMaskImage: 'linear-gradient(to right, transparent 43%, black 45.5%, black 54.5%, transparent 57%)',
          maskImage: 'linear-gradient(to right, transparent 43%, black 45.5%, black 54.5%, transparent 57%)',
        }} />

        {/* ── Layer 5: bottom shade so the white link bar reads over bright clouds ── */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: '30%', zIndex: 5,
          background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
        }} />
      </div>
    </>
  );
}
