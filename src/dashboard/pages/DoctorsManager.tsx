import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { Doctor } from '@/services/types';
import { toast } from 'sonner';
import Modal from '@/components/ui/Modal';
import Loader from '@/components/ui/Loader';
import { Plus, Pencil, Power } from 'lucide-react';

const EMPTY: Partial<Doctor> = {
  name: '', qualifications: '', designation: '', specialization: '',
  experience_years: 0, biography: '', profile_image: '', consultation_information: '',
  languages_spoken: '', is_active: true,
};

export default function DoctorsManager() {
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);
  const [editing, setEditing] = useState<Partial<Doctor> | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase.from('doctors').select('*').order('display_order');
    setDoctors((data as Doctor[]) ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    const q = editing.id
      ? supabase.from('doctors').update(editing).eq('id', editing.id)
      : supabase.from('doctors').insert(editing);
    const { error } = await q;
    setSaving(false);
    if (error) { toast.error('Could not save doctor profile.'); return; }
    toast.success('Doctor saved.');
    setEditing(null);
    load();
  }

  async function toggleActive(d: Doctor) {
    const { error } = await supabase.from('doctors').update({ is_active: !d.is_active }).eq('id', d.id);
    if (error) { toast.error('Could not update doctor.'); return; }
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-extrabold text-2xl text-navy-deep">Doctors</h1>
        <button className="btn-primary !h-10" onClick={() => setEditing({ ...EMPTY })}>
          <Plus className="h-4 w-4" /> Add doctor
        </button>
      </div>

      {doctors === null ? <Loader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Qualifications</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d.id} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-3 font-medium text-navy-deep">{d.name}</td>
                  <td className="px-4 py-3 text-subtle">{d.qualifications}</td>
                  <td className="px-4 py-3 text-subtle">{d.specialization}</td>
                  <td className="px-4 py-3"><span className={d.is_active ? 'badge-green' : 'badge-slate'}>{d.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => setEditing(d)} className="p-1.5 rounded-md text-teal-700 hover:bg-teal-50" aria-label={`Edit ${d.name}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => toggleActive(d)} className="p-1.5 rounded-md text-amber-600 hover:bg-amber-50" aria-label={`Toggle ${d.name}`}>
                        <Power className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit doctor' : 'Add doctor'} wide>
        {editing && (
          <div className="grid sm:grid-cols-2 gap-4">
            <F label="Full name"><input className="input" value={editing.name ?? ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></F>
            <F label="Qualifications"><input className="input" placeholder="BDS, MDS" value={editing.qualifications ?? ''} onChange={(e) => setEditing({ ...editing, qualifications: e.target.value })} /></F>
            <F label="Designation"><input className="input" value={editing.designation ?? ''} onChange={(e) => setEditing({ ...editing, designation: e.target.value })} /></F>
            <F label="Specialization"><input className="input" value={editing.specialization ?? ''} onChange={(e) => setEditing({ ...editing, specialization: e.target.value })} /></F>
            <F label="Experience (years)"><input type="number" className="input" value={editing.experience_years ?? 0} onChange={(e) => setEditing({ ...editing, experience_years: Number(e.target.value) })} /></F>
            <F label="Languages spoken"><input className="input" value={editing.languages_spoken ?? ''} onChange={(e) => setEditing({ ...editing, languages_spoken: e.target.value })} /></F>
            <F label="Photo URL"><input className="input" value={editing.profile_image ?? ''} onChange={(e) => setEditing({ ...editing, profile_image: e.target.value })} /></F>
            <F label="Consultation information"><input className="input" value={editing.consultation_information ?? ''} onChange={(e) => setEditing({ ...editing, consultation_information: e.target.value })} /></F>
            <div className="sm:col-span-2"><F label="Biography"><textarea rows={3} className="input !h-auto py-3" value={editing.biography ?? ''} onChange={(e) => setEditing({ ...editing, biography: e.target.value })} /></F></div>
            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save doctor'}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
