import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useScrollReveal } from '@/animations/gsapConfig';
import LocationSection from '@/components/home/LocationSection';
import { submitInquiry } from '@/services/publicService';

const schema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  subject: z.string(),
  message: z.string().min(10, 'Please write at least 10 characters'),
});

type FormValues = z.infer<typeof schema>;

export default function Contact() {
  const scope = useRef<HTMLDivElement>(null);
  useScrollReveal(scope);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', subject: '', message: '' },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await submitInquiry({
        name: values.name,
        email: values.email,
        phone: values.phone,
        subject: values.subject ?? '',
        message: values.message,
      });
      toast.success('Message sent. The clinic will respond during working hours.');
      reset();
    } catch {
      toast.error('Could not send your message. Please try again or call the clinic.');
    }
  };

  return (
    <div ref={scope} className="pt-28 lg:pt-36 pb-24">
      <section className="container-shell">
        <p className="eyebrow mb-4" data-reveal>Contact</p>
        <h1 className="text-h2 font-extrabold text-navy-deep max-w-2xl text-balance" data-reveal>
          We're here to help.
        </h1>
      </section>

      <section className="container-shell mt-12 grid lg:grid-cols-2 gap-12 items-start">
        <form onSubmit={handleSubmit(onSubmit)} className="card p-8 space-y-5" data-reveal noValidate>
          <h2 className="font-display font-bold text-xl text-navy-deep">Send a message</h2>
          <div>
            <label htmlFor="c-name" className="label">Full name</label>
            <input id="c-name" className="input" {...register('name')} />
            {errors.name && <p className="error-text" role="alert">{errors.name.message}</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="c-email" className="label">Email</label>
              <input id="c-email" type="email" className="input" {...register('email')} />
              {errors.email && <p className="error-text" role="alert">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="c-phone" className="label">Phone</label>
              <input id="c-phone" type="tel" className="input" {...register('phone')} />
              {errors.phone && <p className="error-text" role="alert">{errors.phone.message}</p>}
            </div>
          </div>
          <div>
            <label htmlFor="c-subject" className="label">Subject (optional)</label>
            <input id="c-subject" className="input" {...register('subject')} />
          </div>
          <div>
            <label htmlFor="c-message" className="label">Message</label>
            <textarea id="c-message" rows={5} className="input !h-auto py-3" {...register('message')} />
            {errors.message && <p className="error-text" role="alert">{errors.message.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">
            {isSubmitting ? 'Sending…' : 'Send message'}
          </button>
        </form>
        <LocationSection />
      </section>
    </div>
  );
}
