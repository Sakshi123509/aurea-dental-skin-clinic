import { useEffect, useRef, useState } from 'react';
import { fetchFaqs } from '@/services/publicService';
import type { Faq } from '@/services/types';
import { Accordion, AccordionItem } from '@/components/ui/Accordion';
import { useScrollReveal } from '@/animations/gsapConfig';
import Loader from '@/components/ui/Loader';

export default function FAQs() {
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  useEffect(() => {
    fetchFaqs().then(setFaqs).catch(() => setFaqs([]));
  }, []);

  return (
    <div ref={scope} className="pt-28 lg:pt-36 pb-24">
      <section className="container-shell max-w-3xl">
        <p className="eyebrow mb-4" data-reveal>FAQs</p>
        <h1 className="text-h2 font-extrabold text-navy-deep text-balance" data-reveal>
          Frequently asked questions.
        </h1>
        <p className="mt-4 text-subtle" data-reveal>
          General clinic information. These answers do not replace personalized advice from a
          qualified professional.
        </p>
        <div className="mt-10" data-reveal>
          {faqs === null ? (
            <Loader label="Loading FAQs" />
          ) : (
            <Accordion>
              {faqs.map((f) => (
                <AccordionItem key={f.id} id={f.id} question={f.question} answer={f.answer} />
              ))}
            </Accordion>
          )}
        </div>
      </section>
    </div>
  );
}
