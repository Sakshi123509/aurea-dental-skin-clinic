import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { Doctor, DoctorAvailability, DoctorLeave, ClinicHoliday } from '@/services/types';
import { toast } from 'sonner';
import Loader from '@/components/ui/Loader';
import { Plus, Trash2 } from 'lucide-react';
import { WEEKDAY_LABELS } from '@/utils/dateUtils';

export default function AvailabilityManager() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorId, setDoctorId] = useState<string>('');
  const [availability, setAvailability] = useState<DoctorAvailability[]>([]);
  const [leaves, setLeaves] = useState<DoctorLeave[]>([]);
  const [holidays, setHolidays] = useState<ClinicHoliday[]>([]);
  const [loading, setLoading] = useState(true);
  const [newLeave, setNewLeave] = useState({ start_date: '', end_date: '', reason: '' });
  const [newHoliday, setNewHoliday] = useState({ holiday_date: '', reason: '' });

  useEffect(() => {
    supabase.from('doctors').select('*').order('display_order')
      .then(({ data }) => {
        const list = (data as Doctor[]) ?? [];
        setDoctors(list);
        if (list.length) setDoctorId(list[0].id);
        setLoading(false);
      });
    supabase.from('clinic_holidays').select('*').order('holiday_date')
      .then(({ data }) => setHolidays((data as ClinicHoliday[]) ?? []));
  }, []);

  useEffect(() => {
    if (!doctorId) return;
    setAvailability([]);
    supabase.from('doctor_availability').select('*').eq('doctor_id', doctorId).order('weekday')
      .then(({ data }) => setAvailability((data as DoctorAvailability[]) ?? []));
    supabase.from('doctor_leaves').select('*').eq('doctor_id', doctorId)
      .then(({ data }) => setLeaves((data as DoctorLeave[]) ?? []));
  }, [doctorId]);

  async function updateAvail(a: DoctorAvailability, patch: Partial<DoctorAvailability>) {
    const { error } = await supabase.from('doctor_availability').update(patch).eq('id', a.id);
    if (error) { toast.error('Could not update availability.'); return; }
    setAvailability((cur) => cur.map((x) => (x.id === a.id ? { ...x, ...patch } : x)));
  }

  async function addAvailability() {
    // add missing weekday morning+evening defaults
    const existing = new Set(availability.map((a) => `${a.weekday}-${a.period}`));
    const rows = [];
    for (let wd = 0; wd <= 5; wd++) {
      if (!existing.has(`${wd}-morning`)) rows.push({ doctor_id: doctorId, weekday: wd, period: 'morning', start_time: '10:00', end_time: '13:00', slot_duration_minutes: 30 });
      if (!existing.has(`${wd}-evening`)) rows.push({ doctor_id: doctorId, weekday: wd, period: 'evening', start_time: '17:00', end_time: '20:00', slot_duration_minutes: 30 });
    }
    if (!rows.length) { toast.info('All standard slots already exist for this doctor.'); return; }
    const { error } = await supabase.from('doctor_availability').insert(rows);
    if (error) { toast.error('Could not add availability.'); return; }
    toast.success('Standard weekly hours added (Mon–Sat).');
    const { data } = await supabase.from('doctor_availability').select('*').eq('doctor_id', doctorId).order('weekday');
    setAvailability((data as DoctorAvailability[]) ?? []);
  }

  async function removeAvail(id: string) {
    const { error } = await supabase.from('doctor_availability').delete().eq('id', id);
    if (error) { toast.error('Could not remove slot.'); return; }
    setAvailability((cur) => cur.filter((a) => a.id !== id));
  }

  async function addLeave() {
    if (!newLeave.start_date || !newLeave.end_date) { toast.error('Please choose both dates.'); return; }
    const { error } = await supabase.from('doctor_leaves').insert({ ...newLeave, doctor_id: doctorId });
    if (error) { toast.error('Could not add leave.'); return; }
    toast.success('Leave added.');
    setNewLeave({ start_date: '', end_date: '', reason: '' });
    supabase.from('doctor_leaves').select('*').eq('doctor_id', doctorId)
      .then(({ data }) => setLeaves((data as DoctorLeave[]) ?? []));
  }

  async function removeLeave(id: string) {
    await supabase.from('doctor_leaves').delete().eq('id', id);
    setLeaves((cur) => cur.filter((l) => l.id !== id));
  }

  async function addHoliday() {
    if (!newHoliday.holiday_date) { toast.error('Please choose a date.'); return; }
    const { error } = await supabase.from('clinic_holidays').insert(newHoliday);
    if (error) { toast.error(error.message.includes('unique') ? 'That date is already blocked.' : 'Could not add holiday.'); return; }
    toast.success('Clinic holiday added.');
    setNewHoliday({ holiday_date: '', reason: '' });
    supabase.from('clinic_holidays').select('*').order('holiday_date')
      .then(({ data }) => setHolidays((data as ClinicHoliday[]) ?? []));
  }

  async function removeHoliday(id: string) {
    await supabase.from('clinic_holidays').delete().eq('id', id);
    setHolidays((cur) => cur.filter((h) => h.id !== id));
  }

  if (loading) return <Loader />;

  return (
    <div className="max-w-5xl">
      <h1 className="font-display font-extrabold text-2xl text-navy-deep mb-6">Availability &amp; Leave</h1>

      <div className="mb-6">
        <label className="label" htmlFor="doc-select">Doctor</label>
        <select id="doc-select" className="input max-w-xs" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
          {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg text-navy-deep">Weekly working hours</h2>
          <button className="btn-outline !h-9 !text-[13px]" onClick={addAvailability}><Plus className="h-3.5 w-3.5" /> Add Mon–Sat defaults</button>
        </div>
        {availability.length === 0 ? (
          <p className="text-sm text-subtle card p-6">No weekly hours set for this doctor yet.</p>
        ) : (
          <div className="space-y-2">
            {availability.map((a) => (
              <div key={a.id} className="card p-3.5 flex flex-wrap items-center gap-3 text-sm">
                <span className="w-24 font-medium text-navy-deep">{WEEKDAY_LABELS[a.weekday]}</span>
                <span className="badge-slate">{a.period}</span>
                <label className="flex items-center gap-1.5 text-xs text-subtle">
                  Start <input type="time" className="input !h-8 !w-28 text-xs" value={a.start_time} onChange={(e) => updateAvail(a, { start_time: e.target.value })} />
                </label>
                <label className="flex items-center gap-1.5 text-xs text-subtle">
                  End <input type="time" className="input !h-8 !w-28 text-xs" value={a.end_time} onChange={(e) => updateAvail(a, { end_time: e.target.value })} />
                </label>
                <label className="flex items-center gap-1.5 text-xs text-subtle">
                  Slot <input type="number" min={10} className="input !h-8 !w-20 text-xs" value={a.slot_duration_minutes} onChange={(e) => updateAvail(a, { slot_duration_minutes: Number(e.target.value) })} /> min
                </label>
                <button onClick={() => removeAvail(a.id)} className="ml-auto p-1.5 text-red-600 hover:bg-red-50 rounded-md" aria-label="Remove slot">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-10 grid lg:grid-cols-2 gap-8">
        <div>
          <h2 className="font-display font-bold text-lg text-navy-deep mb-4">Doctor leave</h2>
          <div className="card p-5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-subtle">From <input type="date" className="input !h-10 text-sm" value={newLeave.start_date} onChange={(e) => setNewLeave({ ...newLeave, start_date: e.target.value })} /></label>
              <label className="text-xs text-subtle">To <input type="date" className="input !h-10 text-sm" value={newLeave.end_date} onChange={(e) => setNewLeave({ ...newLeave, end_date: e.target.value })} /></label>
            </div>
            <input className="input !h-10 text-sm" placeholder="Reason (optional)" value={newLeave.reason} onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })} />
            <button className="btn-primary !h-10 w-full" onClick={addLeave}>Add leave</button>
            <ul className="divide-y divide-line">
              {leaves.map((l) => (
                <li key={l.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-navy-deep">{l.start_date} → {l.end_date} {l.reason && <span className="text-subtle">· {l.reason}</span>}</span>
                  <button onClick={() => removeLeave(l.id)} className="text-red-600 hover:bg-red-50 rounded p-1" aria-label="Remove leave"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <h2 className="font-display font-bold text-lg text-navy-deep mb-4">Clinic holidays</h2>
          <div className="card p-5 space-y-3">
            <div className="flex gap-3">
              <input type="date" className="input !h-10 text-sm" value={newHoliday.holiday_date} onChange={(e) => setNewHoliday({ ...newHoliday, holiday_date: e.target.value })} />
              <input className="input !h-10 text-sm" placeholder="Reason" value={newHoliday.reason} onChange={(e) => setNewHoliday({ ...newHoliday, reason: e.target.value })} />
            </div>
            <button className="btn-primary !h-10 w-full" onClick={addHoliday}>Add holiday</button>
            <ul className="divide-y divide-line">
              {holidays.map((h) => (
                <li key={h.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-navy-deep">{h.holiday_date} {h.reason && <span className="text-subtle">· {h.reason}</span>}</span>
                  <button onClick={() => removeHoliday(h.id)} className="text-red-600 hover:bg-red-50 rounded p-1" aria-label="Remove holiday"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
