import { useEffect, useRef, useState } from 'react';
import { STORY_CHAPTERS } from '../data/haygoldData';

export function StorySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const chapterRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    chapterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIndex(idx);
            }
          });
        },
        { rootMargin: '-38% 0px -42% 0px', threshold: 0.1 },
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  const activeChapter = STORY_CHAPTERS[activeIndex] ?? STORY_CHAPTERS[0];
  const progressHeightPct = ((activeIndex + 1) / STORY_CHAPTERS.length) * 100;

  return (
    <section id="our-story" className="relative z-20 py-section-lg bg-obsidian/72">
      <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin flex flex-col gap-gutter-lg">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end reveal-section">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <span className="font-label text-label-lg text-metallic-gold uppercase tracking-widest">
              BRAND NARRATIVE · SCROLL STORYTELLING
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-display-md text-ivory text-balance">
              BEYOND THE ORDINARY. INTO THE ART OF COFFEE.
            </h2>
          </div>
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <div className="w-16 h-1 bg-metallic-gold" />
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              HAYGOLD was conceived around a quiet conviction: that a daily ritual deserves the
              poise, restraint, and sensory depth of fine craftsmanship.
            </p>
          </div>
        </div>

        {/* Interactive 3-Chapter Scroll Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Left: Interactive Narrative Chapters with Animated Golden Line */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-md relative pl-gutter-lg border-l border-outline-variant">
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 w-1 bg-metallic-gold transition-all duration-editorial-reveal"
              style={{ height: `${progressHeightPct}%` }}
            />

            {STORY_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-left border rounded p-gutter-lg flex flex-col gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold ${
                    isActive
                      ? 'bg-dark-espresso/95 border-metallic-gold'
                      : 'bg-rich-black/90 border-outline-variant hover:border-metallic-gold'
                  }`}
                >
                  <span
                    className={`font-label text-label-sm uppercase tracking-widest ${
                      isActive ? 'text-champagne-gold' : 'text-metallic-gold'
                    }`}
                  >
                    {chapter.eyebrow}
                  </span>
                  <h3 className="font-headline text-headline-md text-ivory">{chapter.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {chapter.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Cinematic Visual Stage */}
          <div className="lg:col-span-7 flex flex-col reveal-section">
            <div className="relative h-[340px] sm:h-[400px] lg:h-full lg:min-h-[440px] overflow-hidden rounded-md border border-outline-variant bg-rich-black/90">
              <img
                key={activeChapter.id}
                src={activeChapter.image}
                alt={activeChapter.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-gutter-md left-gutter-md right-gutter-md flex items-center justify-between bg-obsidian/85 border border-outline-variant/80 rounded-sm px-gutter-md py-gutter-sm">
                <span className="font-label text-label-sm uppercase text-champagne-gold tracking-widest">
                  {activeChapter.tag}
                </span>
                <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                  0{activeIndex + 1} / 0{STORY_CHAPTERS.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
