import { useEffect, useRef, type ReactNode } from 'react';

interface MagneticButtonProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Adds subtle magnetic attraction toward the desktop cursor on primary CTAs,
 * respecting prefers-reduced-motion and coarse touch pointers.
 */
export function MagneticButton({
  children,
  strength = 0.25,
  className = '',
}: MagneticButtonProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (reducedMotion || isCoarse) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${relX * strength}px, ${relY * strength}px, 0)`;
    };

    const onLeave = () => {
      el.style.transform = 'translate3d(0px, 0px, 0px)';
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [strength]);

  return (
    <div
      ref={wrapRef}
      className={`inline-block transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
