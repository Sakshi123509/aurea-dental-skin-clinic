import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/context/AuthContext';
import { useAppointments, StatsCard } from '@/dashboard/components/AppointmentTable';
import { CalendarDays, Clock, CheckCircle2, XCircle, Stethoscope, Sparkles, Inbox, Hourglass } from 'lucide-react';
import { todayISO } from '@/utils/dateUtils';

export default function DashboardOverview() {
  const { profile } = useAuth();
  const { appointments } = useAppointments();
  const [counts, setCounts] = useState({ doctors: 0, treatments: 0, inquiries: 0 });

  useEffect(() => {
    (async () => {
      const [d, t, i] = await Promise.all([
        supabase.from('doctors').select('id', { count: 'exact', head: true }),
        supabase.from('treatments').select('id', { count: 'exact', head: true }),
        supabase.from('patient_inquiries').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ]);
      setCounts({
        doctors: d.count ?? 0,
        treatments: t.count ?? 0,
        inquiries: i.count ?? 0,
      });
    })();
  }, []);

  if (appointments === null) return <div className="py-16"><LoaderInline /></div>;

  const today = todayISO();
  const appts = appointments ?? [];
  const todays = appts.filter((a) => a.appointment_date === today);
  const pending = appts.filter((a) => a.status === 'pending');
  const confirmed = appts.filter((a) => a.status === 'confirmed');
  const completed = appts.filter((a) => a.status === 'completed');
  const cancelled = appts.filter((a) => a.status === 'cancelled');

  return (
    <div>
      <h1 className="font-display font-extrabold text-2xl text-navy-deep mb-1">
        Welcome back{profile?.full_name ? `, ${profile.full_name}` : ''}
      </h1>
      <p className="text-sm text-subtle mb-8">Here's today at a glance.</p>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard icon={CalendarDays} label="Today's appointments" value={todays.length} />
        <StatsCard icon={Hourglass} label="Pending requests" value={pending.length} tone="amber" />
        <StatsCard icon={Clock} label="Confirmed" value={confirmed.length} tone="navy" />
        <StatsCard icon={CheckCircle2} label="Completed" value={completed.length} tone="green" />
        <StatsCard icon={XCircle} label="Cancelled" value={cancelled.length} tone="red" />
        <StatsCard icon={Stethoscope} label="Doctors" value={counts.doctors} tone="navy" />
        <StatsCard icon={Sparkles} label="Treatments" value={counts.treatments} tone="teal" />
        <StatsCard icon={Inbox} label="New inquiries" value={counts.inquiries} tone="amber" />
      </div>

      <div className="mt-10 grid lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-navy-deep">Today's schedule</h2>
            <Link to="/dashboard/appointments" className="text-sm text-teal-700 font-medium">View all</Link>
          </div>
          {todays.length === 0 ? (
            <EmptyStateInline text="No appointments scheduled for today." />
          ) : (
            <ul className="space-y-2.5">
              {todays.slice(0, 6).map((a) => (
                <li key={a.id} className="card p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-navy-deep text-sm">{a.patient_name}</p>
                    <p className="text-xs text-subtle">{a.treatment?.name ?? ''} · {a.doctor?.name ?? ''}</p>
                  </div>
                  <span className="text-xs font-semibold text-teal-700">{a.start_time.slice(0, 5)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-navy-deep">Pending requests</h2>
          </div>
          {pending.length === 0 ? (
            <EmptyStateInline text="No pending requests — all caught up." />
          ) : (
            <ul className="space-y-2.5">
              {pending.slice(0, 6).map((a) => (
                <li key={a.id} className="card p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-navy-deep text-sm">{a.patient_name}</p>
                    <p className="text-xs text-subtle">{a.appointment_date} · {a.start_time.slice(0, 5)}</p>
                  </div>
                  <Link to="/dashboard/appointments" className="text-xs font-semibold text-teal-700">Review</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function LoaderInline() {
  return <div className="text-subtle text-sm">Loading…</div>;
}

function EmptyStateInline({ text }: { text: string }) {
  return (
    <div className="card p-8 text-center text-sm text-subtle">{text}</div>
  );
}
