import { useEffect, useState } from 'react';
import { CONTACT_INFO, HAYGOLD_IMAGES, NAV_ITEMS } from '../data/haygoldData';

export function Header() {
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      setScrollPct(pct);
      setScrolled(scrollTop > 40);

      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 160) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      {/* Top Scroll Progress Bar */}
      <div aria-hidden="true" className="fixed top-0 left-0 right-0 h-1 z-50 bg-rich-black">
        <div
          className="h-full bg-metallic-gold transition-[width] duration-150"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* Sticky Navigation Bar */}
      <header
        id="site-header"
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-surface-enter border-b ${
          scrolled
            ? 'bg-obsidian/90 border-outline-variant backdrop-blur-sm'
            : 'bg-obsidian/80 border-transparent'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin h-16 flex lg:grid lg:grid-cols-12 items-center justify-between gap-gutter-md">
          {/* Desktop Left Navigation */}
          <nav
            aria-label="Primary navigation left"
            className="hidden lg:flex lg:col-span-5 items-center gap-gutter-xl"
          >
            {NAV_ITEMS.slice(0, 3).map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`font-label text-label-sm uppercase tracking-widest transition-colors duration-state-change hover:text-champagne-gold whitespace-nowrap shrink-0 ${
                    isActive ? 'text-champagne-gold' : 'text-on-surface-variant'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Centered Brand Logo (Left on mobile, Centered on desktop) */}
          <div className="lg:col-span-2 flex items-center lg:justify-center">
            <a
              href="#home"
              className="flex items-center gap-gutter-sm group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold rounded-sm shrink-0"
            >
              <span className="w-11 h-11 rounded-full bg-[#F7F2E8] border border-metallic-gold flex items-center justify-center overflow-hidden shadow-md transition-transform duration-state-change group-hover:scale-105 shrink-0">
                <img
                  src={HAYGOLD_IMAGES.logo}
                  alt="HAYGOLD Coffee Beans Crest Logo"
                  className="w-full h-full object-contain scale-[1.24]"
                />
              </span>
              <div className="flex flex-col lg:hidden xl:flex">
                <span className="font-headline text-title-lg tracking-widest text-ivory group-hover:text-champagne-gold transition-colors duration-state-change whitespace-nowrap leading-none">
                  HAYGOLD
                </span>
                <span className="font-label text-[10px] uppercase tracking-[0.22em] text-metallic-gold mt-1 whitespace-nowrap">
                  100% Arabica
                </span>
              </div>
            </a>
          </div>

          {/* Desktop Right Navigation & Header Actions */}
          <div className="lg:col-span-5 flex items-center justify-end gap-gutter-lg shrink-0">
            <nav
              aria-label="Primary navigation right"
              className="hidden lg:flex items-center gap-gutter-xl mr-gutter-xs"
            >
              {NAV_ITEMS.slice(3).map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`font-label text-label-sm uppercase tracking-widest transition-colors duration-state-change hover:text-champagne-gold whitespace-nowrap shrink-0 ${
                      isActive ? 'text-champagne-gold' : 'text-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <a
              href="#contact"
              className="hidden sm:inline-flex items-center gap-gutter-sm border border-metallic-gold text-champagne-gold px-gutter-lg py-gutter-sm rounded-sm font-label text-label-sm uppercase tracking-widest transition-colors duration-state-change hover:bg-primary hover:text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                chat
              </span>
              <span>Enquire</span>
            </a>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu-drawer"
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm border border-outline-variant text-ivory hover:border-metallic-gold hover:text-champagne-gold transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-50 bg-obsidian/95 flex flex-col justify-between p-gutter-xl lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-10 h-10 rounded-full bg-[#F7F2E8] border border-metallic-gold flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={HAYGOLD_IMAGES.logo}
                  alt="HAYGOLD Crest"
                  className="w-full h-full object-contain scale-[1.24]"
                />
              </span>
              <span className="font-headline text-headline-md tracking-widest text-ivory">
                HAYGOLD
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-rich-black text-ivory hover:border-metallic-gold hover:text-champagne-gold"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-lg my-auto">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className="font-headline text-headline-lg-mobile text-ivory hover:text-champagne-gold transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="border-t border-outline-variant pt-gutter-lg flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-metallic-gold">
              {CONTACT_INFO.location}
            </span>
            <a
              href={`tel:${CONTACT_INFO.phoneRaw}`}
              className="font-body text-body-md text-on-surface-variant tabular-nums"
            >
              {CONTACT_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
