import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Phone, Calendar, ArrowRight } from 'lucide-react';
import { gsap } from '@/animations/gsapConfig';
import { env } from '@/utils/formatters';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/treatments/dental', label: 'Dental Care' },
  { to: '/treatments/skin', label: 'Skin Care' },
  { to: '/doctors', label: 'Our Doctors' },
  { to: '/patient-guide', label: 'Patient Guide' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const underlineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const underline = underlineRef.current;
    if (!underline) return;
    gsap.fromTo(
      underline,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.4, ease: 'power2.out', transformOrigin: 'left' }
    );
  }, [location.pathname]);

  const solid = scrolled || menuOpen;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          solid ? 'bg-white/95 backdrop-blur border-b border-line shadow-soft' : 'bg-transparent'
        }`}
      >
        <div className="container-shell flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="flex items-center gap-2.5" aria-label={`${env.clinicName} home`}>
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg font-display font-extrabold text-lg transition-colors ${solid ? 'bg-teal-700 text-white' : 'bg-teal-700 text-white'}`}>
              A
            </span>
            <span className={`font-display font-extrabold tracking-tight leading-tight ${solid ? 'text-navy-deep' : 'text-navy-deep'}`}>
              {env.clinicName.split(' ')[0]}
              <span className="block text-[10px] font-body font-medium tracking-[0.2em] uppercase text-teal-700">
                Dental &amp; Skin
              </span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `relative text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-teal-700' : solid ? 'text-navy-deep hover:text-teal-700' : 'text-navy-deep hover:text-teal-700'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && <span ref={underlineRef} className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-teal-600 rounded-full" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {env.emergencyPhone && (
              <a
                href={`tel:${env.emergencyPhone}`}
                className={`hidden md:inline-flex items-center gap-2 text-sm font-medium transition-colors ${solid ? 'text-navy-deep hover:text-teal-700' : 'text-navy-deep hover:text-teal-700'}`}
              >
                <Phone className="h-4 w-4 text-teal-700" />
                <span className="hidden xl:inline">{env.emergencyPhone}</span>
              </a>
            )}
            <Link to="/appointment" className="btn-primary !h-10 !px-5 hidden sm:inline-flex">
              <Calendar className="h-4 w-4" />
              Book Appointment
            </Link>
            <button
              className="lg:hidden p-2 text-navy-deep"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="absolute inset-0 bg-navy-deep/40"
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.nav
              className="absolute right-0 top-0 bottom-0 w-[82%] max-w-xs bg-white shadow-lift px-6 pt-24 pb-8 flex flex-col gap-1"
              variants={{
                hidden: { x: '100%' },
                visible: { x: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
                exit: { x: '100%', transition: { duration: 0.22 } },
              }}
              aria-label="Mobile"
            >
              {NAV_LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-[15px] font-medium transition-colors ${
                      isActive ? 'bg-teal-50 text-teal-700' : 'text-navy-deep hover:bg-slate2'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <Link to="/appointment" className="btn-primary mt-4">
                Book Appointment
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* sticky mobile CTA */}
      <Link
        to="/appointment"
        className="sm:hidden fixed bottom-20 right-4 z-40 btn-primary !h-11 shadow-lift"
      >
        <Calendar className="h-4 w-4" />
        Book
      </Link>
    </>
  );
}
