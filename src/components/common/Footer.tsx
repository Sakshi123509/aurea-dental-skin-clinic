import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { env } from '@/utils/formatters';
import { useEffect, useState } from 'react';
import { fetchClinicSettings } from '@/services/publicService';
import type { ClinicSettings } from '@/services/types';
import { fetchTreatments } from '@/services/publicService';
import type { Treatment } from '@/services/types';

const QUICK_LINKS = [
  { to: '/about', label: 'About Clinic' },
  { to: '/doctors', label: 'Our Doctors' },
  { to: '/gallery', label: 'Before & After' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/patient-guide', label: 'Patient Guide' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact' },
];

export default function Footer() {
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [treatments, setTreatments] = useState<Treatment[]>([]);

  useEffect(() => {
    (async () => {
      const [s, t] = await Promise.all([
        fetchClinicSettings().catch(() => null),
        fetchTreatments().catch(() => []),
      ]);
      setSettings(s);
      setTreatments(t);
    })();
  }, []);

  const dental = treatments.filter((t) => t.department === 'dental').slice(0, 5);
  const skin = treatments.filter((t) => t.department === 'skin').slice(0, 5);

  return (
    <footer className="bg-navy-deep text-white">
      <div className="container-shell py-16 lg:py-20 grid gap-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-600 font-display font-extrabold text-lg">A</span>
            <span className="font-display font-extrabold text-lg leading-tight">
              {settings?.clinic_name ?? env.clinicName}
            </span>
          </div>
          <p className="text-slate-300/90 text-[15px] leading-relaxed max-w-sm mb-6">
            Advanced dental and skin care with modern technology, experienced professionals, and personalized treatment plans.
          </p>
          <div className="flex gap-3">
            {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social media link"
                className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-teal-600 transition-colors"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="font-display font-bold text-sm uppercase tracking-widest text-teal-300 mb-5">Quick Links</h3>
          <ul className="space-y-2.5">
            {QUICK_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-[14.5px] text-slate-300 hover:text-white transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Treatments">
          <h3 className="font-display font-bold text-sm uppercase tracking-widest text-teal-300 mb-5">Treatments</h3>
          <ul className="space-y-2.5">
            {dental.map((t) => (
              <li key={t.id}>
                <Link to={`/treatments/dental/${t.slug}`} className="text-[14.5px] text-slate-300 hover:text-white transition-colors">{t.name}</Link>
              </li>
            ))}
            {skin.map((t) => (
              <li key={t.id}>
                <Link to={`/treatments/skin/${t.slug}`} className="text-[14.5px] text-slate-300 hover:text-white transition-colors">{t.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-display font-bold text-sm uppercase tracking-widest text-teal-300 mb-5">Contact</h3>
          <ul className="space-y-4 text-[14.5px] text-slate-300">
            {settings?.address_line && (
              <li className="flex gap-3"><MapPin className="h-4 w-4 mt-0.5 shrink-0 text-teal-400" />{settings.address_line}</li>
            )}
            {settings?.phone && (
              <li className="flex gap-3 items-center"><Phone className="h-4 w-4 shrink-0 text-teal-400" /><a href={`tel:${settings.phone}`} className="hover:text-white">{settings.phone}</a></li>
            )}
            {settings?.email && (
              <li className="flex gap-3 items-center"><Mail className="h-4 w-4 shrink-0 text-teal-400" /><a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a></li>
            )}
            {settings?.working_hours && Object.keys(settings.working_hours).length > 0 && (
              <li className="flex gap-3">
                <Clock className="h-4 w-4 mt-0.5 shrink-0 text-teal-400" />
                <span>
                  {Object.entries(settings.working_hours).map(([day, hours]) => (
                    <span key={day} className="block">{day}: {hours}</span>
                  ))}
                  {settings.weekly_holiday && <span className="block text-slate-400">{settings.weekly_holiday}: Closed</span>}
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-shell py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-slate-400">
          <p>© {new Date().getFullYear()} {settings?.clinic_name ?? env.clinicName}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link to="/login" className="hover:text-white transition-colors">Staff Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
