import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Calendar, Clock, User, Stethoscope, Sparkles, FileCheck } from 'lucide-react';
import { fetchTreatments, fetchDoctors, fetchClinicHolidays, fetchDoctorLeaves, fetchDoctorAvailability } from '@/services/publicService';
import { bookAppointment, fetchBookedSlots, friendlyBookingError } from '@/services/appointmentService';
import type { Treatment, Doctor, ClinicHoliday, DoctorLeave, DoctorAvailability } from '@/services/types';
import { toISODate, addDaysISO, formatTime, formatDateLong } from '@/utils/dateUtils';
import Loader from '@/components/ui/Loader';

const STEPS = ['Department', 'Treatment', 'Doctor', 'Date', 'Time', 'Details', 'Done'];

const detailsSchema = z.object({
  patient_name: z.string().min(2, 'Please enter the patient full name'),
  patient_phone: z.string().regex(/^[+]?[0-9 ()-]{7,15}$/, 'Please enter a valid phone number'),
  patient_email: z.string().email('Please enter a valid email').or(z.literal('')),
  patient_message: z.string().max(500),
});
type DetailsValues = z.infer<typeof detailsSchema>;

interface BookingResult {
  id: string;
  appointment_id: string;
  status: string;
}

export default function BookingWizard() {
  const [step, setStep] = useState(0);
  const [department, setDepartment] = useState<'dental' | 'skin' | null>(null);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [treatment, setTreatment] = useState<Treatment | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // slot data
  const [holidays, setHolidays] = useState<ClinicHoliday[]>([]);
  const [leaves, setLeaves] = useState<DoctorLeave[]>([]);
  const [availability, setAvailability] = useState<DoctorAvailability[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);

  const [searchParams] = useSearchParams();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<DetailsValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { patient_name: '', patient_phone: '', patient_email: '', patient_message: '' },
  });

  useEffect(() => {
    const tId = searchParams.get('treatment');
    const dId = searchParams.get('doctor');
    (async () => {
      const [allT, allD] = await Promise.all([
        fetchTreatments().catch(() => []),
        fetchDoctors().catch(() => []),
      ]);
      setTreatments(allT);
      setDoctors(allD);
      if (tId) {
        const t = allT.find((x) => x.id === tId);
        if (t) {
          setTreatment(t);
          setDepartment(t.department);
          setStep(2);
        }
      } else if (dId) {
        const d = allD.find((x) => x.id === dId);
        if (d) {
          setDoctor(d);
          setStep(1);
        }
      }
    })();
  }, [searchParams]);

  useEffect(() => {
    fetchClinicHolidays().then(setHolidays).catch(() => null);
  }, []);

  useEffect(() => {
    if (!doctor) return;
    fetchDoctorLeaves(doctor.id).then(setLeaves).catch(() => null);
    fetchDoctorAvailability(doctor.id).then(setAvailability).catch(() => null);
    if (date) fetchBookedSlots(doctor.id, date).then(setBookedSlots).catch(() => null);
  }, [doctor, date]);

  const filteredTreatments = useMemo(
    () => treatments.filter((t) => t.department === department),
    [treatments, department]
  );
  const filteredDoctors = useMemo(() => {
    if (!treatment) return doctors;
    return doctors;
  }, [doctors, treatment]);

  function isDateDisabled(d: Date): boolean {
    const iso = toISODate(d);
    if (iso < toISODate(new Date())) return true;
    if (iso > addDaysISO(60)) return true;
    if (holidays.some((h) => h.holiday_date === iso)) return true;
    if (leaves.some((l) => iso >= l.start_date && iso <= l.end_date)) return true;
    return false;
  }

  function generateSlots(): { period: 'morning' | 'evening'; slots: { time: string; available: boolean }[] }[] {
    if (!doctor || !date || !availability.length) return [];
    const dow = new Date(date + 'T00:00:00').getDay();
    const isoDow = ((dow - 1 + 7) % 7); // Monday=0
    const dayAvail = availability.filter((a) => a.weekday === isoDow);
    if (!dayAvail.length) return [];
    const now = new Date();
    const groups: { period: 'morning' | 'evening'; slots: { time: string; available: boolean }[] }[] = [];
    for (const avail of dayAvail) {
      const slots: { time: string; available: boolean }[] = [];
      let cur = new Date(`${date}T${avail.start_time}`);
      const end = new Date(`${date}T${avail.end_time}`);
      const breakStart = avail.break_start ? new Date(`${date}T${avail.break_start}`) : null;
      const breakEnd = avail.break_end ? new Date(`${date}T${avail.break_end}`) : null;
      while (cur < end) {
        const timeStr = cur.toTimeString().slice(0, 5);
        const inBreak = breakStart && breakEnd && cur >= breakStart && cur < breakEnd;
        const isPast = new Date(`${date}T${timeStr}`) <= now;
        const isBooked = bookedSlots.includes(timeStr);
        slots.push({ time: timeStr, available: !inBreak && !isPast && !isBooked });
        cur = new Date(cur.getTime() + avail.slot_duration_minutes * 60000);
      }
      groups.push({ period: avail.period, slots });
    }
    return groups;
  }

  const onDetailsSubmit = async (values: DetailsValues) => {
    if (!doctor || !treatment || !date || !time) return;
    setSubmitting(true);
    try {
      const res = await bookAppointment({
        doctorId: doctor.id,
        treatmentId: treatment.id,
        date,
        startTime: time,
        patientName: values.patient_name,
        patientPhone: values.patient_phone,
        patientEmail: values.patient_email ?? '',
        patientMessage: values.patient_message ?? '',
      });
      setResult(res);
      setStep(6);
    } catch (err) {
      toast.error(friendlyBookingError(err instanceof Error ? err.message : 'Booking failed. Please try again.'));
      // refresh booked slots in case of a conflict
      if (doctor && date) fetchBookedSlots(doctor.id, date).then(setBookedSlots).catch(() => null);
    } finally {
      setSubmitting(false);
    }
  };

  const canNext = step === 0 ? !!department : step === 1 ? !!treatment : step === 2 ? !!doctor : step === 3 ? !!date : step === 4 ? !!time : true;

  function next() {
    if (!canNext) return;
    setStep((s) => Math.min(s + 1, 6));
  }
  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  const [viewMonth, setViewMonth] = useState(() => new Date());
  useEffect(() => {
    if (date) setViewMonth(new Date(date + 'T00:00:00'));
  }, [date]);

  const calendar = useMemo(() => {
    if (step !== 3) return null;
    return buildCalendar(viewMonth, isDateDisabled, setDate, date, setViewMonth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, viewMonth, date, holidays, leaves]);

  return (
    <div className="max-w-3xl mx-auto">
      {/* progress */}
      <ol className="flex items-center gap-1.5 mb-10" aria-label="Booking progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex-1">
            <div className={`h-1.5 rounded-full transition-colors ${i <= step ? 'bg-teal-600' : 'bg-line'}`} />
            <span className={`hidden sm:block text-[11px] mt-1.5 font-medium ${i <= step ? 'text-teal-700' : 'text-subtle'}`}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="card p-6 sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 0 && (
              <StepShell icon={Stethoscope} title="Which type of care do you need?">
                <div className="grid sm:grid-cols-2 gap-4">
                  {(['dental', 'skin'] as const).map((dep) => (
                    <Selectable
                      key={dep}
                      selected={department === dep}
                      onClick={() => { setDepartment(dep); setTreatment(null); setDoctor(null); }}
                      title={dep === 'dental' ? 'Dental Care' : 'Skin / Dermatology'}
                      subtitle={dep === 'dental' ? 'Teeth, gums and smile treatments' : 'Skin, hair and aesthetic treatments'}
                    />
                  ))}
                </div>
              </StepShell>
            )}

            {step === 1 && (
              <StepShell icon={Sparkles} title="Select treatment">
                {filteredTreatments.length === 0 ? (
                  <p className="text-subtle text-sm">No treatments available in this department yet.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {filteredTreatments.map((t) => (
                      <Selectable
                        key={t.id}
                        selected={treatment?.id === t.id}
                        onClick={() => setTreatment(t)}
                        title={t.name}
                        subtitle={`${t.duration_minutes} min session`}
                      />
                    ))}
                  </div>
                )}
              </StepShell>
            )}

            {step === 2 && (
              <StepShell icon={User} title="Select doctor">
                <div className="grid sm:grid-cols-2 gap-3">
                  {filteredDoctors.map((d) => (
                    <Selectable
                      key={d.id}
                      selected={doctor?.id === d.id}
                      onClick={() => setDoctor(d)}
                      title={d.name}
                      subtitle={`${d.specialization} · ${d.qualifications}`}
                    />
                  ))}
                </div>
              </StepShell>
            )}

            {step === 3 && (
              <StepShell icon={Calendar} title="Choose a date">
                {calendar}
              </StepShell>
            )}

            {step === 4 && (
              <StepShell icon={Clock} title="Choose a time slot">
                {generateSlots().length === 0 ? (
                  <p className="text-subtle text-sm">The doctor has no working hours on the selected date. Please pick another date.</p>
                ) : (
                  generateSlots().map(({ period, slots }) => (
                    <div key={period} className="mb-6">
                      <h3 className="font-display font-bold text-sm uppercase tracking-wider text-navy-deep mb-3">
                        {period === 'morning' ? 'Morning' : 'Evening'}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {slots.map((s) => (
                          <button
                            key={s.time}
                            disabled={!s.available}
                            onClick={() => setTime(s.time)}
                            className={`rounded-lg px-4 py-2.5 text-sm font-medium border transition-all ${
                              time === s.time
                                ? 'bg-teal-700 text-white border-teal-700'
                                : s.available
                                  ? 'bg-white border-line text-navy-deep hover:border-teal-600 hover:text-teal-700'
                                  : 'bg-slate2 border-line text-subtle/50 line-through cursor-not-allowed'
                            }`}
                          >
                            {formatTime(s.time)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </StepShell>
            )}

            {step === 5 && (
              <StepShell icon={FileCheck} title="Your details">
                <form id="booking-details" onSubmit={handleSubmit(onDetailsSubmit)} className="space-y-5" noValidate>
                  <div>
                    <label htmlFor="b-name" className="label">Full name</label>
                    <input id="b-name" className="input" {...register('patient_name')} />
                    {errors.patient_name && <p className="error-text" role="alert">{errors.patient_name.message}</p>}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="b-phone" className="label">Phone number</label>
                      <input id="b-phone" type="tel" className="input" {...register('patient_phone')} />
                      {errors.patient_phone && <p className="error-text" role="alert">{errors.patient_phone.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="b-email" className="label">Email (optional)</label>
                      <input id="b-email" type="email" className="input" {...register('patient_email')} />
                      {errors.patient_email && <p className="error-text" role="alert">{errors.patient_email.message}</p>}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="b-msg" className="label">Message (optional)</label>
                    <textarea id="b-msg" rows={3} className="input !h-auto py-3" {...register('patient_message')} />
                  </div>
                </form>
              </StepShell>
            )}

            {step === 6 && result && (
              <div className="text-center py-6">
                <span className="mx-auto h-16 w-16 rounded-full bg-green-50 text-green-600 flex items-center justify-center mb-6">
                  <Check className="h-8 w-8" />
                </span>
                <h2 className="font-display font-extrabold text-2xl text-navy-deep">Booking submitted!</h2>
                <p className="mt-2 text-subtle text-sm">Your request is pending clinic confirmation. Please save your appointment ID.</p>
                <div className="mt-8 max-w-sm mx-auto card p-6 text-left space-y-2.5 text-sm">
                  <Row label="Appointment ID" value={result.appointment_id} strong />
                  {treatment && <Row label="Treatment" value={treatment.name} />}
                  {doctor && <Row label="Doctor" value={doctor.name} />}
                  {date && <Row label="Date" value={formatDateLong(date)} />}
                  {time && <Row label="Time" value={formatTime(time)} />}
                  <Row label="Status" value={result.status} />
                </div>
                <p className="mt-6 text-xs text-subtle max-w-sm mx-auto">
                  A confirmation is not yet sent by email or SMS — the clinic will confirm your
                  appointment directly. You may also contact us to verify your booking.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {step < 6 && (
          <div className="mt-10 flex justify-between">
            <button onClick={back} disabled={step === 0} className="btn-outline disabled:opacity-40 disabled:cursor-not-allowed">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {step === 5 ? (
              <button type="submit" form="booking-details" disabled={submitting} className="btn-primary disabled:opacity-60">
                {submitting ? 'Booking…' : 'Confirm booking'} <Check className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={next} disabled={!canNext} className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-subtle">{label}</span>
      <span className={strong ? 'font-display font-bold text-teal-700' : 'text-navy-deep font-medium text-right'}>{value}</span>
    </div>
  );
}

function StepShell({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <span className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="font-display font-bold text-xl text-navy-deep">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Selectable({ selected, onClick, title, subtitle }: { selected: boolean; onClick: () => void; title: string; subtitle: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-xl border p-4 transition-all ${
        selected ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600' : 'border-line bg-white hover:border-teal-400'
      }`}
      aria-pressed={selected}
    >
      <span className="font-display font-semibold text-[15px] text-navy-deep">{title}</span>
      <span className="block text-xs text-subtle mt-0.5">{subtitle}</span>
    </button>
  );
}

function buildCalendar(
  current: Date,
  isDisabled: (d: Date) => boolean,
  setDate: (d: string) => void,
  selected: string | null,
  setViewMonth: (d: Date) => void
) {
  const year = current.getFullYear();
  const month = current.getMonth();
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 60);

  const cells: (Date | null)[] = Array(startDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          className="btn-ghost !h-9 !px-3 text-xl"
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          aria-label="Previous month"
        >‹</button>
        <p className="font-display font-bold text-navy-deep">
          {current.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
        <button
          type="button"
          className="btn-ghost !h-9 !px-3 text-xl"
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          aria-label="Next month"
        >›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-subtle mb-2">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const iso = toISODate(d);
          const disabled = isDisabled(d) || d < today || d > maxDate;
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => setDate(iso)}
              className={`aspect-square rounded-lg text-sm font-medium transition-colors ${
                selected === iso
                  ? 'bg-teal-700 text-white'
                  : disabled
                    ? 'text-subtle/40 cursor-not-allowed'
                    : 'hover:bg-teal-50 text-navy-deep'
              }`}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
