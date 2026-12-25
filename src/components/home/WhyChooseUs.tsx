import { Award, Cpu, Heart, Smile, ShieldCheck, ClipboardList } from 'lucide-react';

const FEATURES = [
  { icon: Award, title: 'Qualified Professionals', text: 'Trained specialists who keep pace with modern clinical standards.' },
  { icon: Cpu, title: 'Modern Clinical Equipment', text: 'Well-maintained technology that supports precise, comfortable treatment.' },
  { icon: Heart, title: 'Personalized Consultations', text: 'Time taken to understand your concerns before any plan is recommended.' },
  { icon: Smile, title: 'Patient Comfort', text: 'A calm environment and gentle techniques designed around you.' },
  { icon: ShieldCheck, title: 'Hygiene and Safety', text: 'Strict sterilization and cleanliness protocols throughout the clinic.' },
  { icon: ClipboardList, title: 'Transparent Treatment Planning', text: 'Clear explanations of options, timelines and costs before you decide.' },
];

export default function WhyChooseUs() {
  return (
    <section className="py-section bg-navy-deep text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-slate opacity-[0.15]" aria-hidden />
      <div className="container-shell relative">
        <div className="max-w-2xl mx-auto text-center" data-reveal>
          <p className="eyebrow justify-center !text-teal-300">Why Choose Us</p>
          <h2 className="text-h2 font-extrabold mt-4 text-balance">Care you can feel confident in.</h2>
        </div>
        <div data-reveal-stagger className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-card border border-white/10 bg-white/[0.04] p-6 hover:bg-white/[0.08] transition-colors duration-300"
            >
              <span className="h-12 w-12 rounded-xl bg-teal-600/20 text-teal-300 flex items-center justify-center mb-5">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="font-display font-bold text-lg">{title}</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
