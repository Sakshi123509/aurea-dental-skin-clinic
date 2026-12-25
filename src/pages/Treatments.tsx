import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Clock, CalendarClock, Info, ArrowRight } from 'lucide-react';
import { fetchTreatments } from '@/services/publicService';
import type { Treatment } from '@/services/types';
import { useScrollReveal } from '@/animations/gsapConfig';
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

export function TreatmentsList({ department: departmentProp }: { department?: 'dental' | 'skin' }) {
  const params = useParams<{ department: string }>();
  const department = (departmentProp ?? (params.department === 'skin' ? 'skin' : 'dental')) as 'dental' | 'skin';
  const [treatments, setTreatments] = useState<Treatment[] | null>(null);
  const [search] = useSearchParams();
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  useEffect(() => {
    fetchTreatments(department).then(setTreatments).catch(() => setTreatments([]));
  }, [department]);

  const title = department === 'dental' ? 'Dental Care' : 'Skin Care';
  const hero = department === 'dental' ? IMAGES.dentalDetail : IMAGES.skinFacial;
  const fallbackPool = department === 'dental' ? DENTAL_IMAGES : SKIN_IMAGES;

  return (
    <div ref={scope} className="pt-28 lg:pt-36">
      <section className="container-shell pb-14">
        <div className="relative overflow-hidden rounded-card" data-clip-reveal>
          <img src={hero} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-navy-deep/65" />
          <div className="relative px-6 sm:px-12 py-16 lg:py-24 max-w-2xl">
            <p className="eyebrow !text-teal-300 mb-3">Treatments</p>
            <h1 className="text-h2 font-extrabold text-white text-balance">{title}</h1>
            <p className="mt-4 text-slate-200">
              {department === 'dental'
                ? 'From routine preventive care to complete smile transformations.'
                : 'Clinical dermatology and aesthetic skin treatments, tailored to you.'}
            </p>
          </div>
        </div>
      </section>

      <section className="container-shell pb-24">
        {treatments === null ? (
          <Loader label="Loading treatments" />
        ) : treatments.length === 0 ? (
          <EmptyState title="No treatments published yet" />
        ) : (
          <div data-reveal-stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {treatments.map((t, index) => (
              <Link
                key={t.id}
                to={`/treatments/${t.department}/${t.slug}${search.get('treatment') ? `?treatment=${t.id}` : ''}`}
                className="card overflow-hidden group hover:shadow-lift transition-shadow"
              >
                <div className="aspect-[16/9] overflow-hidden bg-slate2">
                  <img
                    src={t.image_url || fallbackPool[index % fallbackPool.length]}
                    alt={t.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-navy-deep">{t.name}</h2>
                    <ArrowRight className="h-4 w-4 text-teal-700 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="mt-2 text-sm text-subtle leading-relaxed">{t.short_description}</p>
                  <p className="mt-4 text-xs text-subtle flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-teal-700" /> Approx. {t.duration_minutes} min
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function TreatmentDetail() {
  const { slug } = useParams<{ department: string; slug: string }>();
  const [treatment, setTreatment] = useState<Treatment | null | 'loading'>('loading');
  const [fallbackImg, setFallbackImg] = useState<string>(IMAGES.dentalCheck);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;
    import('@/services/publicService').then(({ fetchTreatmentBySlug, fetchTreatments }) =>
      fetchTreatmentBySlug(slug).then((t) => {
        setTreatment(t);
        if (t) {
          fetchTreatments(t.department)
            .then((list) => {
              const idx = list.findIndex((item) => item.slug === slug);
              const pool = t.department === 'dental' ? DENTAL_IMAGES : SKIN_IMAGES;
              if (idx >= 0) {
                setFallbackImg(pool[idx % pool.length]);
              }
            })
            .catch(() => {});
        }
      })
    );
  }, [slug]);

  if (treatment === 'loading') return <div className="pt-40"><Loader label="Loading treatment" /></div>;
  if (!treatment) {
    return (
      <div className="pt-40 container-shell">
        <EmptyState
          title="Treatment not found"
          description="This treatment may have been renamed or removed."
          action={<Link to="/treatments/dental" className="btn-primary">Browse treatments</Link>}
        />
      </div>
    );
  }

  const dept = treatment.department;
  const steps = (treatment.procedure_steps as string[]) ?? [];

  return (
    <div className="pt-28 lg:pt-36 pb-24">
      <section className="container-shell">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 items-start">
          <div>
            <p className="eyebrow mb-4">{dept === 'dental' ? 'Dental Care' : 'Skin Care'}</p>
            <h1 className="text-h2 font-extrabold text-navy-deep text-balance">{treatment.name}</h1>
            <p className="mt-4 text-subtle text-lg leading-relaxed">{treatment.overview || treatment.short_description}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <span className="badge-navy"><Clock className="h-3.5 w-3.5" />{treatment.duration_minutes} min session</span>
              {treatment.typical_sessions && <span className="badge-teal"><CalendarClock className="h-3.5 w-3.5" />{treatment.typical_sessions}</span>}
              {treatment.estimated_price && <span className="badge-slate">{treatment.estimated_price}</span>}
            </div>
            <Link to={`/appointment?treatment=${treatment.id}`} className="btn-primary mt-8">
              Book Consultation <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <img
            src={treatment.image_url || fallbackImg}
            alt={treatment.name}
            className="rounded-card shadow-lift w-full object-cover aspect-[4/3]"
          />
        </div>
      </section>

      <section className="container-shell mt-16 grid lg:grid-cols-2 gap-10">
        <div className="space-y-10">
          {treatment.suitable_for && (
            <div className="card p-7" data-reveal>
              <h2 className="font-display font-bold text-xl text-navy-deep mb-3">Who may be suitable</h2>
              <p className="text-subtle text-[15px] leading-relaxed">{treatment.suitable_for}</p>
            </div>
          )}
          {treatment.recovery_guidance && (
            <div className="card p-7" data-reveal>
              <h2 className="font-display font-bold text-xl text-navy-deep mb-3">Recovery guidance</h2>
              <p className="text-subtle text-[15px] leading-relaxed">{treatment.recovery_guidance}</p>
            </div>
          )}
          {treatment.risks_notes && (
            <div className="card p-7 border-l-4 border-l-amber-400" data-reveal>
              <h2 className="font-display font-bold text-xl text-navy-deep mb-3">Possible risks and limitations</h2>
              <p className="text-subtle text-[15px] leading-relaxed">{treatment.risks_notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-10">
          {steps.length > 0 && (
            <div className="card p-7" data-reveal>
              <h2 className="font-display font-bold text-xl text-navy-deep mb-5">Procedure steps</h2>
              <ol className="space-y-4">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="h-7 w-7 shrink-0 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">{i + 1}</span>
                    <p className="text-[15px] text-subtle">{s}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {treatment.consultation_process && (
            <div className="card p-7" data-reveal>
              <h2 className="font-display font-bold text-xl text-navy-deep mb-3">Consultation process</h2>
              <p className="text-subtle text-[15px] leading-relaxed">{treatment.consultation_process}</p>
            </div>
          )}
        </div>
      </section>

      <section className="container-shell mt-12" data-reveal>
        <div className="rounded-card bg-slate2 border border-line p-6 flex gap-3 items-start max-w-3xl">
          <Info className="h-5 w-5 text-teal-700 mt-0.5 shrink-0" />
          <p className="text-sm text-subtle leading-relaxed">
            This information is general education, not personalized medical advice. Suitability,
            session counts and outcomes vary by individual. Treatment recommendations are made only
            after an in-person clinical assessment, and results cannot be guaranteed.
          </p>
        </div>
      </section>
    </div>
  );
}
