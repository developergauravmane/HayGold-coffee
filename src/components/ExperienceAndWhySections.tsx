import { HAYGOLD_IMAGES, WHY_PILLARS } from '../data/haygoldData';

export function ExperienceAndWhySections() {
  return (
    <>
      <div className="hg-gold-rule relative z-20" />

      {/* 4. CINEMATIC EDITORIAL STORY & BRAND EXPERIENCE */}
      <section id="experience" className="relative z-20 py-section-lg bg-rich-black/78 overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin flex flex-col gap-gutter-lg">
          {/* Editorial Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg reveal-section">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-lg text-metallic-gold uppercase tracking-widest">
                EDITORIAL STORY &amp; BRAND EXPERIENCE
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-display-md text-ivory text-balance">
                A Sensory Ritual in Gold &amp; Espresso
              </h2>
            </div>
            <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty">
              From the first crack of freshly ground whole beans to the warm crema of a slow pour,
              every stage is designed to be savored.
            </p>
          </div>

          {/* Editorial Campaign Spread (Manifesto + Layered Imagery) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center bg-obsidian/92 border border-outline-variant rounded-md p-gutter-xl reveal-section">
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <span className="font-label text-label-sm uppercase text-metallic-gold tracking-widest">
                THE HAYGOLD MANIFESTO
              </span>
              <blockquote className="font-headline text-headline-lg-mobile md:text-headline-lg text-ivory leading-tight text-balance">
                &ldquo;Crafted in shadow and gold. Poured for unhurried rituals.&rdquo;
              </blockquote>
              <div className="w-16 h-1 bg-metallic-gold" />
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Every HAYGOLD pouch holds 100% Arabica whole beans roasted to a disciplined medium
                profile—honoring clarity, natural sweetness, and lingering aroma without distraction.
              </p>
              <div className="grid grid-cols-3 gap-gutter-sm border-t border-outline-variant pt-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-champagne-gold">
                    01 · Bean
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">100% Arabica</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-champagne-gold">
                    02 · Roast
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    Medium Profile
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-champagne-gold">
                    03 · Form
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">Whole Beans</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-stretch">
              <div className="sm:col-span-6 relative overflow-hidden rounded border border-outline-variant bg-rich-black">
                <img
                  src={HAYGOLD_IMAGES.galleryLifestyle}
                  alt="Matte black espresso cup beside whole roasted coffee beans on dark stone"
                  referrerPolicy="no-referrer"
                  className="w-full h-64 sm:h-72 object-cover transition-transform duration-editorial-reveal hover:scale-105"
                />
              </div>
              <div className="sm:col-span-6 relative overflow-hidden rounded border border-outline-variant bg-rich-black">
                <img
                  src={HAYGOLD_IMAGES.experienceBeans}
                  alt="Macro studio view of medium-roast 100% Arabica whole coffee beans on dark obsidian stone"
                  className="w-full h-64 sm:h-72 object-cover transition-transform duration-editorial-reveal hover:scale-105"
                />
              </div>
              <div className="sm:col-span-12 bg-dark-espresso border border-metallic-gold/50 rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-champagne-gold tracking-widest">
                  SENSORY NOTE
                </span>
                <p className="font-body text-body-md text-on-surface-variant">
                  Whole-bean preservation keeps volatile aromatics intact until the moment you
                  grind.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      <div className="hg-gold-rule relative z-20" />

      {/* 5. WHY HAYGOLD SECTION */}
      <section id="why-haygold" className="relative z-20 py-section-lg bg-obsidian/92">
        <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col items-center text-center gap-gutter-sm max-w-2xl mx-auto reveal-section">
            <span className="font-label text-label-lg text-metallic-gold uppercase tracking-widest">
              WHY HAYGOLD
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-display-md text-ivory text-balance">
              Pure Focus. Zero Compromise.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {WHY_PILLARS.map((pillar) => (
              <article
                key={pillar.kicker}
                className="bg-rich-black border border-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-md h-full hover:border-metallic-gold transition-colors duration-state-change reveal-section"
              >
                <span
                  className="material-symbols-outlined text-headline-lg text-metallic-gold"
                  aria-hidden="true"
                >
                  {pillar.icon}
                </span>
                <header className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-metallic-gold uppercase">
                    {pillar.kicker}
                  </span>
                  <h3 className="font-headline text-headline-md text-ivory">{pillar.title}</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
