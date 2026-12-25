import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { Testimonial } from '@/services/types';
import { toast } from 'sonner';
import Loader from '@/components/ui/Loader';
import { Check, X, Trash2 } from 'lucide-react';

export default function ReviewsManager() {
  const [reviews, setReviews] = useState<Testimonial[] | null>(null);

  async function load() {
    const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
    setReviews((data as Testimonial[]) ?? []);
  }
  useEffect(() => { load(); }, []);

  async function setApproved(id: string, approved: boolean) {
    const { error } = await supabase.from('testimonials').update({ is_approved: approved }).eq('id', id);
    if (error) { toast.error('Could not update review.'); return; }
    toast.success(approved ? 'Review approved and published.' : 'Review hidden.');
    load();
  }

  async function remove(id: string) {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) { toast.error('Could not delete review.'); return; }
    load();
  }

  return (
    <div className="max-w-4xl">
      <h1 className="font-display font-extrabold text-2xl text-navy-deep mb-6">Review moderation</h1>
      {reviews === null ? <Loader /> : reviews.length === 0 ? (
        <div className="card p-10 text-center text-sm text-subtle">No reviews submitted yet.</div>
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-navy-deep">
                    {r.display_name}
                    <span className="ml-2 text-xs font-normal text-subtle">{r.treatment_tag}</span>
                  </p>
                  <p className="text-xs text-subtle mt-0.5">
                    {r.rating} / 5 · via {r.source} · {new Date(r.created_at).toLocaleDateString()}
                    {r.consent_confirmed ? ' · consent confirmed' : ' · NO CONSENT'}
                  </p>
                </div>
                <span className={r.is_approved ? 'badge-green' : 'badge-amber'}>{r.is_approved ? 'Approved' : 'Pending'}</span>
              </div>
              <p className="mt-3 text-sm text-navy-deep leading-relaxed">{r.review}</p>
              <div className="mt-4 flex gap-2">
                {!r.is_approved && (
                  <button className="btn-primary !h-9 !text-[13px]" onClick={() => setApproved(r.id, true)}>
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {r.is_approved && (
                  <button className="btn-outline !h-9 !text-[13px]" onClick={() => setApproved(r.id, false)}>
                    <X className="h-3.5 w-3.5" /> Unpublish
                  </button>
                )}
                <button className="btn-ghost !h-9 !text-[13px] !text-red-600 hover:!bg-red-50" onClick={() => remove(r.id)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
