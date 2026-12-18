import { useState } from 'react';
import {
  buildWhatsappUrl,
  COFFEE_TAB_COPY,
  CONTACT_INFO,
  getPackagingImage,
  getResolvedSizeLabel,
  type CoffeeTabKey,
  type PackagingSize,
} from '../data/haygoldData';
import { MagneticButton } from './MagneticButton';

interface OurCoffeeSectionProps {
  selectedSize: PackagingSize;
  customQuantity: string;
  onSelectSize: (size: PackagingSize) => void;
  onCustomQuantityChange: (val: string) => void;
  onOpenProductDetail: () => void;
}

const SIZE_OPTIONS: Array<{ value: PackagingSize; title: string; subtitle: string }> = [
  { value: '200g', title: '200g', subtitle: 'Personal' },
  { value: '500g', title: '500g', subtitle: 'Signature' },
  { value: '1kg', title: '1kg', subtitle: 'Reserve' },
  { value: 'custom', title: '> 1kg', subtitle: 'Custom' },
];

export function OurCoffeeSection({
  selectedSize,
  customQuantity,
  onSelectSize,
  onCustomQuantityChange,
  onOpenProductDetail,
}: OurCoffeeSectionProps) {
  const [activeTab, setActiveTab] = useState<CoffeeTabKey>('arabica');

  const sizeLabel = getResolvedSizeLabel(selectedSize, customQuantity);
  const previewMessage = `Hello HAYGOLD, I am interested in your 100% Arabica Coffee Beans (${sizeLabel}). Please share more details.`;
  const whatsappHref = buildWhatsappUrl(previewMessage);

  const selectedReadout =
    selectedSize === 'custom'
      ? customQuantity.trim()
        ? `${customQuantity.trim()} Selected`
        : '> 1kg Custom'
      : `${selectedSize} Selected`;

  return (
    <section id="our-coffee" className="relative z-20 py-section-lg bg-rich-black/82">
      <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Left: Size-Matched Full-Frame Studio Product Photography */}
          <div className="lg:col-span-6 reveal-section flex">
            <div className="group relative w-full aspect-square lg:aspect-auto lg:h-full lg:min-h-[520px] bg-obsidian border border-outline-variant rounded-md overflow-hidden">
              <img
                key={selectedSize}
                src={getPackagingImage(selectedSize)}
                alt={`HAYGOLD ${selectedSize === 'custom' ? '1kg+ Custom' : selectedSize} 100% Arabica Medium Roast Whole Coffee Beans Packaging`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-transform duration-editorial-reveal group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/45 via-transparent to-transparent"
              />
            </div>
          </div>

          {/* Right: Product Details & Interactive Size Selector */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg reveal-section">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-metallic-gold uppercase tracking-widest">
                THE SIGNATURE COLLECTION
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-display-md text-ivory text-balance">
                HAYGOLD 100% Arabica Coffee Beans
              </h2>
            </div>

            <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
              Crafted for clarity, aroma, and a balanced cup. Whole Arabica beans roasted to a
              refined medium profile to preserve natural sweetness and depth.
            </p>

            {/* Verified Product Specifications */}
            <div className="grid grid-cols-3 gap-gutter-md border-y border-outline-variant py-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-outline">Bean Variety</span>
                <span className="font-title text-title-lg text-ivory">100% Arabica</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-outline">Roast Level</span>
                <span className="font-title text-title-lg text-ivory">Medium Roast</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-outline">Form</span>
                <span className="font-title text-title-lg text-ivory">Whole Beans</span>
              </div>
            </div>

            {/* Interactive About Our Coffee Explorer */}
            <div className="bg-obsidian/95 border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <span className="font-label text-label-sm uppercase text-metallic-gold tracking-widest">
                  About Our Coffee
                </span>
                <div
                  className="flex flex-wrap items-center gap-gutter-xs"
                  role="tablist"
                  aria-label="About our coffee details"
                >
                  {(Object.keys(COFFEE_TAB_COPY) as CoffeeTabKey[]).map((key) => {
                    const active = activeTab === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(key)}
                        className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm uppercase border transition-colors duration-state-change whitespace-nowrap ${
                          active
                            ? 'bg-dark-espresso text-champagne-gold border-metallic-gold'
                            : 'bg-transparent text-on-surface-variant border-outline-variant hover:border-metallic-gold'
                        }`}
                      >
                        {COFFEE_TAB_COPY[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {COFFEE_TAB_COPY[activeTab].body}
              </p>
            </div>

            {/* Interactive Packaging Size Selector */}
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase text-on-surface-variant tracking-widest">
                  Select Packaging Size
                </span>
                <span className="font-label text-label-sm uppercase text-champagne-gold tabular-nums">
                  {selectedReadout}
                </span>
              </div>

              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md"
                role="radiogroup"
                aria-label="Select packaging size"
              >
                {SIZE_OPTIONS.map((opt) => {
                  const isMatch = selectedSize === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={isMatch}
                      onClick={() => onSelectSize(opt.value)}
                      className={`border rounded-sm py-gutter-md px-gutter-md flex flex-col items-center gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold ${
                        isMatch
                          ? 'bg-dark-espresso border-metallic-gold hover:border-champagne-gold'
                          : 'bg-obsidian/90 border-outline-variant hover:border-metallic-gold'
                      }`}
                    >
                      <span
                        className={`font-headline text-headline-md tabular-nums ${
                          isMatch ? 'text-champagne-gold' : 'text-ivory'
                        }`}
                      >
                        {opt.title}
                      </span>
                      <span
                        className={`font-label text-label-sm uppercase ${
                          isMatch ? 'text-metallic-gold' : 'text-outline'
                        }`}
                      >
                        {opt.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedSize === 'custom' && (
                <div className="bg-obsidian border border-metallic-gold/60 rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="coffee-custom-size-input"
                    className="font-label text-label-sm uppercase text-champagne-gold tracking-widest"
                  >
                    Enter Custom Quantity (More than 1kg)
                  </label>
                  <input
                    id="coffee-custom-size-input"
                    type="text"
                    value={customQuantity}
                    onChange={(e) => onCustomQuantityChange(e.target.value)}
                    placeholder="e.g. 2kg, 5kg, 10kg"
                    className="w-full bg-rich-black border border-outline-variant rounded-sm px-gutter-md py-gutter-sm font-body text-body-md text-ivory placeholder:text-outline focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Dynamic Enquiry Preview & Main Actions */}
            <div className="bg-obsidian/95 border border-outline-variant rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-metallic-gold">
                Enquiry Message Preview
              </span>
              <p className="font-body text-body-md text-on-surface-variant italic">
                &ldquo;{previewMessage}&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <MagneticButton strength={0.25} className="w-full sm:w-auto">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-xl py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change ease-state-change hover:bg-champagne-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    chat
                  </span>
                  <span>ENQUIRE ON WHATSAPP</span>
                </a>
              </MagneticButton>

              <a
                href={`tel:${CONTACT_INFO.phoneRaw}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm border border-metallic-gold text-champagne-gold px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  call
                </span>
                <span className="tabular-nums">CALL {CONTACT_INFO.phoneDisplay}</span>
              </a>

              <button
                type="button"
                onClick={onOpenProductDetail}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm border border-outline-variant text-ivory px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change hover:border-metallic-gold hover:text-champagne-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  menu_book
                </span>
                <span>TASTING &amp; ORIGIN</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
