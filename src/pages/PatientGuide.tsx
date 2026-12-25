import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Stethoscope, HeartPulse, ShieldCheck } from 'lucide-react';
import { useScrollReveal } from '@/animations/gsapConfig';
import { IMAGES } from '@/assets/images';

const GUIDE_SECTIONS = [
  {
    icon: Stethoscope,
    title: 'Your first visit',
    body: 'Plan a little extra time for your first appointment. We review your dental and medical background, examine the area of concern, and discuss findings with you before recommending any treatment. Bring previous X-rays, prescriptions or reports if you have them.',
  },
  {
    icon: HeartPulse,
    title: 'Between appointments',
    body: 'Follow any home-care instructions discussed at your visit, including medication timing and dietary guidance where relevant. If you notice unusual swelling, bleeding or discomfort after a procedure, contact the clinic rather than waiting for the next scheduled visit.',
  },
  {
    icon: ShieldCheck,
    title: 'Informed decisions',
    body: 'You will always receive a clear explanation of the proposed treatment, alternatives, expected number of sessions and estimated costs before anything begins. Nothing proceeds without your understanding and agreement.',
  },
  {
    icon: BookOpen,
    title: ' emergencies',
    body: 'This website and its booking system are not monitored for emergencies. For urgent medical concerns during working hours call the clinic directly; outside working hours, seek the nearest emergency medical service.',
  },
];

export default function PatientGuide() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope} className="pt-28 lg:pt-36 pb-24">
      <section className="container-shell">
        <p className="eyebrow mb-4" data-reveal>Patient Guide</p>
        <h1 className="text-hero font-extrabold text-navy-deep max-w-3xl text-balance" data-reveal>
          Prepared, comfortable, cared for.
        </h1>
        <p className="mt-6 text-lg text-subtle max-w-2xl" data-reveal>
          What to expect before, during and after your visit. General guidance only — your
          clinician's specific instructions always take priority.
        </p>
      </section>

      <section className="container-shell mt-14 grid lg:grid-cols-[1.3fr_1fr] gap-10 items-start">
        <div className="space-y-5" data-reveal-stagger>
          {GUIDE_SECTIONS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="card p-7 flex gap-5">
              <span className="h-12 w-12 shrink-0 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <h2 className="font-display font-bold text-lg text-navy-deep">{title.trim()}</h2>
                <p className="mt-2 text-[15px] text-subtle leading-relaxed">{body}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="space-y-8 lg:sticky lg:top-28" data-clip-reveal>
          <img src={IMAGES.skinConsult} alt="Clinic consultation" className="rounded-card shadow-lift w-full object-cover aspect-[4/5]" loading="lazy" />
          <Link to="/appointment" className="btn-primary w-full justify-center">Book your visit</Link>
        </div>
      </section>
    </div>
  );
}
