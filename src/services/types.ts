export interface Doctor {
  id: string;
  name: string;
  qualifications: string;
  designation: string;
  specialization: string;
  experience_years: number;
  biography: string;
  profile_image: string;
  consultation_information: string;
  languages_spoken: string;
  is_active: boolean;
  display_order: number;
}

export interface Treatment {
  id: string;
  name: string;
  slug: string;
  department: 'dental' | 'skin';
  short_description: string;
  overview: string;
  suitable_for: string;
  consultation_process: string;
  procedure_steps: string[];
  duration_minutes: number;
  typical_sessions: string;
  recovery_guidance: string;
  risks_notes: string;
  estimated_price: string;
  image_url: string;
  is_active: boolean;
  display_order: number;
}

export interface DoctorAvailability {
  id: string;
  doctor_id: string;
  weekday: number;
  period: 'morning' | 'evening';
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  break_start: string | null;
  break_end: string | null;
  is_active: boolean;
}

export interface DoctorLeave {
  id: string;
  doctor_id: string;
  start_date: string;
  end_date: string;
  reason: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  appointment_id: string;
  patient_name: string;
  patient_phone: string;
  patient_email: string;
  patient_message: string;
  doctor_id: string;
  treatment_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  created_at: string;
  doctor?: { name: string };
  treatment?: { name: string; department: string };
}

export interface Testimonial {
  id: string;
  display_name: string;
  review: string;
  rating: number;
  treatment_tag: string;
  source: string;
  consent_confirmed: boolean;
  is_approved: boolean;
  created_at: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'pending' | 'resolved';
  internal_notes: string;
  created_at: string;
}

export interface ClinicSettings {
  clinic_name: string;
  tagline: string;
  address_line: string;
  landmarks: string;
  parking_info: string;
  phone: string;
  email: string;
  whatsapp_number: string;
  emergency_phone: string;
  maps_url: string;
  working_hours: Record<string, string>;
  weekly_holiday: string;
  booking_window_days: number;
  whatsapp_message: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  display_order: number;
  is_active: boolean;
}

export interface BeforeAfterItem {
  id: string;
  category: string;
  title: string;
  caption: string;
  before_image: string;
  after_image: string;
  is_approved: boolean;
}

export interface ClinicHoliday {
  id: string;
  holiday_date: string;
  reason: string;
}
