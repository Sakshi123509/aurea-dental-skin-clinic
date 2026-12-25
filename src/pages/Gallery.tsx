import { useRef } from 'react';
import { useScrollReveal } from '@/animations/gsapConfig';
import BeforeAfter from '@/components/home/BeforeAfter';

export default function Gallery() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope} className="pt-28 lg:pt-36">
      <section className="container-shell pb-8 text-center" data-reveal>
        <p className="eyebrow justify-center mb-4">Before &amp; After</p>
        <h1 className="text-h2 font-extrabold text-navy-deep max-w-2xl mx-auto text-balance">
          Results, shown with honesty and consent.
        </h1>
      </section>
      <BeforeAfter />
    </div>
  );
}
