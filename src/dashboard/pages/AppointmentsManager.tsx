import { useMemo, useState } from 'react';
import { supabase } from '@/services/supabase';
import { useAppointments, AppointmentTable } from '@/dashboard/components/AppointmentTable';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Copy, MessageCircle } from 'lucide-react';

export default function AppointmentsManager() {
  const { appointments, reload } = useAppointments();
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const canManage = profile?.role === 'admin' || profile?.role === 'receptionist';

  const filtered = useMemo(() => {
    let list = appointments ?? [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((a) =>
        a.patient_name.toLowerCase().includes(q) ||
        a.patient_phone.includes(q) ||
        a.appointment_id.toLowerCase().includes(q)
      );
    }
    if (doctorFilter) list = list.filter((a) => a.doctor_id === doctorFilter);
    if (statusFilter) list = list.filter((a) => a.status === statusFilter);
    if (dateFilter) list = list.filter((a) => a.appointment_date === dateFilter);
    return list;
  }, [appointments, search, doctorFilter, statusFilter, dateFilter]);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
    if (error) {
      toast.error('Could not update the appointment.');
      return;
    }
    toast.success(`Appointment ${status}.`);
    reload();
  }

  const doctorIds = Array.from(new Set((appointments ?? []).map((a) => a.doctor_id)));

  return (
    <div>
      <h1 className="font-display font-extrabold text-2xl text-navy-deep mb-6">Appointments</h1>

      <div className="card p-4 mb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          className="input !h-10 text-sm"
          placeholder="Search patient or ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search appointments"
        />
        <select className="input !h-10 text-sm" value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)} aria-label="Filter by doctor">
          <option value="">All doctors</option>
          {doctorIds.map((id) => (
            <option key={id} value={id}>{(appointments ?? []).find((a) => a.doctor_id === id)?.doctor?.name ?? id}</option>
          ))}
        </select>
        <select className="input !h-10 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {['pending', 'confirmed', 'rescheduled', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input
          type="date"
          className="input !h-10 text-sm"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
        />
      </div>

      <AppointmentTable
        appointments={filtered}
        onUpdateStatus={canManage ? updateStatus : undefined}
      />

      {filtered.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            className="btn-outline !h-9 !text-[13px]"
            onClick={() => {
              const first = filtered[0];
              navigator.clipboard?.writeText(first.appointment_id);
              toast.success('Appointment ID copied');
            }}
          >
            <Copy className="h-3.5 w-3.5" /> Copy first ID
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent('Reminder: you have an upcoming appointment at the clinic.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline !h-9 !text-[13px]"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp reminder (first row)
          </a>
        </div>
      )}
    </div>
  );
}
