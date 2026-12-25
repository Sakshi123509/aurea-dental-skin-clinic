import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { Inquiry } from '@/services/types';
import { toast } from 'sonner';
import Loader from '@/components/ui/Loader';
import { Check } from 'lucide-react';

export default function InquiriesManager() {
  const [inquiries, setInquiries] = useState<Inquiry[] | null>(null);
  const [search, setSearch] = useState('');

  async function load() {
    const { data } = await supabase.from('patient_inquiries').select('*').order('created_at', { ascending: false });
    setInquiries((data as Inquiry[]) ?? []);
  }
  useEffect(() => { load(); }, []);

  async function update(id: string, patch: Partial<Inquiry>) {
    const { error } = await supabase.from('patient_inquiries').update(patch).eq('id', id);
    if (error) { toast.error('Could not update inquiry.'); return; }
    load();
  }

  const filtered = (inquiries ?? []).filter((i) =>
    !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.message.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-display font-extrabold text-2xl text-navy-deep">Patient inquiries</h1>
        <input
          className="input !h-10 max-w-xs text-sm"
          placeholder="Search…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search inquiries"
        />
      </div>

      {inquiries === null ? <Loader /> : filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-subtle">No inquiries yet.</div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((i) => (
            <li key={i.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-navy-deep">{i.name}</p>
                  <p className="text-xs text-subtle mt-0.5">{i.email} · {i.phone} · {new Date(i.created_at).toLocaleDateString()}</p>
                </div>
                <span className={i.status === 'resolved' ? 'badge-green' : 'badge-amber'}>{i.status}</span>
              </div>
              {i.subject && <p className="mt-2 text-sm font-medium text-navy-deep">{i.subject}</p>}
              <p className="mt-1 text-sm text-subtle leading-relaxed">{i.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {i.status === 'pending' && (
                  <button className="btn-primary !h-9 !text-[13px]" onClick={() => update(i.id, { status: 'resolved' })}>
                    <Check className="h-3.5 w-3.5" /> Mark resolved
                  </button>
                )}
                {i.status === 'resolved' && (
                  <button className="btn-outline !h-9 !text-[13px]" onClick={() => update(i.id, { status: 'pending' })}>
                    Reopen
                  </button>
                )}
                <input
                  className="input !h-9 max-w-xs text-[13px]"
                  placeholder="Internal note (staff only)…"
                  defaultValue={i.internal_notes}
                  onBlur={(e) => e.target.value !== i.internal_notes && update(i.id, { internal_notes: e.target.value })}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
