import { useEffect, useState } from 'react';
import { Star, Quote } from 'lucide-react';
import { fetchTestimonials } from '@/services/publicService';
import type { Testimonial } from '@/services/types';
import { AnimatePresence, motion } from 'framer-motion';

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetchTestimonials().then(setItems).catch(() => setItems([]));
  }, []);

  const visible = items ?? [];
  const current = visible.length > 0 ? visible[index % visible.length] : null;

  useEffect(() => {
    if (visible.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % visible.length), 6000);
    return () => clearInterval(id);
  }, [visible.length]);

  if (items === null) return null;
  if (visible.length === 0) {
    return (
      <section className="py-section-sm bg-white" aria-label="Patient testimonials">
        <div className="container-shell text-center" data-reveal>
          <p className="eyebrow justify-center">Testimonials</p>
          <p className="mt-4 text-subtle text-sm max-w-lg mx-auto">
            Patient feedback shown here is individually reviewed and approved by the clinic with the
            patient's consent. Approved testimonials will appear in this space.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-section bg-white" aria-label="Patient testimonials">
      <div className="container-shell">
        <div className="max-w-2xl mx-auto text-center" data-reveal>
          <p className="eyebrow justify-center">Patient Stories</p>
          <h2 className="text-h2 font-extrabold text-navy-deep mt-4 text-balance">What our patients say.</h2>
        </div>

        <div className="mt-12 max-w-2xl mx-auto" data-reveal>
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={current!.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="card p-8 sm:p-10 text-center relative"
            >
              <Quote className="h-8 w-8 text-teal-600/25 mx-auto mb-4" aria-hidden />
              <p className="text-[15.5px] text-navy-deep leading-relaxed">{current!.review}</p>
              <div className="mt-5 flex justify-center gap-1" aria-label={`${current!.rating} out of 5 stars`}>
                {Array.from({ length: current!.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <footer className="mt-5">
                <p className="font-display font-bold text-sm text-navy-deep">{current!.display_name}</p>
                <p className="text-xs text-subtle mt-0.5">
                  {current!.treatment_tag}{current!.treatment_tag && ' · '}
                  via {current!.source} · Approved review
                </p>
              </footer>
            </motion.blockquote>
          </AnimatePresence>

          {visible.length > 1 && (
            <div className="mt-6 flex justify-center gap-2">
              {visible.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${i === index % visible.length ? 'w-6 bg-teal-700' : 'w-2 bg-line hover:bg-teal-300'}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
