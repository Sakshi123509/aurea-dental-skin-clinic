import { useRef } from 'react';
import { useScrollReveal } from '@/animations/gsapConfig';

export default function PrivacyPolicy() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope} className="pt-28 lg:pt-36 pb-24">
      <article className="container-shell max-w-3xl prose-clinic">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="text-h2 font-extrabold text-navy-deep">Privacy Policy</h1>
        <p className="mt-4 text-sm text-subtle">Last updated: December 2026</p>

        <h3>Information we collect</h3>
        <p>
          When you book an appointment or send an inquiry, we collect the details you provide:
          your name, phone number, email address, and any message you choose to include. We do not
          collect sensitive health information through this website.
        </p>

        <h3>How we use your information</h3>
        <p>
          Your details are used solely to manage your appointment or respond to your inquiry, and
          to communicate with you about your care. We do not sell or share your personal
          information with third parties for marketing.
        </p>

        <h3>Data security</h3>
        <p>
          Appointment and inquiry data is stored in a secured database with access limited to
          authorized clinic staff. Access is role-based and logged.
        </p>

        <h3>Testimonials and photos</h3>
        <p>
          Patient reviews and before/after photographs are published only with explicit, documented
          consent. You may withdraw consent at any time by contacting the clinic.
        </p>

        <h3>Your rights</h3>
        <p>
          You may request access to, correction of, or deletion of your personal data held by the
          clinic, subject to applicable record-keeping obligations for healthcare providers.
        </p>

        <h3>Contact</h3>
        <p>
          For privacy questions, please contact the clinic using the details on our contact page.
        </p>
      </article>
    </div>
  );
}
