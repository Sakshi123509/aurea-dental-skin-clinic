import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { Treatment } from '@/services/types';
import { toast } from 'sonner';
import Modal from '@/components/ui/Modal';
import Loader from '@/components/ui/Loader';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const EMPTY: Partial<Treatment> = {
  name: '', slug: '', department: 'dental', short_description: '', overview: '',
  duration_minutes: 30, typical_sessions: '', estimated_price: '', image_url: '',
  recovery_guidance: '', risks_notes: '', suitable_for: '', consultation_process: '',
  is_active: true,
};

export default function TreatmentsManager() {
  const [treatments, setTreatments] = useState<Treatment[] | null>(null);
  const [editing, setEditing] = useState<Partial<Treatment> | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await supabase.from('treatments').select('*').order('display_order');
    setTreatments((data as Treatment[]) ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    const payload = {
      ...editing,
      slug: editing.slug || editing.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      procedure_steps: (editing.procedure_steps as string[]) ?? [],
    };
    const q = editing.id
      ? supabase.from('treatments').update(payload).eq('id', editing.id)
      : supabase.from('treatments').insert(payload);
    const { error } = await q;
    setSaving(false);
    if (error) {
      toast.error(error.message.includes('unique') ? 'A treatment with this slug already exists.' : 'Could not save treatment.');
      return;
    }
    toast.success('Treatment saved.');
    setEditing(null);
    load();
  }

  async function remove(id: string) {
    // deactivate instead of delete to preserve appointment references
    const { error } = await supabase.from('treatments').update({ is_active: false }).eq('id', id);
    if (error) { toast.error('Could not deactivate treatment.'); return; }
    toast.success('Treatment deactivated.');
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-extrabold text-2xl text-navy-deep">Treatments</h1>
        <button className="btn-primary !h-10" onClick={() => setEditing({ ...EMPTY })}>
          <Plus className="h-4 w-4" /> Add treatment
        </button>
      </div>

      {treatments === null ? <Loader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {treatments.map((t) => (
                <tr key={t.id} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-3 font-medium text-navy-deep">{t.name}</td>
                  <td className="px-4 py-3 capitalize text-subtle">{t.department}</td>
                  <td className="px-4 py-3 text-subtle">{t.duration_minutes} min</td>
                  <td className="px-4 py-3">
                    <span className={t.is_active ? 'badge-green' : 'badge-slate'}>{t.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => setEditing(t)} className="p-1.5 rounded-md text-teal-700 hover:bg-teal-50" aria-label={`Edit ${t.name}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      {t.is_active && (
                        <button onClick={() => remove(t.id)} className="p-1.5 rounded-md text-red-600 hover:bg-red-50" aria-label={`Deactivate ${t.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit treatment' : 'Add treatment'} wide>
        {editing && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Name"><input className="input" value={editing.name ?? ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Department">
              <select className="input" value={editing.department} onChange={(e) => setEditing({ ...editing, department: e.target.value as Treatment['department'] })}>
                <option value="dental">Dental</option>
                <option value="skin">Skin</option>
              </select>
            </Field>
            <Field label="Short description"><input className="input" value={editing.short_description} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} /></Field>
            <Field label="Duration (minutes)"><input type="number" className="input" value={editing.duration_minutes ?? 30} onChange={(e) => setEditing({ ...editing, duration_minutes: Number(e.target.value) })} /></Field>
            <Field label="Typical sessions"><input className="input" value={editing.typical_sessions} onChange={(e) => setEditing({ ...editing, typical_sessions: e.target.value })} /></Field>
            <Field label="Estimated price"><input className="input" value={editing.estimated_price} onChange={(e) => setEditing({ ...editing, estimated_price: e.target.value })} /></Field>
            <Field label="Image URL"><input className="input" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} /></Field>
            <Field label="Overview (full)"><textarea rows={3} className="input !h-auto py-3" value={editing.overview} onChange={(e) => setEditing({ ...editing, overview: e.target.value })} /></Field>
            <Field label="Who may be suitable"><textarea rows={2} className="input !h-auto py-3" value={editing.suitable_for} onChange={(e) => setEditing({ ...editing, suitable_for: e.target.value })} /></Field>
            <Field label="Recovery guidance"><textarea rows={2} className="input !h-auto py-3" value={editing.recovery_guidance} onChange={(e) => setEditing({ ...editing, recovery_guidance: e.target.value })} /></Field>
            <Field label="Risks / limitations"><textarea rows={2} className="input !h-auto py-3" value={editing.risks_notes} onChange={(e) => setEditing({ ...editing, risks_notes: e.target.value })} /></Field>
            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save treatment'}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
