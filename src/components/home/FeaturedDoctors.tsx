import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { fetchDoctors } from '@/services/publicService';
import type { Doctor } from '@/services/types';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import { IMAGES } from '@/assets/images';

const DOCTOR_IMAGES = [
  IMAGES.doctor1,
  IMAGES.doctor2,
  IMAGES.doctor3,
  IMAGES.doctor4,
];

export function DoctorCard({ doctor, index = 0 }: { doctor: Doctor; index?: number }) {
  const img = doctor.profile_image || DOCTOR_IMAGES[index % DOCTOR_IMAGES.length];
  return (
    <article className="card overflow-hidden group hover:shadow-lift transition-shadow duration-300">
      <div className="relative aspect-[4/4.6] overflow-hidden bg-slate2">
        <img
          src={img}
          alt={`Portrait of ${doctor.name}`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute bottom-3 left-3 badge bg-white/95 backdrop-blur text-navy-deep">
          {doctor.qualifications}
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display font-bold text-lg text-navy-deep">{doctor.name}</h3>
        <p className="text-sm text-teal-700 font-medium mt-0.5">{doctor.designation}</p>
        <p className="text-sm text-subtle mt-2">{doctor.specialization}</p>
        <p className="text-xs text-subtle mt-3 flex items-center gap-1.5">
          <GraduationCap className="h-3.5 w-3.5 text-teal-700" />
          {doctor.experience_years}+ years experience
        </p>
        <div className="mt-5 flex gap-2">
          <Link to={`/doctors/${doctor.id}`} className="btn-outline flex-1 !h-10 !text-[13px]">
            View Profile
          </Link>
          <Link to={`/appointment?doctor=${doctor.id}`} className="btn-primary flex-1 !h-10 !text-[13px]">
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function FeaturedDoctors() {
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);

  useEffect(() => {
    fetchDoctors().then(setDoctors).catch(() => setDoctors([]));
  }, []);

  return (
    <section className="py-section">
      <div className="container-shell">
        <div className="max-w-2xl mx-auto text-center" data-reveal>
          <p className="eyebrow justify-center">Our Team</p>
          <h2 className="text-h2 font-extrabold text-navy-deep mt-4 text-balance">Meet your specialists.</h2>
          <p className="mt-4 text-subtle">
            Experienced professionals across dental care and dermatology, dedicated to comfortable,
            personalized treatment.
          </p>
        </div>

        {doctors === null ? (
          <Loader label="Loading doctors" />
        ) : doctors.length === 0 ? (
          <EmptyState title="Doctor profiles coming soon" />
        ) : (
          <div data-reveal-stagger className="mt-12 grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {doctors.slice(0, 4).map((d, index) => (
              <DoctorCard key={d.id} doctor={d} index={index} />
            ))}
          </div>
        )}

        {doctors && doctors.length > 4 && (
          <div className="mt-10 text-center">
            <Link to="/doctors" className="btn-outline">View All Doctors</Link>
          </div>
        )}
      </div>
    </section>
  );
}
