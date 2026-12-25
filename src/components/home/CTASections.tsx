import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import { useScrollReveal } from '@/animations/gsapConfig';
import { useClinicSettings } from '@/hooks/useClinicSettings';
import { IMAGES } from '@/assets/images';

export function AppointmentCTA() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <section ref={scope} className="py-section">
      <div className="container-shell">
        <div className="relative overflow-hidden rounded-card bg-navy-700 text-white" data-clip-reveal>
          <img src={IMAGES.skinCalm} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-20" loading="lazy" />
          <div className="relative px-6 sm:px-12 lg:px-20 py-16 lg:py-24 text-center max-w-3xl mx-auto">
            <h2 className="text-h2 font-extrabold text-balance">Your health deserves personalized care.</h2>
            <p className="mt-4 text-slate-200 text-lg leading-relaxed">
              Connect with our specialists and take the next step towards your treatment journey.
            </p>
            <Link to="/appointment" className="btn-primary mt-9 !h-13 !px-8">
              <CalendarCheck className="h-5 w-5" />
              Book Your Consultation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCTA() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const { settings } = useClinicSettings();

  const waNumber = settings?.whatsapp_number ?? '';
  const waMessage = settings?.whatsapp_message ?? 'Hello, I would like to know more about your treatments.';
  const digits = waNumber.replace(/[^0-9]/g, '');

  return (
    <section ref={scope} className="pb-section">
      <div className="container-shell">
        <div className="border border-line rounded-card bg-slate2 px-6 sm:px-12 py-14 text-center" data-reveal>
          <h2 className="text-h2 font-extrabold text-navy-deep text-balance">
            Take the first step towards better care.
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/appointment" className="btn-primary">
              Book Appointment
            </Link>
            {digits && (
              <a
                href={`https://wa.me/${digits}?text=${encodeURIComponent(waMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                Chat on WhatsApp
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
