import Hero from '@/components/home/Hero';
import TrustSection from '@/components/home/TrustSection';
import AboutPreview from '@/components/home/AboutPreview';
import TreatmentCategories from '@/components/home/TreatmentCategories';
import FeaturedDoctors from '@/components/home/FeaturedDoctors';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import BeforeAfter from '@/components/home/BeforeAfter';
import { AppointmentCTA, FinalCTA } from '@/components/home/CTASections';
import Testimonials from '@/components/home/Testimonials';
import FAQSection from '@/components/home/FAQSection';
import LocationSection from '@/components/home/LocationSection';
import { useLenis, ScrollTrigger } from '@/animations/gsapConfig';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function Home() {
  const lenisRef = useLenis();
  const { pathname } = useLocation();

  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <>
      <Hero />
      <TrustSection />
      <AboutPreview />
      <TreatmentCategories />
      <FeaturedDoctors />
      <WhyChooseUs />
      <BeforeAfter />
      <AppointmentCTA />
      <Testimonials />
      <FAQSection />
      <LocationSection />
      <FinalCTA />
    </>
  );
}
