import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useIsMobile(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

/** Smooth-scroll page with Lenis, wired to ScrollTrigger. */
export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.1 });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    lenis.on('scroll', ScrollTrigger.update);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);
  return lenisRef;
}

/** Split text into word spans for staggered reveals (custom SplitText). */
export function splitWords(el: HTMLElement): HTMLElement[] {
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  return text.split(/\s+/).filter(Boolean).map((word) => {
    const wrapper = document.createElement('span');
    wrapper.style.display = 'inline-block';
    wrapper.style.overflow = 'hidden';
    wrapper.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.style.display = 'inline-block';
    inner.textContent = word;
    wrapper.appendChild(inner);
    el.appendChild(wrapper);
    el.appendChild(document.createTextNode(' '));
    return inner;
  });
}

/** Fade-up + slide on scroll for elements marked [data-reveal] inside scope. */
export function useScrollReveal(scopeRef: React.RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%' },
          }
        );
      });
      gsap.utils.toArray<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
        const children = Array.from(group.children);
        gsap.fromTo(
          children,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: group, start: 'top 85%' },
          }
        );
      });
      gsap.utils.toArray<HTMLElement>('[data-clip-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 0 100% 0)', scale: 1.08 },
          {
            clipPath: 'inset(0 0 0% 0)',
            scale: 1,
            duration: 1.2,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: el, start: 'top 80%' },
          }
        );
      });
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        if (window.innerWidth < 768) return;
        gsap.to(el, {
          yPercent: parseFloat(el.dataset.parallax || '-8'),
          ease: 'none',
          scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((el) => {
        const target = parseInt(el.dataset.counter || '0', 10);
        gsap.fromTo(
          el,
          { textContent: 0 },
          {
            textContent: target,
            duration: 1.6,
            ease: 'power2.out',
            snap: { textContent: 1 },
            scrollTrigger: { trigger: el, start: 'top 88%' },
          }
        );
      });
    }, scopeRef);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
