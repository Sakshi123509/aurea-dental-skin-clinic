export const env = {
  clinicName: import.meta.env.VITE_CLINIC_NAME ?? 'Aurea Dental & Skin Clinic',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER ?? '',
  emergencyPhone: import.meta.env.VITE_EMERGENCY_PHONE ?? '',
  mapsUrl: import.meta.env.VITE_GOOGLE_MAPS_URL ?? '',
};

export function whatsappLink(number: string, message: string): string {
  const digits = number.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case 'confirmed': return 'badge-green';
    case 'pending': return 'badge-amber';
    case 'completed': return 'badge-teal';
    case 'cancelled': return 'badge-red';
    case 'rescheduled': return 'badge-navy';
    default: return 'badge-slate';
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
