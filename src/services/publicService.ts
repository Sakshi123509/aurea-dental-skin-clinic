import { supabase } from './supabase';
import type { Doctor, Treatment, Testimonial, Faq, ClinicSettings, BeforeAfterItem, DoctorAvailability, DoctorLeave, ClinicHoliday } from './types';

export async function fetchDoctors(): Promise<Doctor[]> {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('is_active', true)
    .order('display_order');
  if (error) throw error;
  return (data ?? []) as Doctor[];
}

export async function fetchDoctorBySlug(id: string): Promise<Doctor | null> {
  const { data } = await supabase
    .from('doctors')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle();
  return (data as Doctor) ?? null;
}

export async function fetchTreatments(department?: 'dental' | 'skin'): Promise<Treatment[]> {
  let query = supabase.from('treatments').select('*').eq('is_active', true).order('display_order');
  if (department) query = query.eq('department', department);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Treatment[];
}

export async function fetchTreatmentBySlug(slug: string): Promise<Treatment | null> {
  const { data } = await supabase
    .from('treatments')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  return (data as Treatment) ?? null;
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Testimonial[];
}

export async function submitTestimonial(input: {
  display_name: string;
  review: string;
  rating: number;
  treatment_tag: string;
  consent_confirmed: boolean;
}) {
  const { error } = await supabase.from('testimonials').insert({ ...input, source: 'Website' });
  if (error) throw error;
}

export async function fetchFaqs(): Promise<Faq[]> {
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .eq('is_active', true)
    .order('display_order');
  if (error) throw error;
  return (data ?? []) as Faq[];
}

export async function fetchClinicSettings(): Promise<ClinicSettings | null> {
  const { data } = await supabase.from('clinic_settings').select('*').eq('id', 1).maybeSingle();
  return (data as ClinicSettings) ?? null;
}

export async function fetchGallery(): Promise<BeforeAfterItem[]> {
  const { data, error } = await supabase
    .from('before_after_items')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as BeforeAfterItem[];
}

export async function fetchDoctorAvailability(doctorId: string): Promise<DoctorAvailability[]> {
  const { data, error } = await supabase
    .from('doctor_availability')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('is_active', true);
  if (error) throw error;
  return (data ?? []) as DoctorAvailability[];
}

export async function fetchDoctorLeaves(doctorId: string): Promise<DoctorLeave[]> {
  const { data, error } = await supabase
    .from('doctor_leaves')
    .select('*')
    .eq('doctor_id', doctorId);
  if (error) throw error;
  return (data ?? []) as DoctorLeave[];
}

export async function fetchClinicHolidays(): Promise<ClinicHoliday[]> {
  const { data, error } = await supabase.from('clinic_holidays').select('*');
  if (error) throw error;
  return (data ?? []) as ClinicHoliday[];
}

export async function submitInquiry(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const { error } = await supabase.from('patient_inquiries').insert(input);
  if (error) throw error;
}
