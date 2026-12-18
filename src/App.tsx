import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExperienceAndWhySections } from './components/ExperienceAndWhySections';
import { Footer } from './components/Footer';
import { GalleryAndContactSections } from './components/GalleryAndContactSections';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ImmersiveScrollScene } from './components/ImmersiveScrollScene';
import { IntroCurtain } from './components/IntroCurtain';
import { Modals } from './components/Modals';
import { OurCoffeeSection } from './components/OurCoffeeSection';
import { PackagingSection } from './components/PackagingSection';
import { StorySection } from './components/StorySection';
import type { GalleryItem, PackagingSize } from './data/haygoldData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [selectedSize, setSelectedSize] = useState<PackagingSize>('500g');
  const [customQuantity, setCustomQuantity] = useState('');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [introReady, setIntroReady] = useState(false);

  const handleCurtainReveal = useCallback(() => {
    setIntroReady(true);
  }, []);

  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);

  // Desktop Luxury Dual-Ring Custom Cursor with Smooth Spring Lag
  useEffect(() => {
    const ring = cursorRingRef.current;
    const dot = cursorDotRef.current;
    if (!ring || !dot) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (reducedMotion || isTouch) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX - 3}px, ${mouseY - 3}px, 0)`;
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest('a, button, input, select, textarea'));
      ring.classList.toggle('is-hovering', isInteractive);
    };

    const updateRing = () => {
      const ringSize = ring.classList.contains('is-hovering') ? 26 : 17;
      ringX += (mouseX - ringSize - ringX) * 0.18;
      ringY += (mouseY - ringSize - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      rafId = requestAnimationFrame(updateRing);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    rafId = requestAnimationFrame(updateRing);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
    };
  }, []);

  // GSAP ScrollTrigger Reveals
  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  // Coordinated Staggered Hero Reveal when Intro Curtain lifts
  useEffect(() => {
    if (!introReady) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    });

    return () => ctx.revert();
  }, [introReady]);

  return (
    <div className="min-h-screen bg-obsidian text-ivory font-body">
      <IntroCurtain onRevealing={handleCurtainReveal} />

      {/* Desktop Custom Luxury Cursor */}
      <div ref={cursorRingRef} className="hg-cursor-ring hidden md:block" aria-hidden="true" />
      <div ref={cursorDotRef} className="hg-cursor-dot hidden md:block" aria-hidden="true" />

      {/* Persistent Full-Viewport Scroll-Choreographed 3D Scene */}
      <ImmersiveScrollScene selectedSize={selectedSize} introReady={introReady} />

      <Header />

      <main className="relative">
        <HeroSection />
        <div className="hg-gold-rule relative z-20" />

        <OurCoffeeSection
          selectedSize={selectedSize}
          customQuantity={customQuantity}
          onSelectSize={setSelectedSize}
          onCustomQuantityChange={setCustomQuantity}
          onOpenProductDetail={() => setIsProductModalOpen(true)}
        />
        <div className="hg-gold-rule relative z-20" />

        <StorySection />

        <ExperienceAndWhySections />
        <div className="hg-gold-rule relative z-20" />

        <PackagingSection selectedSize={selectedSize} onSelectSize={setSelectedSize} />

        <GalleryAndContactSections
          selectedSize={selectedSize}
          customQuantity={customQuantity}
          onSelectSize={setSelectedSize}
          onCustomQuantityChange={setCustomQuantity}
          onOpenLightbox={(item) => setLightboxItem(item)}
        />
      </main>

      <Footer />

      <Modals
        selectedSize={selectedSize}
        lightboxItem={lightboxItem}
        onCloseLightbox={() => setLightboxItem(null)}
        isProductModalOpen={isProductModalOpen}
        onCloseProductModal={() => setIsProductModalOpen(false)}
      />
    </div>
  );
}
