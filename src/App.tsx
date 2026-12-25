import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import PublicLayout from '@/layouts/PublicLayout';
import DashboardLayout from '@/dashboard/layouts/DashboardLayout';
import Preloader from '@/components/common/Preloader';
import Loader from '@/components/ui/Loader';
import { Toaster } from 'sonner';
import Home from '@/pages/Home';

const About = lazy(() => import('@/pages/About'));
const Treatments = lazy(() => import('@/pages/Treatments').then((m) => ({ default: m.TreatmentsList })));
const TreatmentDetail = lazy(() => import('@/pages/Treatments').then((m) => ({ default: m.TreatmentDetail })));
const Doctors = lazy(() => import('@/pages/Doctors').then((m) => ({ default: m.DoctorsList })));
const DoctorDetail = lazy(() => import('@/pages/Doctors').then((m) => ({ default: m.DoctorDetail })));
const Appointment = lazy(() => import('@/pages/Appointment'));
const Gallery = lazy(() => import('@/pages/Gallery'));
const TestimonialsPage = lazy(() => import('@/pages/TestimonialsPage'));
const PatientGuide = lazy(() => import('@/pages/PatientGuide'));
const FAQs = lazy(() => import('@/pages/FAQs'));
const Contact = lazy(() => import('@/pages/Contact'));
const Login = lazy(() => import('@/pages/Login'));
const PrivacyPolicy = lazy(() => import('@/pages/PrivacyPolicy'));
const Terms = lazy(() => import('@/pages/Terms'));

const DashboardOverview = lazy(() => import('@/dashboard/pages/DashboardOverview'));
const AppointmentsManager = lazy(() => import('@/dashboard/pages/AppointmentsManager'));
const TreatmentsManager = lazy(() => import('@/dashboard/pages/TreatmentsManager'));
const DoctorsManager = lazy(() => import('@/dashboard/pages/DoctorsManager'));
const AvailabilityManager = lazy(() => import('@/dashboard/pages/AvailabilityManager'));
const ReviewsManager = lazy(() => import('@/dashboard/pages/ReviewsManager'));
const InquiriesManager = lazy(() => import('@/dashboard/pages/InquiriesManager'));
const SettingsPage = lazy(() => import('@/dashboard/pages/Settings'));

function DashboardRoute({ roles }: { roles: string[] }) {
  const { profile, loading } = useAuth();
  if (loading) return <Loader />;
  if (!profile) return <Navigate to="/login" replace />;
  if (!roles.includes(profile.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function NotFound() {
  return (
    <div className="pt-40 pb-24 text-center">
      <p className="font-display font-extrabold text-6xl text-teal-700">404</p>
      <p className="mt-3 text-subtle">We couldn't find that page.</p>
    </div>
  );
}

function ScrollManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollManager />
        <Preloader />
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="treatments" element={<Navigate to="/treatments/dental" replace />} />
              <Route path="treatments/:department" element={<Treatments />} />
              <Route path="treatments/:department/:slug" element={<TreatmentDetail />} />
              <Route path="doctors" element={<Doctors />} />
              <Route path="doctors/:id" element={<DoctorDetail />} />
              <Route path="appointment" element={<Appointment />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="testimonials" element={<TestimonialsPage />} />
              <Route path="patient-guide" element={<PatientGuide />} />
              <Route path="faqs" element={<FAQs />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy-policy" element={<PrivacyPolicy />} />
              <Route path="terms" element={<Terms />} />
            </Route>

            <Route path="login" element={<Login />} />

            <Route path="dashboard" element={<DashboardRoute roles={['admin', 'doctor', 'receptionist']} />}>
              <Route element={<DashboardLayout />}>
                <Route index element={<Suspense fallback={<Loader />}><DashboardOverview /></Suspense>} />
                <Route path="appointments" element={<Suspense fallback={<Loader />}><AppointmentsManager /></Suspense>} />
                <Route element={<DashboardRoute roles={['admin']} />}>
                  <Route path="treatments" element={<Suspense fallback={<Loader />}><TreatmentsManager /></Suspense>} />
                  <Route path="doctors" element={<Suspense fallback={<Loader />}><DoctorsManager /></Suspense>} />
                  <Route path="availability" element={<Suspense fallback={<Loader />}><AvailabilityManager /></Suspense>} />
                  <Route path="reviews" element={<Suspense fallback={<Loader />}><ReviewsManager /></Suspense>} />
                  <Route path="settings" element={<Suspense fallback={<Loader />}><SettingsPage /></Suspense>} />
                </Route>
                <Route element={<DashboardRoute roles={['admin', 'receptionist']} />}>
                  <Route path="inquiries" element={<Suspense fallback={<Loader />}><InquiriesManager /></Suspense>} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Toaster position="bottom-center" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}
