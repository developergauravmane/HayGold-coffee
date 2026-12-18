import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const INTRO_CURTAIN_LOGO = '/assets/aistudio/logo_5e19c14a.png';

interface IntroCurtainProps {
  onRevealing: () => void;
}

export function IntroCurtain({ onRevealing }: IntroCurtainProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const crestRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [imgReady, setImgReady] = useState(false);
  const [done, setDone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setImgReady(true);
      return;
    }
    // Safety fallback so curtain never stalls if network is slow
    const fallbackTimer = window.setTimeout(() => setImgReady(true), 2400);
    return () => window.clearTimeout(fallbackTimer);
  }, []);

  useEffect(() => {
    if (done) {
      onRevealing();
      return;
    }
    if (!imgReady) return;

    const overlay = overlayRef.current;
    const crest = crestRef.current;
    const wordmark = wordmarkRef.current;
    const line = lineRef.current;
    if (!overlay || !crest || !wordmark || !line) {
      onRevealing();
      setDone(true);
      return;
    }

    let revealed = false;
    const triggerReveal = () => {
      if (!revealed) {
        revealed = true;
        onRevealing();
      }
    };

    const tl = gsap.timeline({
      onComplete: () => {
        triggerReveal();
        setDone(true);
      },
    });

    tl.fromTo(
      crest,
      { scale: 0.86, opacity: 0, y: 12 },
      { scale: 1, opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
    )
      .fromTo(
        wordmark,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
        '-=0.25',
      )
      .fromTo(
        line,
        { scaleX: 0, opacity: 0.4 },
        { scaleX: 1, opacity: 1, duration: 0.75, ease: 'power2.inOut' },
        '-=0.25',
      )
      .add(triggerReveal, '+=0.55')
      .to(
        [crest, wordmark, line],
        { y: -16, opacity: 0, duration: 0.35, ease: 'power2.in' },
        '>',
      )
      .to(
        overlay,
        { yPercent: -100, duration: 0.65, ease: 'power4.inOut' },
        '-=0.18',
      );

    return () => {
      tl.kill();
    };
  }, [done, imgReady, onRevealing]);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      onClick={() => {
        onRevealing();
        setDone(true);
      }}
      className="fixed inset-0 z-[100] bg-obsidian flex flex-col items-center justify-center px-gutter-lg select-none cursor-pointer overflow-hidden"
    >
      {/* Warm Ambient Golden Spotlight */}
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_44%,rgba(201,163,74,0.22)_0%,rgba(56,37,27,0.16)_36%,rgba(9,9,9,0.98)_72%)]"
        aria-hidden="true"
      />

      {/* Architectural Corner Framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 sm:inset-10 border border-outline-variant/40 rounded-sm"
      >
        <span className="absolute -top-[1px] -left-[1px] w-7 h-7 border-t border-l border-metallic-gold/85" />
        <span className="absolute -top-[1px] -right-[1px] w-7 h-7 border-t border-r border-metallic-gold/85" />
        <span className="absolute -bottom-[1px] -left-[1px] w-7 h-7 border-b border-l border-metallic-gold/85" />
        <span className="absolute -bottom-[1px] -right-[1px] w-7 h-7 border-b border-r border-metallic-gold/85" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-gutter-lg text-center">
        {/* High-Contrast Luxury Ivory-Gold Crest Medallion */}
        <div ref={crestRef} className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(230,199,122,0.26)_0%,transparent_70%)] blur-xl"
          />
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#F7F2E8] border-2 border-metallic-gold shadow-[0_0_55px_rgba(201,163,74,0.32)] flex items-center justify-center overflow-hidden">
            <img
              ref={imgRef}
              src={INTRO_CURTAIN_LOGO}
              alt=""
              onLoad={() => setImgReady(true)}
              className="w-full h-full object-contain scale-[1.24]"
            />
          </div>
        </div>

        {/* Full Brand Name & Signature Tagline Below Logo */}
        <div ref={wordmarkRef} className="flex flex-col items-center gap-gutter-xs max-w-xl px-gutter-md">
          <div className="w-20 h-[1px] bg-gradient-to-r from-transparent via-metallic-gold to-transparent mb-1" />
          <span className="font-display text-headline-md sm:text-headline-lg tracking-[0.26em] text-ivory uppercase pl-[0.26em]">
            HAYGOLD COFFEE BEANS
          </span>
          <p className="font-headline italic text-title-md sm:text-title-lg text-champagne-gold tracking-wide text-balance">
            Thoughtfully Roasted and Reserved for the few, A good coffee is good for you.
          </p>
        </div>

        {/* Shimmer Line */}
        <div className="w-56 h-[1px] bg-outline-variant/60 overflow-hidden mt-gutter-xs">
          <div
            ref={lineRef}
            className="w-full h-full bg-gradient-to-r from-transparent via-champagne-gold to-transparent origin-left"
          />
        </div>
      </div>
    </div>
  );
}
