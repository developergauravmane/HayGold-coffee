import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  buildWhatsappUrl,
  getPackagingImage,
  HAYGOLD_IMAGES,
  PACKAGING_CARDS,
  type PackagingSize,
} from '../data/haygoldData';

const LazyShowcase3DStudio = lazy(() => import('./Showcase3DStudio'));

interface PackagingSectionProps {
  selectedSize: PackagingSize;
  onSelectSize: (size: PackagingSize) => void;
}

export function PackagingSection({ selectedSize, onSelectSize }: PackagingSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad3D(true);
          obs.disconnect();
        }
      },
      { rootMargin: '350px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="packaging" className="relative z-20 py-section-lg bg-rich-black">
      <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-lg text-metallic-gold uppercase tracking-widest">
              INTERACTIVE 3D PACKAGING STUDIO
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-display-md text-ivory text-balance">
              Tailored in 200g, 500g &amp; 1kg
            </h2>
          </div>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Rotate 360° around the sculpted matte obsidian pouch to inspect both the metallic gold
            front design and the single-origin back label in studio lighting.
          </p>
        </div>

        {/* Lazy-Loaded Interactive 3D Coffee Bean & Pouch Showcase */}
        <div ref={containerRef}>
          {shouldLoad3D ? (
            <Suspense
              fallback={
                <div className="h-[420px] sm:h-[480px] bg-obsidian border border-outline-variant rounded-md flex flex-col items-center justify-center gap-gutter-md">
                  <img
                    src={HAYGOLD_IMAGES.heroFrontBack}
                    alt="Loading 3D HAYGOLD Studio"
                    referrerPolicy="no-referrer"
                    className="w-60 h-auto aspect-[3/2] object-cover rounded opacity-65"
                  />
                  <span className="font-label text-label-sm uppercase tracking-widest text-champagne-gold">
                    Preparing 3D Studio Environment...
                  </span>
                </div>
              }
            >
              <LazyShowcase3DStudio />
            </Suspense>
          ) : (
            <div className="h-[420px] sm:h-[480px] bg-obsidian border border-outline-variant rounded-md flex flex-col items-center justify-center gap-gutter-md">
              <img
                src={HAYGOLD_IMAGES.heroFrontBack}
                alt="HAYGOLD 100% Arabica Pouch Front and Back Preview"
                referrerPolicy="no-referrer"
                className="w-64 h-auto aspect-[3/2] object-cover rounded opacity-80"
              />
              <button
                type="button"
                onClick={() => setShouldLoad3D(true)}
                className="px-gutter-lg py-gutter-sm border border-metallic-gold rounded-sm font-label text-label-sm uppercase tracking-widest text-champagne-gold hover:bg-primary hover:text-on-primary transition-colors"
              >
                Launch 3D Packaging Studio
              </button>
            </div>
          )}
        </div>

        {/* 3 Packaging Format Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {PACKAGING_CARDS.map((card) => {
            const waUrl = buildWhatsappUrl(
              `Hello HAYGOLD, I am interested in your 100% Arabica Coffee Beans (${card.size} packaging). Please share more details.`,
            );
            const isSelected = selectedSize === card.size;
            return (
              <article
                key={card.size}
                className={`hg-tilt-card border rounded p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full ${
                  card.featured || isSelected
                    ? 'bg-dark-espresso border-metallic-gold'
                    : 'bg-obsidian border-outline-variant hover:border-metallic-gold'
                }`}
              >
                <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
                  <button
                    type="button"
                    onClick={() => onSelectSize(card.size)}
                    className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold rounded-sm"
                  >
                    <h3
                      className={`font-headline text-headline-lg tabular-nums ${
                        card.featured || isSelected ? 'text-champagne-gold' : 'text-ivory'
                      }`}
                    >
                      {card.size}
                    </h3>
                  </button>
                  <span className="font-label text-label-sm text-champagne-gold uppercase">
                    {card.tag}
                  </span>
                </header>

                <div
                  onClick={() => onSelectSize(card.size)}
                  className="group relative w-full aspect-square rounded-sm border border-outline-variant/60 bg-rich-black overflow-hidden cursor-pointer"
                >
                  <img
                    src={getPackagingImage(card.size)}
                    alt={`HAYGOLD ${card.size} 100% Arabica Coffee Beans Pouch`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-editorial-reveal group-hover:scale-[1.03]"
                  />
                </div>

                <p className="font-body text-body-md text-on-surface-variant">{card.description}</p>

                <footer className="flex flex-col gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => onSelectSize(card.size)}
                    className={`w-full inline-flex items-center justify-center gap-gutter-xs border px-gutter-md py-gutter-sm rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors duration-state-change whitespace-nowrap ${
                      isSelected
                        ? 'border-metallic-gold bg-obsidian text-champagne-gold'
                        : 'border-outline-variant text-on-surface-variant hover:border-metallic-gold hover:text-champagne-gold'
                    }`}
                  >
                    <span>{isSelected ? `${card.size} Selected` : `Select ${card.size}`}</span>
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change whitespace-nowrap ${
                      card.featured
                        ? 'bg-primary text-on-primary hover:bg-champagne-gold'
                        : 'bg-transparent text-champagne-gold border border-metallic-gold hover:bg-primary hover:text-on-primary'
                    }`}
                  >
                    <span>ENQUIRE ON WHATSAPP</span>
                  </a>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
