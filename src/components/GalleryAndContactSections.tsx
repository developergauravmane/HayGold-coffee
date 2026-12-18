import { useRef, useState, type FormEvent } from 'react';
import {
  buildWhatsappUrl,
  CONTACT_INFO,
  GALLERY_ITEMS,
  type GalleryItem,
  type PackagingSize,
} from '../data/haygoldData';

interface GalleryAndContactSectionsProps {
  selectedSize: PackagingSize;
  customQuantity: string;
  onSelectSize: (size: PackagingSize) => void;
  onCustomQuantityChange: (val: string) => void;
  onOpenLightbox: (item: GalleryItem) => void;
}

interface FormFeedbackState {
  message: string;
  isError: boolean;
  whatsappLink?: string;
}

export function GalleryAndContactSections({
  selectedSize,
  customQuantity,
  onSelectSize,
  onCustomQuantityChange,
  onOpenLightbox,
}: GalleryAndContactSectionsProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [feedback, setFeedback] = useState<FormFeedbackState | null>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  const handleCopyPhone = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CONTACT_INFO.phoneDisplay).catch(() => {});
    }
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 2000);
  };

  const buildValidatedEnquiry = (): { fullMessage: string; sizeText: string } | null => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedCustom = customQuantity.trim();
    const trimmedNote = note.trim();

    if (!trimmedName || !trimmedPhone) {
      setFeedback({
        message: 'Please enter your name and phone number before sending your enquiry.',
        isError: true,
      });
      return null;
    }

    if (selectedSize === 'custom' && !trimmedCustom) {
      setFeedback({
        message:
          'Please enter your required quantity above 1kg (for example: 2kg, 5kg, 10kg).',
        isError: true,
      });
      customInputRef.current?.focus();
      return null;
    }

    const sizeText =
      selectedSize === 'custom' ? `${trimmedCustom} custom quantity` : `${selectedSize} packaging`;
    let fullMessage = `Hello HAYGOLD, my name is ${trimmedName} (${trimmedPhone}). I am interested in your 100% Arabica Coffee Beans (${sizeText}).`;
    if (trimmedNote) {
      fullMessage += ` Message: ${trimmedNote}`;
    }

    return { fullMessage, sizeText };
  };

  const handleSubmitWhatsApp = (e: FormEvent) => {
    e.preventDefault();
    const data = buildValidatedEnquiry();
    if (!data) return;

    const url = buildWhatsappUrl(data.fullMessage);
    setFeedback({
      message: `Prepared your ${data.sizeText} WhatsApp enquiry. Click below if WhatsApp did not open automatically.`,
      isError: false,
      whatsappLink: url,
    });

    // Programmatic anchor navigation avoids window.open popup blocks inside sandboxes
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const handleSendSms = () => {
    const data = buildValidatedEnquiry();
    if (!data) return;

    const smsUrl = `sms:${CONTACT_INFO.phoneRaw}?body=${encodeURIComponent(data.fullMessage)}`;
    setFeedback({
      message: `Opening SMS with your prefilled ${data.sizeText} enquiry...`,
      isError: false,
    });
    window.location.href = smsUrl;
  };

  const handleCopyEnquiry = () => {
    const data = buildValidatedEnquiry();
    if (!data) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(data.fullMessage).catch(() => {});
    }
    setFeedback({
      message:
        'Enquiry copied to clipboard. You can paste it in WhatsApp, SMS, or any message app.',
      isError: false,
    });
  };

  return (
    <>
      <div className="hg-gold-rule relative z-20" />

      {/* 7. PREMIUM IMAGE GALLERY + LIGHTBOX */}
      <section id="gallery" className="relative z-20 py-section-lg bg-obsidian">
        <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg reveal-section">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-metallic-gold uppercase tracking-widest">
                EDITORIAL GALLERY
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-display-md text-ivory text-balance">
                Studies in Roast, Gold &amp; Shadow
              </h2>
            </div>
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Click any frame to inspect
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {GALLERY_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLightbox(item)}
                className="group relative overflow-hidden rounded border border-outline-variant bg-rich-black text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold reveal-section"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-60 object-cover transition-transform duration-editorial-reveal group-hover:scale-105"
                />
                <div className="p-gutter-md border-t border-outline-variant flex items-center justify-between">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    {item.label}
                  </span>
                  <span
                    className="material-symbols-outlined text-metallic-gold text-body-md"
                    aria-hidden="true"
                  >
                    open_in_full
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="hg-gold-rule relative z-20" />

      {/* 8. CONTACT AND WHATSAPP ENQUIRY */}
      <section id="contact" className="relative z-20 py-section-lg bg-rich-black">
        <div className="max-w-[1280px] mx-auto px-gutter-lg md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left: Contact Details */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-lg text-metallic-gold uppercase tracking-widest">
                  DIRECT CONCIERGE
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-display-md text-ivory text-balance">
                  Enquire Directly With HAYGOLD
                </h2>
              </div>

              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                Every HAYGOLD enquiry is handled personally—reach us via WhatsApp, direct phone
                call, or SMS. Select your preferred packaging size or enter a custom quantity above
                1kg.
              </p>

              <div className="flex flex-col gap-gutter-md border-t border-outline-variant pt-gutter-lg">
                <div className="flex items-start gap-gutter-md">
                  <span
                    className="material-symbols-outlined text-metallic-gold text-title-lg mt-0.5"
                    aria-hidden="true"
                  >
                    person
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm uppercase text-outline">
                      Contact Person
                    </span>
                    <span className="font-title text-title-lg text-ivory">
                      {CONTACT_INFO.person}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-gutter-md">
                  <span
                    className="material-symbols-outlined text-metallic-gold text-title-lg mt-0.5"
                    aria-hidden="true"
                  >
                    call
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-outline">
                      Phone, SMS &amp; WhatsApp
                    </span>
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <a
                        href={`tel:${CONTACT_INFO.phoneRaw}`}
                        className="font-title text-title-lg text-champagne-gold hover:underline tabular-nums"
                      >
                        {CONTACT_INFO.phoneDisplay}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-sm border border-outline-variant font-label text-label-sm uppercase text-on-surface-variant hover:border-metallic-gold hover:text-champagne-gold transition-colors duration-state-change"
                      >
                        <span
                          className="material-symbols-outlined text-body-md"
                          aria-hidden="true"
                        >
                          content_copy
                        </span>
                        <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-gutter-md">
                  <span
                    className="material-symbols-outlined text-metallic-gold text-title-lg mt-0.5"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm uppercase text-outline">
                      Location
                    </span>
                    <span className="font-title text-title-lg text-ivory">
                      {CONTACT_INFO.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-gutter-sm pt-gutter-sm">
                <a
                  href={buildWhatsappUrl(
                    'Hello HAYGOLD, I am interested in your 100% Arabica Coffee Beans. Please share more details.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest hover:bg-champagne-gold transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    chat
                  </span>
                  <span>WHATSAPP</span>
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

                <a
                  href={`sms:${CONTACT_INFO.phoneRaw}`}
                  className="inline-flex items-center gap-gutter-sm border border-outline-variant text-ivory px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest hover:border-metallic-gold hover:text-champagne-gold transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    sms
                  </span>
                  <span>SMS</span>
                </a>
              </div>
            </div>

            {/* Right: Multi-Channel Enquiry Form */}
            <div className="lg:col-span-7 bg-obsidian border border-outline-variant rounded-md p-gutter-xl">
              <form
                onSubmit={handleSubmitWhatsApp}
                className="flex flex-col gap-gutter-lg"
                noValidate
              >
                <div className="border-b border-outline-variant pb-gutter-md">
                  <h3 className="font-headline text-headline-md text-ivory">Send an Enquiry</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Complete the details below to enquire via WhatsApp, SMS, or copy your formatted
                    enquiry.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
                  <label className="flex flex-col gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Your Name *
                    </span>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full bg-rich-black border border-outline-variant rounded-sm px-gutter-md py-gutter-md font-body text-body-md text-ivory placeholder:text-outline focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Phone Number *
                    </span>
                    <div className="relative flex items-center">
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined absolute left-3 text-metallic-gold text-title-lg"
                      >
                        call
                      </span>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        required
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-rich-black border border-outline-variant rounded-sm pl-11 pr-gutter-md py-gutter-md font-body text-body-md text-ivory placeholder:text-outline focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold focus:outline-none"
                      />
                    </div>
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Selected Packaging Size
                  </span>
                  <select
                    id="enquiry-size"
                    value={selectedSize}
                    onChange={(e) => onSelectSize(e.target.value as PackagingSize)}
                    className="w-full bg-rich-black border border-outline-variant rounded-sm px-gutter-md py-gutter-md font-body text-body-md text-ivory focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold focus:outline-none"
                  >
                    <option value="200g">200g — 100% Arabica Whole Beans</option>
                    <option value="500g">500g — 100% Arabica Whole Beans</option>
                    <option value="1kg">1kg — 100% Arabica Whole Beans</option>
                    <option value="custom">More than 1kg — Custom Bulk Quantity</option>
                  </select>
                </label>

                {selectedSize === 'custom' && (
                  <div className="flex flex-col gap-gutter-sm">
                    <label
                      htmlFor="enquiry-custom-size"
                      className="font-label text-label-sm uppercase text-champagne-gold"
                    >
                      Enter Custom Quantity (More than 1kg) *
                    </label>
                    <input
                      ref={customInputRef}
                      id="enquiry-custom-size"
                      type="text"
                      value={customQuantity}
                      onChange={(e) => onCustomQuantityChange(e.target.value)}
                      placeholder="Enter exact weight or quantity (e.g. 2kg, 5kg, 10kg)"
                      className="w-full bg-rich-black border border-metallic-gold/70 rounded-sm px-gutter-md py-gutter-md font-body text-body-md text-ivory placeholder:text-outline focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold focus:outline-none"
                    />
                  </div>
                )}

                <label className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Message
                  </span>
                  <textarea
                    id="enquiry-message"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Share your requirements or questions..."
                    className="w-full bg-rich-black border border-outline-variant rounded-sm px-gutter-md py-gutter-md font-body text-body-md text-ivory placeholder:text-outline focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold focus:outline-none"
                  />
                </label>

                {feedback && (
                  <div
                    role="alert"
                    className={`text-body-md px-gutter-md py-gutter-sm rounded-sm border flex flex-col gap-gutter-xs ${
                      feedback.isError
                        ? 'border-error text-error bg-on-error/40'
                        : 'border-metallic-gold text-champagne-gold bg-primary-container/40'
                    }`}
                  >
                    <span>{feedback.message}</span>
                    {feedback.whatsappLink && (
                      <a
                        href={feedback.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm uppercase underline text-ivory hover:text-champagne-gold self-start"
                      >
                        Open WhatsApp Chat
                      </a>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-md">
                  <button
                    type="submit"
                    className="sm:col-span-6 inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change hover:bg-champagne-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      send
                    </span>
                    <span>ENQUIRE ON WHATSAPP</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendSms}
                    className="sm:col-span-3 inline-flex items-center justify-center gap-gutter-sm border border-metallic-gold text-champagne-gold px-gutter-md py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      sms
                    </span>
                    <span>SMS</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyEnquiry}
                    className="sm:col-span-3 inline-flex items-center justify-center gap-gutter-sm border border-outline-variant text-ivory px-gutter-md py-gutter-md rounded-sm font-label text-label-lg uppercase tracking-widest transition-colors duration-state-change hover:border-metallic-gold hover:text-champagne-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      content_copy
                    </span>
                    <span>COPY</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
