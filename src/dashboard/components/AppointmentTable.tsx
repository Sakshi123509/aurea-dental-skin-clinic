import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/context/AuthContext';
import type { Appointment } from '@/services/types';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import { formatTime, formatDateShort, todayISO } from '@/utils/dateUtils';
import { statusBadgeClass } from '@/utils/formatters';
import { CalendarDays, User, ClipboardList } from 'lucide-react';

export function useAppointments() {
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);

  const load = async () => {
    const query = supabase
      .from('appointments')
      .select('*, doctor:doctors!appointments_doctor_id_fkey(name), treatment:treatments!appointments_treatment_id_fkey(name, department)')
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: true });
    const { data, error } = await query;
    if (error) {
      setAppointments([]);
      return;
    }
    setAppointments((data as unknown as Appointment[]) ?? []);
  };

  useEffect(() => {
    if (profile) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  return { appointments, reload: load };
}

export function AppointmentTable({ appointments, onUpdateStatus, showActions = true }: {
  appointments: Appointment[] | null;
  onUpdateStatus?: (id: string, status: string) => void;
  showActions?: boolean;
}) {
  if (appointments === null) return <Loader label="Loading appointments" />;
  if (appointments.length === 0) return <EmptyState title="No appointments found" icon={<CalendarDays className="h-6 w-6" />} />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
            <th className="px-4 py-3 font-medium">ID</th>
            <th className="px-4 py-3 font-medium">Patient</th>
            <th className="px-4 py-3 font-medium">Doctor</th>
            <th className="px-4 py-3 font-medium">Treatment</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Time</th>
            <th className="px-4 py-3 font-medium">Status</th>
            {showActions && onUpdateStatus && <th className="px-4 py-3 font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id} className="border-b border-line/60 last:border-0 hover:bg-slate2/50">
              <td className="px-4 py-3 font-mono text-xs text-teal-700">{a.appointment_id}</td>
              <td className="px-4 py-3">
                <span className="font-medium text-navy-deep">{a.patient_name}</span>
                <span className="block text-xs text-subtle">{a.patient_phone}</span>
              </td>
              <td className="px-4 py-3 text-subtle">{a.doctor?.name ?? '—'}</td>
              <td className="px-4 py-3 text-subtle">{a.treatment?.name ?? '—'}</td>
              <td className="px-4 py-3 text-subtle whitespace-nowrap">{formatDateShort(a.appointment_date)}</td>
              <td className="px-4 py-3 text-subtle whitespace-nowrap">{formatTime(a.start_time)}</td>
              <td className="px-4 py-3"><span className={statusBadgeClass(a.status)}>{a.status}</span></td>
              {showActions && onUpdateStatus && (
                <td className="px-4 py-3">
                  <StatusActions current={a.status} id={a.id} onUpdate={onUpdateStatus} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusActions({ current, id, onUpdate }: { current: string; id: string; onUpdate: (id: string, status: string) => void }) {
  const options: { value: string; label: string }[] = [];
  if (current === 'pending') {
    options.push({ value: 'confirmed', label: 'Confirm' }, { value: 'cancelled', label: 'Cancel' });
  } else if (current === 'confirmed' || current === 'rescheduled') {
    options.push({ value: 'completed', label: 'Complete' }, { value: 'rescheduled', label: 'Reschedule' }, { value: 'cancelled', label: 'Cancel' });
  }
  if (!options.length) return <span className="text-xs text-subtle">—</span>;
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onUpdate(id, o.value)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            o.value === 'cancelled' ? 'text-red-600 hover:bg-red-50' : 'text-teal-700 hover:bg-teal-50'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function StatsCard({ icon: Icon, label, value, tone = 'teal' }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  tone?: 'teal' | 'navy' | 'amber' | 'red' | 'green';
}) {
  const tones: Record<string, string> = {
    teal: 'bg-teal-50 text-teal-700',
    navy: 'bg-navy-50 text-navy-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600',
  };
  return (
    <div className="card p-5 flex items-center gap-4">
      <span className={`h-12 w-12 rounded-xl flex items-center justify-center ${tones[tone]}`}>
        <Icon className="h-5.5 w-5.5 h-[22px] w-[22px]" />
      </span>
      <div>
        <p className="text-xs text-subtle font-medium uppercase tracking-wide">{label}</p>
        <p className="font-display font-extrabold text-2xl text-navy-deep">{value}</p>
      </div>
    </div>
  );
}

export { User, ClipboardList };
