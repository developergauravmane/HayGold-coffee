import { useEffect } from 'react';
import {
  buildWhatsappUrl,
  CONTACT_INFO,
  getPackagingImage,
  HAYGOLD_IMAGES,
  type GalleryItem,
  type PackagingSize,
} from '../data/haygoldData';

interface ModalsProps {
  selectedSize: PackagingSize;
  lightboxItem: GalleryItem | null;
  onCloseLightbox: () => void;
  isProductModalOpen: boolean;
  onCloseProductModal: () => void;
}

export function Modals({
  selectedSize,
  lightboxItem,
  onCloseLightbox,
  isProductModalOpen,
  onCloseProductModal,
}: ModalsProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseLightbox();
        onCloseProductModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCloseLightbox, onCloseProductModal]);

  return (
    <>
      {/* Lightbox Modal for Gallery */}
      {lightboxItem && (
        <div
          id="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseLightbox();
          }}
          className="fixed inset-0 z-50 bg-obsidian/95 flex items-center justify-center p-gutter-lg"
        >
          <button
            type="button"
            onClick={onCloseLightbox}
            aria-label="Close image preview"
            className="absolute top-6 right-6 w-11 h-11 rounded-full border border-outline-variant bg-rich-black text-ivory flex items-center justify-center hover:border-metallic-gold hover:text-champagne-gold"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
          <div className="max-w-4xl w-full flex flex-col items-center gap-gutter-md">
            <img
              src={lightboxItem.src}
              alt={lightboxItem.caption}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto rounded border border-outline-variant object-contain"
            />
            <p className="font-headline text-title-lg text-champagne-gold text-center">
              {lightboxItem.caption}
            </p>
          </div>
        </div>
      )}

      {/* Product Detail View Modal (Tasting Notes & Origin) */}
      {isProductModalOpen && (
        <div
          id="product-detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseProductModal();
          }}
          className="fixed inset-0 z-50 bg-obsidian/95 flex items-center justify-center p-gutter-md sm:p-gutter-xl overflow-y-auto"
        >
          <div className="relative max-w-5xl w-full bg-rich-black border border-metallic-gold/70 rounded-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 my-auto">
            <button
              type="button"
              onClick={onCloseProductModal}
              aria-label="Close product detail view"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full border border-outline-variant bg-obsidian text-ivory flex items-center justify-center hover:border-metallic-gold hover:text-champagne-gold"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>

            {/* Left: Product Visual & Crest */}
            <div className="lg:col-span-5 bg-obsidian p-gutter-xl flex flex-col justify-between gap-gutter-lg border-b lg:border-b-0 lg:border-r border-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-9 h-9 rounded-full bg-[#F7F2E8] border border-metallic-gold flex items-center justify-center overflow-hidden shrink-0">
                  <img
                    src={HAYGOLD_IMAGES.logo}
                    alt="HAYGOLD Crest"
                    className="w-full h-full object-contain scale-[1.24]"
                  />
                </span>
                <span className="font-label text-label-sm uppercase text-champagne-gold tracking-widest">
                  HAYGOLD · PRODUCT DOSSIER
                </span>
              </div>
              <img
                src={getPackagingImage(selectedSize)}
                alt={`HAYGOLD ${selectedSize === 'custom' ? '1kg+' : selectedSize} 100% Arabica Medium Roast Whole Coffee Beans`}
                referrerPolicy="no-referrer"
                className="w-full h-auto aspect-square rounded border border-outline-variant object-cover"
              />
              <div className="grid grid-cols-3 gap-gutter-xs border-t border-outline-variant pt-gutter-md text-center">
                <div>
                  <span className="block font-label text-label-sm uppercase text-outline">
                    Variety
                  </span>
                  <span className="font-body text-body-md text-ivory">100% Arabica</span>
                </div>
                <div>
                  <span className="block font-label text-label-sm uppercase text-outline">
                    Roast
                  </span>
                  <span className="font-body text-body-md text-ivory">Medium</span>
                </div>
                <div>
                  <span className="block font-label text-label-sm uppercase text-outline">
                    Form
                  </span>
                  <span className="font-body text-body-md text-ivory">Whole Beans</span>
                </div>
              </div>
            </div>

            {/* Right: Tasting Notes, Origin & Actions */}
            <div className="lg:col-span-7 p-gutter-xl flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm uppercase text-metallic-gold tracking-widest">
                  TASTING NOTES &amp; ORIGIN
                </span>
                <h3
                  id="product-detail-title"
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-ivory"
                >
                  HAYGOLD 100% Arabica Whole Beans
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Crafted for clarity, aromatic warmth, and a balanced cup. Whole beans keep
                  delicate aromatics sealed until you grind.
                </p>
              </div>

              {/* Tasting & Sensory Profile */}
              <div className="bg-obsidian border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm uppercase text-champagne-gold tracking-widest">
                  Tasting &amp; Sensory Profile
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-outline">Aroma</span>
                    <span className="font-body text-body-md text-ivory">
                      Roasted Warmth &amp; Clarity
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-outline">Body</span>
                    <span className="font-body text-body-md text-ivory">
                      Balanced &amp; Velvety
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-outline">Finish</span>
                    <span className="font-body text-body-md text-ivory">Smooth &amp; Rounded</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-gutter-md pt-gutter-xs border-t border-outline-variant">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Roast Depth
                    </span>
                    <div className="w-full h-1.5 bg-rich-black rounded-full overflow-hidden">
                      <div className="w-3/5 h-full bg-metallic-gold" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Body Balance
                    </span>
                    <div className="w-full h-1.5 bg-rich-black rounded-full overflow-hidden">
                      <div className="w-4/5 h-full bg-metallic-gold" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Smoothness
                    </span>
                    <div className="w-full h-1.5 bg-rich-black rounded-full overflow-hidden">
                      <div className="w-4/5 h-full bg-champagne-gold" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Origin & Provenance */}
              <div className="bg-obsidian border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-champagne-gold tracking-widest">
                  Origin &amp; Provenance
                </span>
                <p className="font-body text-body-md text-ivory">
                  Curated 100% Arabica Selection · Dispatched from {CONTACT_INFO.location}
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  Current batch and single-lot origin details are shared directly by{' '}
                  {CONTACT_INFO.person} upon enquiry. Available in 200g, 500g, 1kg, and custom bulk
                  quantities (&gt; 1kg).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-md">
                <a
                  href={buildWhatsappUrl(
                    'Hello HAYGOLD, I would like to know more about the origin and tasting profile of your 100% Arabica Coffee Beans.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest hover:bg-champagne-gold transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    chat
                  </span>
                  <span>ASK ABOUT ORIGIN ON WHATSAPP</span>
                </a>
                <a
                  href={`tel:${CONTACT_INFO.phoneRaw}`}
                  className="inline-flex items-center gap-gutter-sm border border-metallic-gold text-champagne-gold px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest hover:bg-primary-container transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    call
                  </span>
                  <span>CALL NOW</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
