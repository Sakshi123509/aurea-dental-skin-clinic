import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchFaqs } from '@/services/publicService';
import type { Faq } from '@/services/types';
import { Accordion, AccordionItem } from '@/components/ui/Accordion';

export default function FAQSection() {
  const [faqs, setFaqs] = useState<Faq[] | null>(null);

  useEffect(() => {
    fetchFaqs().then(setFaqs).catch(() => setFaqs([]));
  }, []);

  return (
    <section className="py-section bg-slate2">
      <div className="container-shell grid lg:grid-cols-[1fr_1.4fr] gap-10">
        <div data-reveal>
          <p className="eyebrow">FAQs</p>
          <h2 className="text-h2 font-extrabold text-navy-deep mt-4 text-balance">Questions, answered clearly.</h2>
          <p className="mt-4 text-subtle leading-relaxed">
            General information about visiting our clinic. For advice specific to you, please book a
            consultation — answers here are not a substitute for professional assessment.
          </p>
          <Link to="/faqs" className="btn-outline mt-7">View All FAQs</Link>
        </div>
        <div data-reveal>
          {faqs === null ? null : (
            <Accordion>
              {faqs.slice(0, 6).map((f) => (
                <AccordionItem key={f.id} id={f.id} question={f.question} answer={f.answer} />
              ))}
            </Accordion>
          )}
        </div>
      </div>
    </section>
  );
}
