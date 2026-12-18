import { buildWhatsappUrl, CONTACT_INFO, HAYGOLD_IMAGES, NAV_ITEMS } from '../data/haygoldData';

export function Footer() {
  return (
    <footer className="relative z-20 bg-obsidian border-t border-outline-variant py-section-sm">
      <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin flex flex-col gap-gutter-lg">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
          <div className="md:col-span-5 flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <span className="w-11 h-11 rounded-full bg-[#F7F2E8] border border-metallic-gold flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={HAYGOLD_IMAGES.logo}
                  alt="HAYGOLD Coffee Beans Crest Logo"
                  className="w-full h-full object-contain scale-[1.24]"
                />
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-headline-md tracking-widest text-ivory leading-none">
                  HAYGOLD
                </span>
                <span className="font-label text-[10px] uppercase tracking-[0.22em] text-metallic-gold mt-1">
                  Coffee Beans
                </span>
              </div>
            </div>
            <p className="font-body text-body-md text-on-surface-variant max-w-sm">
              100% Arabica Medium Roast Whole Coffee Beans, presented in 200g, 500g, 1kg, and custom
              bulk quantities.
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-metallic-gold mb-gutter-xs">
              Navigation
            </span>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="font-body text-body-md text-on-surface-variant hover:text-champagne-gold"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="md:col-span-4 flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-metallic-gold mb-gutter-xs">
              Contact
            </span>
            <span className="font-body text-body-md text-ivory">{CONTACT_INFO.person}</span>
            <a
              href={buildWhatsappUrl(
                'Hello HAYGOLD, I am interested in your 100% Arabica Coffee Beans.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-body-md text-champagne-gold hover:underline tabular-nums"
            >
              WhatsApp: {CONTACT_INFO.phoneDisplay}
            </a>
            <span className="font-body text-body-md text-on-surface-variant">
              {CONTACT_INFO.location}
            </span>
          </div>
        </div>

        <div className="hg-gold-rule" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-center sm:text-left">
          <span className="font-label text-label-sm uppercase tracking-widest text-metallic-gold">
            HAYGOLD COFFEE BEANS — THE ART OF A REFINED COFFEE EXPERIENCE.
          </span>
          <span className="font-body text-body-md text-outline">
            &copy; 2026 HAYGOLD Coffee Beans. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
