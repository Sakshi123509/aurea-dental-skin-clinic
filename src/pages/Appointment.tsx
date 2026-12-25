import BookingWizard from '@/components/booking/BookingWizard';

export default function Appointment() {
  return (
    <div className="pt-28 lg:pt-36 pb-24">
      <section className="container-shell">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="eyebrow justify-center mb-4">Book Appointment</p>
          <h1 className="text-h2 font-extrabold text-navy-deep text-balance">
            Reserve your visit in a few steps.
          </h1>
          <p className="mt-4 text-subtle">
            Choose your treatment, doctor and a time that suits you. The clinic confirms every
            booking personally.
          </p>
        </div>
        <BookingWizard />
      </section>
    </div>
  );
}
