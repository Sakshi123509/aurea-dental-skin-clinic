import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { fetchTreatments } from '@/services/publicService';
import type { Treatment } from '@/services/types';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import { IMAGES } from '@/assets/images';

const DENTAL_IMAGES = [
  IMAGES.dentalCare,
  IMAGES.dentalChair,
  IMAGES.dentalTeam,
  IMAGES.dentalDetail,
  IMAGES.smileCloseup,
  IMAGES.dentalCheck,
];

const SKIN_IMAGES = [
  IMAGES.skinFacial,
  IMAGES.skinTreatment,
  IMAGES.skinConsult,
  IMAGES.skinCalm,
  IMAGES.skinLed,
];

function TreatmentCard({ t, index }: { t: Treatment; index: number }) {
  const fallbackPool = t.department === 'dental' ? DENTAL_IMAGES : SKIN_IMAGES;
  const img = t.image_url || fallbackPool[index % fallbackPool.length];

  return (
    <article className="card overflow-hidden group hover:shadow-lift transition-shadow duration-300 flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={img}
          alt={t.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 badge-teal bg-white/95 backdrop-blur">
          {t.department === 'dental' ? 'Dental' : 'Skin'}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display font-bold text-lg text-navy-deep">{t.name}</h3>
        <p className="mt-2 text-sm text-subtle leading-relaxed flex-1">{t.short_description}</p>
        <div className="mt-4 flex items-center gap-2 text-xs text-subtle">
          <Clock className="h-3.5 w-3.5 text-teal-700" />
          Approx. {t.duration_minutes} min session
        </div>
        <div className="mt-5 flex gap-2">
          <Link to={`/treatments/${t.department}/${t.slug}`} className="btn-outline flex-1 !h-10 !text-[13px]">
            Learn More
          </Link>
          <Link to={`/appointment?treatment=${t.id}`} className="btn-primary flex-1 !h-10 !text-[13px]">
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function TreatmentCategories() {
  const [treatments, setTreatments] = useState<Treatment[] | null>(null);

  useEffect(() => {
    fetchTreatments().then(setTreatments).catch(() => setTreatments([]));
  }, []);

  const dental = treatments?.filter((t) => t.department === 'dental').slice(0, 4) ?? [];
  const skin = treatments?.filter((t) => t.department === 'skin').slice(0, 4) ?? [];

  return (
    <section className="py-section bg-slate2">
      <div className="container-shell">
        <div className="max-w-2xl mx-auto text-center" data-reveal>
          <p className="eyebrow justify-center">Treatments</p>
          <h2 className="text-h2 font-extrabold text-navy-deep mt-4 text-balance">
            Complete care for your smile and skin.
          </h2>
          <p className="mt-4 text-subtle">
            Explore our two core specialties. Every treatment begins with a consultation to confirm
            it is right for you.
          </p>
        </div>

        {treatments === null ? (
          <Loader label="Loading treatments" />
        ) : treatments.length === 0 ? (
          <EmptyState title="No treatments published yet" description="Treatment content will appear here once the clinic publishes it." />
        ) : (
          <>
            <TabRow title="Dental Care" href="/treatments/dental" treatments={dental} />
            <TabRow title="Skin Care" href="/treatments/skin" treatments={skin} />
          </>
        )}
      </div>
    </section>
  );
}

function TabRow({ title, href, treatments }: { title: string; href: string; treatments: Treatment[] }) {
  return (
    <div className="mt-14" data-reveal-stagger>
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-extrabold text-xl sm:text-2xl text-navy-700">{title}</h3>
        <Link to={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:gap-2.5 transition-all">
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {treatments.map((t, index) => (
          <TreatmentCard key={t.id} t={t} index={index} />
        ))}
      </div>
    </div>
  );
}
