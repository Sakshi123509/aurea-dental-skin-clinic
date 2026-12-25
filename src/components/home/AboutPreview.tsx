import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useScrollReveal } from '@/animations/gsapConfig';
import { IMAGES } from '@/assets/images';

const POINTS = [
  'Experienced dental and dermatology teams working together',
  'Modern, well-maintained clinical technology',
  'Clear explanations and transparent treatment planning',
  'Comfort-first experience at every visit',
];

export default function AboutPreview() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <section ref={scope} className="py-section">
      <div className="container-shell grid lg:grid-cols-2 gap-14 items-center">
        <div className="relative" data-clip-reveal>
          <img
            src={IMAGES.dentalCare}
            alt="Modern clinic treatment room"
            className="rounded-card shadow-lift aspect-[4/3] w-full object-cover"
            loading="lazy"
          />
          <img
            src={IMAGES.skinFacial}
            alt="Skin treatment in progress"
            className="absolute -bottom-8 -right-4 sm:right-8 w-40 sm:w-56 rounded-card border-4 border-white shadow-lift aspect-square object-cover"
            loading="lazy"
          />
        </div>

        <div data-reveal>
          <p className="eyebrow mb-4">About the Clinic</p>
          <h2 className="text-h2 font-extrabold text-navy-deep text-balance">
            Expertise meets personalized care.
          </h2>
          <p className="mt-5 text-subtle leading-relaxed">
            Our clinic brings together dental and dermatology specialists under one roof, so your
            care is coordinated, considered and comfortable. Every treatment plan begins with
            listening — to your concerns, your goals and your circumstances.
          </p>
          <ul className="mt-7 space-y-3.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px] text-navy-deep">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700 mt-0.5" />
                {p}
              </li>
            ))}
          </ul>
          <Link to="/about" className="btn-navy mt-9">
            More About Us
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
