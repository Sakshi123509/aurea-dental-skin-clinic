import { supabase } from './supabase';
import type { Appointment } from './types';

export interface BookAppointmentInput {
  doctorId: string;
  treatmentId: string;
  date: string;
  startTime: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  patientMessage?: string;
}

export interface BookAppointmentResult {
  id: string;
  appointment_id: string;
  status: string;
}

export async function bookAppointment(input: BookAppointmentInput): Promise<BookAppointmentResult> {
  const { data, error } = await supabase.rpc('book_appointment', {
    p_doctor_id: input.doctorId,
    p_treatment_id: input.treatmentId,
    p_appointment_date: input.date,
    p_start_time: input.startTime,
    p_patient_name: input.patientName,
    p_patient_phone: input.patientPhone,
    p_patient_email: input.patientEmail ?? '',
    p_patient_message: input.patientMessage ?? '',
  });
  if (error) throw new Error(error.message);
  const rows = data as BookAppointmentResult[];
  if (!rows || rows.length === 0) throw new Error('Booking could not be completed.');
  return rows[0];
}

export async function fetchBookedSlots(doctorId: string, date: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('start_time')
    .eq('doctor_id', doctorId)
    .eq('appointment_date', date)
    .neq('status', 'cancelled');
  if (error) throw error;
  return (data ?? []).map((r: { start_time: string }) => r.start_time.slice(0, 5));
}

export function friendlyBookingError(message: string): string {
  if (message.includes('no_double_booking') || message.includes('overlap') || message.toLowerCase().includes('duplicate key')) {
    return 'Sorry, this slot was just taken by another patient. Please pick a different time.';
  }
  if (message.includes('outside the doctor')) return 'This time is outside the doctor\u2019s working hours. Please pick another slot.';
  if (message.includes('on leave')) return 'The doctor is on leave on the selected date. Please choose another date.';
  if (message.includes('clinic is closed')) return 'The clinic is closed on the selected date. Please choose another date.';
  if (message.includes('cannot be in the past')) return 'Please choose a future date.';
  if (message.includes('already have a booking')) return 'You already have a booking for this slot.';
  if (message.includes('booking window')) return 'Appointments can only be booked within the clinic\u2019s booking window. Please choose an earlier date.';
  return message.replace(/^Error: /, '');
}
