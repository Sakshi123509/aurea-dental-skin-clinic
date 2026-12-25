import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LogOut, LayoutDashboard, CalendarDays, Sparkles, Stethoscope, Clock, Star, Inbox, Settings, ExternalLink } from 'lucide-react';

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, roles: ['admin', 'doctor', 'receptionist'], end: true },
  { to: '/dashboard/appointments', label: 'Appointments', icon: CalendarDays, roles: ['admin', 'doctor', 'receptionist'] },
  { to: '/dashboard/treatments', label: 'Treatments', icon: Sparkles, roles: ['admin'] },
  { to: '/dashboard/doctors', label: 'Doctors', icon: Stethoscope, roles: ['admin'] },
  { to: '/dashboard/availability', label: 'Availability', icon: Clock, roles: ['admin'] },
  { to: '/dashboard/reviews', label: 'Reviews', icon: Star, roles: ['admin'] },
  { to: '/dashboard/inquiries', label: 'Inquiries', icon: Inbox, roles: ['admin', 'receptionist'] },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings, roles: ['admin'] },
];

export default function DashboardLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const nav = NAV.filter((n) => profile && n.roles.includes(profile.role));

  return (
    <div className="min-h-screen bg-slate2 flex">
      <aside className="hidden lg:flex w-64 flex-col border-r border-line bg-white">
        <div className="p-6 border-b border-line">
          <p className="font-display font-extrabold text-lg text-navy-deep">Clinic Admin</p>
          <p className="text-xs text-subtle mt-0.5 capitalize">{profile?.role} workspace</p>
        </div>
        <nav className="flex-1 p-4 space-y-1" aria-label="Dashboard">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-teal-50 text-teal-700' : 'text-navy-deep hover:bg-slate2'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-line">
          <a href="/" className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-subtle hover:text-teal-700 transition-colors">
            <ExternalLink className="h-4 w-4" /> View website
          </a>
          <button
            onClick={async () => {
              await signOut();
              navigate('/login');
            }}
            className="w-full flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="lg:hidden bg-white border-b border-line px-5 py-3 flex items-center justify-between sticky top-0 z-20">
          <p className="font-display font-bold text-navy-deep">Clinic Admin</p>
          <button
            onClick={async () => {
              await signOut();
              navigate('/login');
            }}
            className="text-sm text-red-600"
          >
            Sign out
          </button>
        </header>
        <nav className="lg:hidden flex gap-1 overflow-x-auto px-4 py-2 bg-white border-b border-line" aria-label="Dashboard mobile">
          {nav.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                  isActive ? 'bg-teal-700 text-white' : 'text-navy-deep bg-slate2'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
