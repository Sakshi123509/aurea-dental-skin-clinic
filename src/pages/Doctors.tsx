import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GraduationCap, Languages, Clock, ArrowRight } from 'lucide-react';
import { fetchDoctors, fetchDoctorBySlug } from '@/services/publicService';
import type { Doctor } from '@/services/types';
import { useScrollReveal } from '@/animations/gsapConfig';
import { DoctorCard } from '@/components/home/FeaturedDoctors';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import { IMAGES } from '@/assets/images';

const DOCTOR_IMAGES = [
  IMAGES.doctor1,
  IMAGES.doctor2,
  IMAGES.doctor3,
  IMAGES.doctor4,
];

export function DoctorsList() {
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);

  useEffect(() => {
    fetchDoctors().then(setDoctors).catch(() => setDoctors([]));
  }, []);

  return (
    <div ref={scope} className="pt-28 lg:pt-36 pb-24">
      <section className="container-shell">
        <p className="eyebrow mb-4" data-reveal>Our Doctors</p>
        <h1 className="text-h2 font-extrabold text-navy-deep max-w-2xl text-balance" data-reveal>
          Specialists who put you first.
        </h1>
        {doctors === null ? (
          <Loader label="Loading doctors" />
        ) : doctors.length === 0 ? (
          <EmptyState title="Doctor profiles coming soon" />
        ) : (
          <div data-reveal-stagger className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.map((d, index) => (
              <DoctorCard key={d.id} doctor={d} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function DoctorDetail() {
  const { id } = useParams<{ id: string }>();
  const [doctor, setDoctor] = useState<Doctor | null | 'loading'>('loading');
  const [fallbackImg, setFallbackImg] = useState<string>(IMAGES.doctor1);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!id) return;
    fetchDoctorBySlug(id).then(setDoctor);
    fetchDoctors()
      .then((list) => {
        const idx = list.findIndex((d) => d.id === id);
        if (idx >= 0) {
          setFallbackImg(DOCTOR_IMAGES[idx % DOCTOR_IMAGES.length]);
        }
      })
      .catch(() => {});
  }, [id]);

  if (doctor === 'loading') return <div className="pt-40"><Loader label="Loading profile" /></div>;
  if (!doctor) {
    return (
      <div className="pt-40 container-shell">
        <EmptyState
          title="Doctor not found"
          description="This profile may have been deactivated."
          action={<Link to="/doctors" className="btn-primary">All doctors</Link>}
        />
      </div>
    );
  }

  return (
    <div className="pt-28 lg:pt-36 pb-24">
      <section className="container-shell grid lg:grid-cols-[1fr_1.6fr] gap-12 items-start">
        <img
          src={doctor.profile_image || fallbackImg}
          alt={`Portrait of ${doctor.name}`}
          className="rounded-card shadow-lift w-full object-cover object-top aspect-[4/5]"
        />
        <div>
          <p className="eyebrow mb-4">{doctor.designation}</p>
          <h1 className="text-h2 font-extrabold text-navy-deep">{doctor.name}</h1>
          <p className="mt-3 text-lg text-teal-700 font-medium">{doctor.qualifications}</p>
          <p className="mt-2 text-subtle">{doctor.specialization}</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <span className="badge-navy"><GraduationCap className="h-3.5 w-3.5" />{doctor.experience_years}+ years experience</span>
            {doctor.languages_spoken && <span className="badge-teal"><Languages className="h-3.5 w-3.5" />{doctor.languages_spoken}</span>}
          </div>
          {doctor.biography && <p className="mt-6 text-[15.5px] text-subtle leading-relaxed">{doctor.biography}</p>}
          {doctor.consultation_information && (
            <div className="mt-6 card p-5 flex items-start gap-3">
              <Clock className="h-5 w-5 text-teal-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-display font-semibold text-sm text-navy-deep">Consultation timings</p>
                <p className="text-sm text-subtle mt-0.5">{doctor.consultation_information}</p>
              </div>
            </div>
          )}
          <Link to={`/appointment?doctor=${doctor.id}`} className="btn-primary mt-8">
            Book Consultation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
