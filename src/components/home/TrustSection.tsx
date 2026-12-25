import { Stethoscope, ScanFace, HeartHandshake, ShieldCheck, UserRoundCheck } from 'lucide-react';

const ITEMS = [
  { icon: Stethoscope, label: 'Qualified Doctors' },
  { icon: ScanFace, label: 'Modern Equipment' },
  { icon: HeartHandshake, label: 'Personalized Care' },
  { icon: ShieldCheck, label: 'Hygienic Environment' },
  { icon: UserRoundCheck, label: 'Patient-Centred Treatment' },
];

export default function TrustSection() {
  return (
    <section className="border-y border-line bg-slate2">
      <div className="container-shell py-10">
        <ul data-reveal-stagger className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {ITEMS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3">
              <span className="h-10 w-10 shrink-0 rounded-xl bg-white text-teal-700 border border-line flex items-center justify-center shadow-soft">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium text-navy-deep leading-snug">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
