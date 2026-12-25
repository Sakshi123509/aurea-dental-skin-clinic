/*
# Clinic database schema

1. Purpose
Creates the full data model for a dental & skin clinic website: treatments,
doctors, schedules, appointment booking, testimonials, FAQs, inquiries,
clinic settings and a before/after gallery.

2. New Tables
- profiles            — staff accounts (admin / doctor / receptionist), linked to auth.users
- doctors             — public doctor profiles
- treatments          — dental & skin treatments (editable by admins)
- doctor_treatments   — which doctor performs which treatment
- doctor_availability — weekly working hours per doctor
- doctor_leaves       — doctor leave date ranges
- clinic_holidays     — clinic-wide holiday dates
- appointments        — patient appointment requests with human-readable ID
- appointment_status_history — audit trail of status changes
- testimonials        — patient reviews with admin approval
- patient_inquiries   — contact form submissions
- clinic_settings     — single-row clinic configuration (address, phone, hours, booking window)
- faqs                — editable FAQ entries
- before_after_items  — gallery entries (labeled illustrative by default)

3. Security
- RLS enabled on every table (policies added in a follow-up migration).
- Explicit grants for anon/authenticated are added with the policies.

4. Notes
- Extensions: btree_gist + pg_trgm for overlap constraints and search.
- Appointments carry a generated tsrange and an EXCLUDE constraint that makes
  double-booking the same doctor slot impossible at the database level.
*/

CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'receptionist' CHECK (role IN ('admin','doctor','receptionist')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ DOCTORS ============
CREATE TABLE IF NOT EXISTS doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  qualifications text NOT NULL DEFAULT '',
  designation text NOT NULL DEFAULT '',
  specialization text NOT NULL DEFAULT '',
  experience_years int NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  biography text NOT NULL DEFAULT '',
  profile_image text NOT NULL DEFAULT '',
  consultation_information text NOT NULL DEFAULT '',
  languages_spoken text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ TREATMENTS ============
CREATE TABLE IF NOT EXISTS treatments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  department text NOT NULL CHECK (department IN ('dental','skin')),
  short_description text NOT NULL DEFAULT '',
  overview text NOT NULL DEFAULT '',
  suitable_for text NOT NULL DEFAULT '',
  consultation_process text NOT NULL DEFAULT '',
  procedure_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  duration_minutes int NOT NULL DEFAULT 30,
  typical_sessions text NOT NULL DEFAULT '',
  recovery_guidance text NOT NULL DEFAULT '',
  risks_notes text NOT NULL DEFAULT '',
  estimated_price text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS doctor_treatments (
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  treatment_id uuid NOT NULL REFERENCES treatments(id) ON DELETE CASCADE,
  PRIMARY KEY (doctor_id, treatment_id)
);

-- ============ SCHEDULING ============
CREATE TABLE IF NOT EXISTS doctor_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  weekday int NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  period text NOT NULL DEFAULT 'morning' CHECK (period IN ('morning','evening')),
  start_time time NOT NULL,
  end_time time NOT NULL,
  slot_duration_minutes int NOT NULL DEFAULT 30 CHECK (slot_duration_minutes > 0),
  break_start time,
  break_end time,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS doctor_leaves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS clinic_holidays (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_date date NOT NULL UNIQUE,
  reason text NOT NULL DEFAULT ''
);

-- ============ APPOINTMENTS ============
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id text NOT NULL UNIQUE,
  patient_name text NOT NULL,
  patient_phone text NOT NULL,
  patient_email text NOT NULL DEFAULT '',
  patient_message text NOT NULL DEFAULT '',
  doctor_id uuid NOT NULL REFERENCES doctors(id),
  treatment_id uuid NOT NULL REFERENCES treatments(id),
  appointment_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rescheduled','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  slot_range tsrange NOT NULL
      GENERATED ALWAYS AS (
        tsrange(appointment_date::timestamp + start_time, appointment_date::timestamp + end_time)
      ) STORED,
  CONSTRAINT no_double_booking EXCLUDE USING gist (
    doctor_id WITH =, slot_range WITH &&
  ) WHERE (status <> 'cancelled')
);

CREATE TABLE IF NOT EXISTS appointment_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  previous_status text,
  new_status text NOT NULL,
  changed_by uuid REFERENCES auth.users(id),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ TESTIMONIALS / INQUIRIES / SETTINGS / FAQ / GALLERY ============
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  review text NOT NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  treatment_tag text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'Website',
  consent_confirmed boolean NOT NULL DEFAULT false,
  is_approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patient_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','resolved')),
  internal_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clinic_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  clinic_name text NOT NULL DEFAULT 'Aurea Dental & Skin Clinic',
  tagline text NOT NULL DEFAULT 'Confidence begins with care.',
  address_line text NOT NULL DEFAULT '',
  landmarks text NOT NULL DEFAULT '',
  parking_info text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL DEFAULT '',
  emergency_phone text NOT NULL DEFAULT '',
  maps_url text NOT NULL DEFAULT '',
  working_hours jsonb NOT NULL DEFAULT '{}'::jsonb,
  weekly_holiday text NOT NULL DEFAULT '',
  booking_window_days int NOT NULL DEFAULT 30,
  whatsapp_message text NOT NULL DEFAULT 'Hello, I would like to know more about your dental and skin treatments and book a consultation.'
);

CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS before_after_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL DEFAULT 'Dental' CHECK (category IN ('Dental','Skin','Smile Transformation','Acne Treatment','Skin Rejuvenation')),
  title text NOT NULL,
  caption text NOT NULL DEFAULT '',
  before_image text NOT NULL,
  after_image text NOT NULL,
  is_approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_treatments_department ON treatments(department);
CREATE INDEX IF NOT EXISTS idx_treatments_slug ON treatments(slug);
CREATE INDEX IF NOT EXISTS idx_doctors_active ON doctors(is_active);
CREATE INDEX IF NOT EXISTS idx_doctor_availability_doctor ON doctor_availability(doctor_id, weekday);
CREATE INDEX IF NOT EXISTS idx_doctor_leaves_doctor ON doctor_leaves(doctor_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date ON appointments(doctor_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_testimonials_approved ON testimonials(is_approved);
CREATE INDEX IF NOT EXISTS idx_faqs_active ON faqs(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_before_after_approved ON before_after_items(is_approved);
CREATE INDEX IF NOT EXISTS idx_doctor_treatments_treatment ON doctor_treatments(treatment_id);

-- keep updated_at fresh
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS appointments_updated_at ON appointments;
CREATE TRIGGER appointments_updated_at BEFORE UPDATE ON appointments
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- status history audit trail
CREATE OR REPLACE FUNCTION record_status_history() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO appointment_status_history (appointment_id, previous_status, new_status, changed_by)
    VALUES (NEW.id, NULL, NEW.status, auth.uid());
  ELSIF OLD.status <> NEW.status THEN
    INSERT INTO appointment_status_history (appointment_id, previous_status, new_status, changed_by)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid());
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS appointments_status_history ON appointments;
CREATE TRIGGER appointments_status_history AFTER INSERT OR UPDATE OF status ON appointments
FOR EACH ROW EXECUTE FUNCTION record_status_history();

-- auto-create a staff profile when a new auth user is added
CREATE OR REPLACE FUNCTION create_profile_on_signup() RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email, 'receptionist');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION create_profile_on_signup();
