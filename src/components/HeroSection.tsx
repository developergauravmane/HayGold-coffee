import { HAYGOLD_IMAGES } from '../data/haygoldData';
import { MagneticButton } from './MagneticButton';

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex items-center pt-20 pb-8 overflow-hidden bg-obsidian"
    >
      {/* Subtle Dark Studio Vignette & Architectural Hairlines */}
      <div
        className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_72%_45%,rgba(56,37,27,0.38)_0%,rgba(9,9,9,0.94)_62%,#090909_100%)]"
        aria-hidden="true"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 md:inset-x-6 top-20 bottom-4 border border-outline-variant/35 rounded-sm z-0"
      >
        <span className="absolute -top-[1px] -left-[1px] w-5 h-5 border-t border-l border-metallic-gold/75" />
        <span className="absolute -top-[1px] -right-[1px] w-5 h-5 border-t border-r border-metallic-gold/75" />
        <span className="absolute -bottom-[1px] -left-[1px] w-5 h-5 border-b border-l border-metallic-gold/75" />
        <span className="absolute -bottom-[1px] -right-[1px] w-5 h-5 border-b border-r border-metallic-gold/75" />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-20 max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Monogram Brand Crest Badge */}
          <div className="hero-reveal flex items-center gap-gutter-md">
            <span className="w-11 h-11 rounded-full bg-[#F7F2E8] border border-metallic-gold flex items-center justify-center overflow-hidden shadow-md shrink-0">
              <img
                src={HAYGOLD_IMAGES.logo}
                alt="HAYGOLD Emblem"
                className="w-full h-full object-contain scale-[1.24]"
              />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-lg text-metallic-gold uppercase tracking-[0.22em]">
                HAYGOLD COFFEE BEANS
              </span>
              <span className="font-label text-[11px] text-on-surface-variant uppercase tracking-[0.2em]">
                SIGNATURE RESERVE · PUNE, INDIA
              </span>
            </div>
          </div>

          {/* Gold-Bordered Brand Showcase Statement */}
          <div className="hero-reveal border-l-2 border-metallic-gold/80 pl-gutter-lg flex flex-col gap-gutter-md">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ivory uppercase tracking-tight text-balance">
              EXPERIENCE THE ART OF COFFEE.
            </h1>

            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              Discover the richness of 100% Arabica coffee beans, crafted for a refined coffee
              experience.
            </p>
          </div>

          <div className="hero-reveal flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
            <MagneticButton strength={0.28}>
              <a
                href="#our-coffee"
                className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-xl py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change ease-state-change hover:bg-champagne-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
              >
                <span>EXPLORE OUR COFFEE</span>
              </a>
            </MagneticButton>

            <MagneticButton strength={0.22}>
              <a
                href="#packaging"
                className="inline-flex items-center justify-center gap-gutter-sm bg-obsidian/75 text-champagne-gold border border-metallic-gold px-gutter-xl py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change ease-state-change hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
              >
                <span>VIEW PACKAGING</span>
              </a>
            </MagneticButton>
          </div>

          <div className="hero-reveal flex flex-wrap items-center gap-gutter-lg pt-gutter-md border-t border-outline-variant/60 max-w-md">
            <div className="flex flex-col">
              <span className="font-label text-label-sm uppercase text-metallic-gold">
                Composition
              </span>
              <span className="font-body text-body-md text-ivory">100% Arabica</span>
            </div>
            <div className="w-[1px] h-8 bg-outline-variant" />
            <div className="flex flex-col">
              <span className="font-label text-label-sm uppercase text-metallic-gold">
                Roast Profile
              </span>
              <span className="font-body text-body-md text-ivory">Medium Roast</span>
            </div>
            <div className="w-[1px] h-8 bg-outline-variant" />
            <div className="flex flex-col">
              <span className="font-label text-label-sm uppercase text-metallic-gold">Format</span>
              <span className="font-body text-body-md text-ivory">Whole Beans</span>
            </div>
          </div>
        </div>

        {/* Right: Featured Front & Back HAYGOLD Pouch Showcase */}
        <div className="lg:col-span-6 hero-reveal">
          <div className="group relative w-full aspect-[3/2] rounded-md border border-metallic-gold/45 bg-rich-black overflow-hidden shadow-2xl">
            <img
              src={HAYGOLD_IMAGES.heroFrontBack}
              alt="HAYGOLD 100% Arabica Medium Roast Coffee Packaging Front and Back"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center transition-transform duration-editorial-reveal group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/35 via-transparent to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
