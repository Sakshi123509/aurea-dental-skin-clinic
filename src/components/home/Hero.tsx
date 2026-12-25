import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, BadgeCheck, Star } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion, splitWords } from '@/animations/gsapConfig';
import { IMAGES } from '@/assets/images';

export default function Hero() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const headline = document.querySelector<HTMLElement>('.hero-headline');
      if (headline) {
        const words = splitWords(headline);
        gsap.set(words, { yPercent: 110 });
        gsap.to(words, { yPercent: 0, duration: 0.9, stagger: 0.08, ease: 'power4.out', delay: 0.35 });
      }
      const tl = gsap.timeline({ delay: 0.5 });
      tl.from('.hero-sub', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out' })
        .from('.hero-cta', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, '-=0.35')
        .from('.hero-trust', { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.3')
        .fromTo(
          '.hero-image',
          { clipPath: 'inset(0 0 100% 0)', scale: 1.12 },
          { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: 1.2, ease: 'power3.inOut' },
          0.3
        )
        .from('.hero-card', { y: 32, opacity: 0, duration: 0.7, ease: 'back.out(1.4)' }, '-=0.5')
        .from('.hero-dot', { scale: 0, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, '-=0.6');

      if (window.innerWidth >= 768) {
        gsap.to('.hero-image-wrap', {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: { trigger: scope.current, start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('.hero-copy', {
          yPercent: 10,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: { trigger: scope.current, start: 'top top', end: 'bottom 40%', scrub: true },
        });
      }
    },
    { scope }
  );

  return (
    <section ref={scope} className="relative overflow-hidden bg-white pt-28 lg:pt-36 pb-16 lg:pb-24">
      <div className="absolute inset-0 bg-grid-slate [mask-image:radial-gradient(70%_60%_at_50%_20%,black,transparent)]" aria-hidden />
      <div className="container-shell relative grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div className="hero-copy">
          <p className="eyebrow mb-5">Dental &amp; Skin Clinic</p>
          <h1 className="hero-headline font-display font-extrabold text-hero text-navy-deep text-balance">
            Confidence begins with care.
          </h1>
          <p className="hero-sub mt-6 text-lg text-subtle leading-relaxed max-w-lg">
            Advanced dental and skin treatments, personalized around your comfort, health, and confidence.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/appointment" className="btn-primary hero-cta">
              <Calendar className="h-4 w-4" />
              Book an Appointment
            </Link>
            <Link to="/treatments/dental" className="btn-outline hero-cta">
              Explore Treatments
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4">
            {[
              { icon: BadgeCheck, text: 'Qualified doctors' },
              { icon: Star, text: 'Patient-centred care' },
              { icon: ArrowRight, text: 'Easy online booking' },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="hero-trust inline-flex items-center gap-2 text-sm font-medium text-navy-deep">
                <span className="h-7 w-7 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {text}
              </span>
            ))}
          </div>
        </div>

        <div className="hero-image-wrap relative">
          <div className="hero-image relative overflow-hidden rounded-card shadow-lift aspect-[4/3] lg:aspect-[5/5.2]">
            <img
              src={IMAGES.heroDental}
              alt="Dentist caring for a patient in a modern clinic"
              className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
          </div>

          <div className="hero-card absolute -bottom-6 left-4 sm:left-8 card px-5 py-4 flex items-center gap-4">
            <span className="h-11 w-11 rounded-xl bg-teal-700 text-white flex items-center justify-center font-display font-extrabold">A</span>
            <div>
              <p className="font-display font-bold text-sm text-navy-deep">Expert clinical team</p>
              <p className="text-xs text-subtle">Dental &amp; dermatology specialists</p>
            </div>
          </div>

          <div className="hero-dot absolute top-6 -left-4 h-16 w-16 rounded-full border-2 border-teal-200 hidden sm:block" aria-hidden />
          <div className="hero-dot absolute -bottom-8 right-10 h-10 w-10 rounded-full bg-navy-700/10 hidden sm:block" aria-hidden />
          <div className="hero-dot absolute -top-5 right-8 h-6 w-6 rounded-full bg-teal-100 hidden sm:block" aria-hidden />
        </div>
      </div>
    </section>
  );
}
