import { useRef } from 'react';
import { useScrollReveal } from '@/animations/gsapConfig';
import Testimonials from '@/components/home/Testimonials';
import { submitTestimonial } from '@/services/publicService';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Star } from 'lucide-react';

const schema = z.object({
  display_name: z.string().min(2, 'Please enter your name'),
  review: z.string().min(10, 'Please write at least 10 characters'),
  rating: z.number().min(1).max(5),
  treatment_tag: z.string(),
  consent: z.boolean().refine((v) => v === true, 'Consent is required to submit a review'),
});

type FormValues = z.infer<typeof schema>;

export default function TestimonialsPage() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { display_name: '', review: '', rating: 5, treatment_tag: '' },
  });

  const rating = watch('rating');
  const consent = watch('consent');

  const onSubmit = async (values: FormValues) => {
    try {
      await submitTestimonial({
        display_name: values.display_name,
        review: values.review,
        rating: values.rating,
        treatment_tag: values.treatment_tag ?? '',
        consent_confirmed: values.consent,
      });
      toast.success('Thank you! Your review has been submitted and will appear once approved by the clinic.');
      reset();
    } catch {
      toast.error('Could not submit your review. Please try again later.');
    }
  };

  return (
    <div ref={scope} className="pt-28 lg:pt-36 pb-24">
      <Testimonials />

      <section className="container-shell max-w-2xl" data-reveal>
        <div className="card p-8">
          <h2 className="font-display font-extrabold text-2xl text-navy-deep">Share your experience</h2>
          <p className="mt-2 text-sm text-subtle">
            Reviews are published only after clinic approval and with your consent.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
            <div>
              <label htmlFor="display_name" className="label">Your name</label>
              <input id="display_name" className="input" {...register('display_name')} />
              {errors.display_name && <p className="error-text">{errors.display_name.message}</p>}
            </div>
            <div>
              <label htmlFor="treatment_tag" className="label">Treatment received (optional)</label>
              <input id="treatment_tag" className="input" placeholder="e.g. Teeth whitening" {...register('treatment_tag')} />
            </div>
            <div>
              <span className="label">Rating</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setValue('rating', n, { shouldValidate: true })}
                    aria-label={`Rate ${n} stars`}
                  >
                    <Star className={`h-7 w-7 transition-colors ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-line'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="review" className="label">Your review</label>
              <textarea id="review" rows={4} className="input !h-auto py-3" {...register('review')} />
              {errors.review && <p className="error-text">{errors.review.message}</p>}
            </div>
            <label className="flex items-start gap-3 text-sm text-subtle">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-line accent-teal-700"
                checked={consent === true}
                {...register('consent')}
              />
              I consent to the clinic publishing this review with my first name or display name.
            </label>
            {errors.consent && <p className="error-text">{errors.consent.message}</p>}
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">
              {isSubmitting ? 'Submitting…' : 'Submit review'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
