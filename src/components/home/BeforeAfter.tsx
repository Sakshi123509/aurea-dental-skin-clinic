import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Maximize2 } from 'lucide-react';
import { fetchGallery } from '@/services/publicService';
import type { BeforeAfterItem } from '@/services/types';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import { IMAGES } from '@/assets/images';

const FILTERS = ['All', 'Dental', 'Skin', 'Smile Transformation', 'Acne Treatment', 'Skin Rejuvenation'];

export function BeforeAfterSlider({
  before,
  after,
  title,
  caption,
  large,
}: {
  before: string;
  after: string;
  title: string;
  caption?: string;
  large?: boolean;
}) {
  const [pos, setPos] = useState(50);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(100, Math.max(0, pct)));
  };

  useEffect(() => {
    const move = (e: PointerEvent) => dragging.current && setFromClientX(e.clientX);
    const up = () => (dragging.current = false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <figure>
      <div
        ref={wrapRef}
        className={`relative overflow-hidden rounded-card select-none ${large ? 'aspect-[4/3]' : 'aspect-[4/3]'}`}
        onPointerDown={(e) => {
          dragging.current = true;
          setFromClientX(e.clientX);
        }}
        role="slider"
        aria-label="Before and after comparison slider"
        aria-valuenow={Math.round(pos)}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5));
          if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5));
        }}
      >
        <img src={after} alt={`${title} — after (illustrative)`} className="absolute inset-0 h-full w-full object-cover" draggable={false} loading="lazy" />
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
          <img
            src={before}
            alt={`${title} — before (illustrative)`}
            className="h-full w-full object-cover"
            style={{ width: wrapRef.current?.offsetWidth ?? '100%', maxWidth: 'none' }}
            draggable={false}
            loading="lazy"
          />
        </div>
        <div className="absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-1/2 h-10 w-10 rounded-full bg-white shadow-lift flex items-center justify-center text-navy-deep">
            <span className="text-xs font-bold tracking-wide">↔</span>
          </div>
        </div>
        <span className="absolute top-3 left-3 badge bg-navy-deep/70 text-white backdrop-blur">Before</span>
        <span className="absolute top-3 right-3 badge bg-teal-600/90 text-white backdrop-blur">After</span>
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-3">
        <div>
          <p className="font-display font-semibold text-[15px] text-navy-deep">{title}</p>
          {caption && <p className="text-xs text-subtle mt-0.5">{caption}</p>}
        </div>
      </figcaption>
    </figure>
  );
}

export default function BeforeAfter() {
  const [items, setItems] = useState<BeforeAfterItem[] | null>(null);
  const [filter, setFilter] = useState('All');
  const [preview, setPreview] = useState<BeforeAfterItem | null>(null);

  useEffect(() => {
    fetchGallery().then(setItems).catch(() => setItems([]));
  }, []);

  const demo: BeforeAfterItem[] = [
    {
      id: 'demo-1',
      category: 'Dental',
      title: 'Smile enhancement (illustrative)',
      caption: 'Illustrative demo imagery — not actual patient results.',
      before_image: IMAGES.smileCloseup,
      after_image: IMAGES.smileCloseup,
      is_approved: true,
    },
  ];

  const source = items === null ? null : items.length > 0 ? items : demo;
  const filtered = source?.filter((i) => filter === 'All' || i.category === filter) ?? [];

  return (
    <section className="py-section bg-slate2">
      <div className="container-shell">
        <div className="max-w-2xl mx-auto text-center" data-reveal>
          <p className="eyebrow justify-center">Before &amp; After</p>
          <h2 className="text-h2 font-extrabold text-navy-deep mt-4 text-balance">Real changes, honestly shown.</h2>
          <p className="mt-4 text-sm text-subtle flex items-center justify-center gap-2">
            <Info className="h-4 w-4 text-teal-700" />
            Demo imagery is illustrative and does not represent actual patient results. Outcomes vary by individual.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2" data-reveal>
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                filter === f ? 'bg-teal-700 text-white' : 'bg-white border border-line text-navy-deep hover:border-teal-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {source === null ? (
          <Loader label="Loading gallery" />
        ) : filtered.length === 0 ? (
          <EmptyState title="No cases in this category yet" description="Approved case photos will appear here with patient consent." />
        ) : (
          <div data-reveal-stagger className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((item) => (
              <div key={item.id} className="relative group">
                <BeforeAfterSlider before={item.before_image} after={item.after_image} title={item.title} caption={item.caption} />
                <button
                  onClick={() => setPreview(item)}
                  className="absolute top-3 right-3 translate-y-1 h-9 w-9 rounded-full bg-white shadow-soft flex items-center justify-center text-navy-deep opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label={`Expand ${item.title}`}
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="mt-10 text-center text-xs text-subtle max-w-xl mx-auto" data-reveal>
          Authentic patient photos are shown only with explicit informed consent and appropriate
          privacy safeguards. Treatment results vary; no outcome is guaranteed.
        </p>
      </div>

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.title} wide>
        {preview && (
          <BeforeAfterSlider before={preview.before_image} after={preview.after_image} title={preview.title} caption={preview.caption} large />
        )}
      </Modal>
    </section>
  );
}
