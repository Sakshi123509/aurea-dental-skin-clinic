import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { ClinicSettings } from '@/services/types';
import { toast } from 'sonner';
import Loader from '@/components/ui/Loader';
import { useAuth } from '@/context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function Settings() {
  const { profile } = useAuth();
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('clinic_settings').select('*').eq('id', 1).maybeSingle()
      .then(({ data }) => setSettings(data as ClinicSettings));
  }, []);

  async function save() {
    if (!settings) return;
    setSaving(true);
    const { error } = await supabase.from('clinic_settings').update(settings).eq('id', 1);
    setSaving(false);
    if (error) { toast.error('Could not save settings. Admin role required.'); return; }
    toast.success('Settings saved.');
  }

  if (!settings) return <Loader />;

  const set = (patch: Partial<ClinicSettings>) => setSettings({ ...settings, ...patch });

  return (
    <div className="max-w-3xl">
      <h1 className="font-display font-extrabold text-2xl text-navy-deep mb-6">Clinic settings</h1>
      <div className="card p-7 space-y-5">
        <p className="text-sm text-subtle">Signed in as <span className="font-medium text-navy-deep">{profile?.email}</span> ({profile?.role}). Admin-only.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Clinic name"><input className="input" value={settings.clinic_name} onChange={(e) => set({ clinic_name: e.target.value })} /></Field>
          <Field label="Tagline"><input className="input" value={settings.tagline} onChange={(e) => set({ tagline: e.target.value })} /></Field>
          <Field label="Phone"><input className="input" value={settings.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
          <Field label="Email"><input className="input" value={settings.email} onChange={(e) => set({ email: e.target.value })} /></Field>
          <Field label="WhatsApp number (with country code)"><input className="input" value={settings.whatsapp_number} onChange={(e) => set({ whatsapp_number: e.target.value })} /></Field>
          <Field label="Emergency phone"><input className="input" value={settings.emergency_phone} onChange={(e) => set({ emergency_phone: e.target.value })} /></Field>
          <Field label="Google Maps URL"><input className="input" value={settings.maps_url} onChange={(e) => set({ maps_url: e.target.value })} /></Field>
          <Field label="Booking window (days)"><input type="number" className="input" value={settings.booking_window_days} onChange={(e) => set({ booking_window_days: Number(e.target.value) })} /></Field>
        </div>
        <Field label="Address"><input className="input" value={settings.address_line} onChange={(e) => set({ address_line: e.target.value })} /></Field>
        <Field label="Nearby landmarks"><input className="input" value={settings.landmarks} onChange={(e) => set({ landmarks: e.target.value })} /></Field>
        <Field label="Parking information"><input className="input" value={settings.parking_info} onChange={(e) => set({ parking_info: e.target.value })} /></Field>
        <Field label="Weekly holiday"><input className="input" value={settings.weekly_holiday} onChange={(e) => set({ weekly_holiday: e.target.value })} /></Field>
        <Field label="WhatsApp prefilled message"><input className="input" value={settings.whatsapp_message ?? ''} onChange={(e) => set({ whatsapp_message: e.target.value })} /></Field>

        <div>
          <span className="label">Working hours</span>
          <div className="grid sm:grid-cols-2 gap-3">
            {DAYS.map((day) => (
              <label key={day} className="flex items-center gap-2 text-sm text-subtle">
                <span className="w-24">{day}</span>
                <input
                  className="input !h-9 text-[13px]"
                  value={settings.working_hours?.[day] ?? ''}
                  placeholder="e.g. 10:00–20:00 or Closed"
                  onChange={(e) => set({ working_hours: { ...settings.working_hours, [day]: e.target.value } })}
                />
              </label>
            ))}
          </div>
        </div>

        <button className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
