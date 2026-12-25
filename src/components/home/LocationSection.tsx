import { MapPin, Phone, Mail, Clock, Car, Navigation } from 'lucide-react';
import { useClinicSettings } from '@/hooks/useClinicSettings';
import { useScrollReveal } from '@/animations/gsapConfig';
import { useRef } from 'react';

export default function LocationSection() {
  const { settings } = useClinicSettings();
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  return (
    <section ref={scope} className="py-section bg-white">
      <div className="container-shell grid lg:grid-cols-2 gap-12 items-stretch">
        <div data-reveal>
          <p className="eyebrow mb-4">Visit Us</p>
          <h2 className="text-h2 font-extrabold text-navy-deep text-balance">Find your way to better care.</h2>
          <ul className="mt-8 space-y-5 text-[15px]">
            {settings?.address_line && (
              <li className="flex gap-4">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center"><MapPin className="h-5 w-5" /></span>
                <div>
                  <p className="font-display font-semibold text-navy-deep">Clinic address</p>
                  <p className="text-subtle mt-0.5">{settings.address_line}</p>
                  {settings.landmarks && <p className="text-subtle text-sm mt-1">Nearby: {settings.landmarks}</p>}
                  {settings.parking_info && <p className="text-subtle text-sm flex items-center gap-1.5 mt-1"><Car className="h-3.5 w-3.5" />{settings.parking_info}</p>}
                </div>
              </li>
            )}
            {settings?.phone && (
              <li className="flex gap-4 items-center">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center"><Phone className="h-5 w-5" /></span>
                <div>
                  <p className="font-display font-semibold text-navy-deep">Call us</p>
                  <a href={`tel:${settings.phone}`} className="text-subtle hover:text-teal-700">{settings.phone}</a>
                </div>
              </li>
            )}
            {settings?.email && (
              <li className="flex gap-4 items-center">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center"><Mail className="h-5 w-5" /></span>
                <div>
                  <p className="font-display font-semibold text-navy-deep">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-subtle hover:text-teal-700">{settings.email}</a>
                </div>
              </li>
            )}
            {settings?.working_hours && Object.keys(settings.working_hours).length > 0 && (
              <li className="flex gap-4">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center"><Clock className="h-5 w-5" /></span>
                <div>
                  <p className="font-display font-semibold text-navy-deep">Working hours</p>
                  {Object.entries(settings.working_hours).map(([day, hours]) => (
                    <p key={day} className="text-subtle text-sm">{day}: {hours}</p>
                  ))}
                  {settings.weekly_holiday && <p className="text-subtle text-sm">{settings.weekly_holiday}: Closed</p>}
                </div>
              </li>
            )}
          </ul>
          {settings?.maps_url && (
            <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="btn-outline mt-8">
              <Navigation className="h-4 w-4" />
              Get Directions
            </a>
          )}
        </div>

        <div data-clip-reveal className="min-h-[320px] rounded-card overflow-hidden border border-line bg-slate2">
          {settings?.maps_url ? (
            <iframe
              title="Clinic location map"
              src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address_line || 'clinic')}&output=embed`}
              className="w-full h-full min-h-[320px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-subtle">
              <MapPin className="h-10 w-10 text-teal-700/40 mb-3" />
              <p className="text-sm">Map and location details will appear once the clinic address is configured.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
