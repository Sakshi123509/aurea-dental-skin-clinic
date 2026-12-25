import { useRef } from 'react';
import { useScrollReveal } from '@/animations/gsapConfig';

export default function Terms() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope} className="pt-28 lg:pt-36 pb-24">
      <article className="container-shell max-w-3xl prose-clinic">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="text-h2 font-extrabold text-navy-deep">Terms and Conditions</h1>
        <p className="mt-4 text-sm text-subtle">Last updated: December 2026</p>

        <h3>Appointments</h3>
        <p>
          Online appointment requests are confirmed by the clinic. A request submitted through this
          website is not a guaranteed booking until confirmed by our staff. Please arrive on time
          and inform us as early as possible if you cannot attend.
        </p>

        <h3>Medical information</h3>
        <p>
          Content on this website, including treatment descriptions and FAQs, is general
          educational information. It is not personalized medical advice, and no treatment outcome
          is guaranteed. Diagnosis and treatment plans are provided only after in-person clinical
          assessment.
        </p>

        <h3>Before/after gallery</h3>
        <p>
          Images shown in the gallery are illustrative demos or published with patient consent.
          Individual results vary.
        </p>

        <h3>Limitation of liability</h3>
        <p>
          The clinic is not liable for decisions made solely on the basis of website content.
          Clinical care is governed by the consultation, consent and treatment processes conducted
          in person at the clinic.
        </p>

        <h3>Changes</h3>
        <p>These terms may be updated periodically; the latest version will always appear here.</p>
      </article>
    </div>
  );
}
