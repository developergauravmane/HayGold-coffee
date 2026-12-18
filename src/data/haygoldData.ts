export type PackagingSize = '200g' | '500g' | '1kg' | 'custom';

export interface StoryChapter {
  id: number;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  tag: string;
}

export interface GalleryItem {
  id: string;
  label: string;
  caption: string;
  src: string;
  alt: string;
}

export const PACKAGING_IMAGES: Record<'200g' | '500g' | '1kg', string> = {
  '200g': '/assets/aistudio/coffe_200gm_c11b1713.png',
  '500g': '/assets/aistudio/500_gm_coffe_42631a9b.jpeg',
  '1kg': '/assets/aistudio/1_kg_Coffe_a4b5cb10.jpeg',
};

export function getPackagingImage(size: PackagingSize): string {
  if (size === 'custom') return PACKAGING_IMAGES['1kg'];
  return PACKAGING_IMAGES[size];
}

export const HAYGOLD_IMAGES = {
  logo: '/assets/aistudio/logo_5e19c14a.png',
  heroFrontBack: '/assets/aistudio/WhatsApp_Image_2026-12-18_at_22.15.19_455dc754.jpeg',
  heroBeans: '/src/assets/images/experience_arabica_beans_1797589223624.jpg',
  pouchMain: PACKAGING_IMAGES['500g'],
  storyMacroBeans: '/src/assets/images/roasted_beans_texture_1797589574803.jpg',
  experiencePouring: '/src/assets/images/espresso_pouring_ritual_1797589571493.jpg',
  experienceBrewing: '/src/assets/images/coffee_brewing_steam_1797589574652.jpg',
  galleryLifestyle: '/src/assets/images/espresso_lifestyle_stone_1797589575233.jpg',
  galleryBeansTexture: '/src/assets/images/roasted_beans_texture_1797589574803.jpg',
  experienceBeans: '/src/assets/images/experience_arabica_beans_1797589223624.jpg',
} as const;

export const CONTACT_INFO = {
  person: 'Jeevan Kasabe',
  phoneDisplay: '+91 7719059585',
  phoneRaw: '+917719059585',
  whatsappNumber: '917719059585',
  location: 'Pune, Maharashtra, India',
} as const;

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'our-coffee', label: 'Our Coffee' },
  { id: 'our-story', label: 'Our Story' },
  { id: 'experience', label: 'Experience' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
] as const;

export const COFFEE_TAB_COPY = {
  arabica: {
    label: '100% Arabica',
    body: 'Pure 100% Arabica beans chosen for refined aromatic clarity, natural sweetness, and a smooth, rounded finish without harshness.',
  },
  roast: {
    label: 'Medium Roast',
    body: 'A balanced Medium Roast profile that preserves delicate aromatics while developing warm caramel depth and a velvety body.',
  },
  beans: {
    label: 'Whole Beans',
    body: 'Sealed as Whole Beans in 200g, 500g, and 1kg pouches so every grind unlocks peak fragrance right before you brew.',
  },
  tasting: {
    label: 'Tasting & Origin',
    body: 'Tasting & Origin: Roasted warmth, velvety body, and a smooth finish. Dispatched from Pune, Maharashtra, India—current batch and origin details are shared directly on enquiry.',
  },
} as const;

export type CoffeeTabKey = keyof typeof COFFEE_TAB_COPY;

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 0,
    eyebrow: 'Chapter I · 100% Arabica',
    title: 'Poise in Every Bean',
    description:
      'Focusing exclusively on 100% Arabica whole beans strips away unnecessary noise—honoring natural sweetness, clarity, and aromatic depth.',
    image: HAYGOLD_IMAGES.storyMacroBeans,
    alt: 'Macro view of roasted 100% Arabica whole coffee beans in warm golden studio light',
    tag: 'CHAPTER I · THE BEAN',
  },
  {
    id: 1,
    eyebrow: 'Chapter II · Medium Roast',
    title: 'Measured Warmth & Balance',
    description:
      'A disciplined medium roast preserves the nuanced character of the bean—delivering velvety body without harshness or over-charring.',
    image: HAYGOLD_IMAGES.experienceBrewing,
    alt: 'Artisanal coffee brewing with warm amber golden light catching rising steam',
    tag: 'CHAPTER II · THE ROAST',
  },
  {
    id: 2,
    eyebrow: 'Chapter III · Whole Beans',
    title: 'An Unhurried Daily Ritual',
    description:
      'Sealed as whole beans in 200g, 500g, and 1kg pouches so every grind unlocks fresh aroma at the exact moment you brew.',
    image: HAYGOLD_IMAGES.experiencePouring,
    alt: 'Dark rich coffee pouring in a silky stream into a matte black ceramic cup',
    tag: 'CHAPTER III · THE RITUAL',
  },
];

export const WHY_PILLARS = [
  {
    icon: 'eco',
    kicker: '01 · VARIETY',
    title: '100% Arabica',
    description:
      'Exclusively 100% Arabica coffee beans selected for smoothness, clarity, and natural aromatic complexity.',
  },
  {
    icon: 'local_fire_department',
    kicker: '02 · PROFILE',
    title: 'Medium Roast',
    description:
      'A balanced medium roast that honors the bean’s character without harsh bitterness or over-charring.',
  },
  {
    icon: 'grain',
    kicker: '03 · FRESHNESS',
    title: 'Whole Beans',
    description:
      'Kept in whole-bean form so you can grind fresh to suit your preferred brewing ritual.',
  },
  {
    icon: 'inventory_2',
    kicker: '04 · FORMATS',
    title: 'Three Sizes',
    description:
      'Thoughtfully packed in 200g, 500g, and 1kg pouches for personal enjoyment or hospitality.',
  },
] as const;

export const PACKAGING_CARDS = [
  {
    size: '200g' as const,
    tag: 'WHOLE BEANS',
    imgClass: 'w-40',
    featured: false,
    description:
      'Ideal for personal daily rituals and discovering the Medium Roast 100% Arabica profile.',
  },
  {
    size: '500g' as const,
    tag: 'SIGNATURE PACK',
    imgClass: 'w-48',
    featured: true,
    description:
      'Our signature household format—balanced for sustained freshness and consistent daily brewing.',
  },
  {
    size: '1kg' as const,
    tag: 'RESERVE FORMAT',
    imgClass: 'w-56',
    featured: false,
    description:
      'Designed for dedicated coffee bars, studios, and discerning enthusiasts who brew without pause.',
  },
] as const;

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'beans-texture',
    label: 'Whole Bean Texture',
    caption: '100% Arabica Whole Beans — Macro Texture',
    src: HAYGOLD_IMAGES.galleryBeansTexture,
    alt: 'Macro texture of roasted Arabica whole coffee beans',
  },
  {
    id: 'luxury-ritual',
    label: 'Luxury Ritual',
    caption: 'HAYGOLD Espresso Ritual — Dark Stone & Gold',
    src: HAYGOLD_IMAGES.galleryLifestyle,
    alt: 'Matte black espresso cup beside whole roasted coffee beans on dark stone',
  },
  {
    id: 'signature-pouch',
    label: 'Signature Pouch',
    caption: 'HAYGOLD Signature Obsidian & Gold Packaging',
    src: HAYGOLD_IMAGES.pouchMain,
    alt: 'HAYGOLD matte black and metallic gold coffee pouch',
  },
  {
    id: 'the-pour',
    label: 'The Pour',
    caption: 'Velvety Crema Extraction',
    src: HAYGOLD_IMAGES.experiencePouring,
    alt: 'Silky golden-crema coffee pouring into dark cup',
  },
  {
    id: 'slow-brew',
    label: 'Slow Brew',
    caption: 'Warm Amber Steam & Slow Brewing',
    src: HAYGOLD_IMAGES.experienceBrewing,
    alt: 'Coffee brewing with warm amber light catching steam',
  },
  {
    id: 'medium-roast',
    label: 'Medium Roast',
    caption: 'Medium Roast 100% Arabica Beans',
    src: HAYGOLD_IMAGES.storyMacroBeans,
    alt: 'Close-up of medium roast Arabica coffee beans',
  },
];

export function buildWhatsappUrl(message: string): string {
  return `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function getResolvedSizeLabel(selectedSize: PackagingSize, customQuantity: string): string {
  if (selectedSize === 'custom') {
    const trimmed = customQuantity.trim();
    return trimmed ? `${trimmed} custom quantity` : 'more than 1kg (custom quantity)';
  }
  return `${selectedSize} packaging`;
}
