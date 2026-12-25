import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Target, Eye, Heart } from 'lucide-react';
import { useScrollReveal } from '@/animations/gsapConfig';
import { IMAGES } from '@/assets/images';

export default function About() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <div ref={scope} className="pt-28 lg:pt-36">
      <section className="container-shell pb-16">
        <p className="eyebrow mb-4" data-reveal>About the Clinic</p>
        <h1 className="text-hero font-extrabold text-navy-deep max-w-3xl text-balance" data-reveal>
          Where medical excellence meets genuine care.
        </h1>
        <p className="mt-6 text-lg text-subtle max-w-2xl leading-relaxed" data-reveal>
          We bring dental and dermatology specialties together so patients receive coordinated,
          comfortable and considered treatment — from first consultation to final review.
        </p>
      </section>

      <section className="container-shell pb-20" data-reveal>
        <div className="grid lg:grid-cols-2 gap-10 items-stretch">
          <img src={IMAGES.dentalChair} alt="Clinic interior" className="rounded-card shadow-lift w-full object-cover aspect-[4/3]" loading="lazy" />
          <img src={IMAGES.dentalTeam} alt="The clinical team at work" className="rounded-card shadow-lift w-full object-cover aspect-[4/3]" loading="lazy" />
        </div>
      </section>

      <section className="container-shell pb-20" data-reveal-stagger>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Target, title: 'Our Philosophy', text: 'Care begins with listening. We plan treatment around your comfort, health and goals — never the other way around.' },
            { icon: Eye, title: 'Our Approach', text: 'Clear explanations, evidence-based options and honest guidance at every step of your treatment journey.' },
            { icon: Heart, title: 'Our Promise', text: 'A hygienic, modern environment where every patient is treated with patience, dignity and respect.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-7">
              <span className="h-12 w-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-5">
                <Icon className="h-6 w-6" />
              </span>
              <h2 className="font-display font-bold text-xl text-navy-deep">{title}</h2>
              <p className="mt-3 text-subtle text-[15px] leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-shell pb-24" data-reveal>
        <div className="rounded-card bg-slate2 border border-line p-10 sm:p-14 text-center">
          <h2 className="text-h3 font-extrabold text-navy-deep">Meet the team behind your care.</h2>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/doctors" className="btn-navy">Our Doctors <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/appointment" className="btn-outline">Book Appointment</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
