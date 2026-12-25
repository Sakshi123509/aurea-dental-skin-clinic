/*
# Row Level Security policies + grants

1. Schema change
- doctors.user_account_id (uuid, nullable) links a doctor profile to a staff
  auth account so doctor-role users can only see their own appointments.

2. Public (anon) access
- anon can read active doctors, active treatments, active FAQs, approved
  testimonials, approved gallery items, clinic settings (single row).
- anon can INSERT appointment requests and patient inquiries only —
  it can never SELECT or read back other people's appointments.
- All booking validation runs through the SECURITY DEFINER `book_appointment`
  RPC (migration 003), which is the only insert path for appointments.

3. Staff access (authenticated)
- profiles: staff can read their own row only. Only admins manage profiles.
- doctors / treatments / faqs / clinic_settings / gallery: full management
  for admins; staff get read access.
- appointments: admins + receptionists see all; doctors see only appointments
  assigned to them via their linked doctor row.
- doctor_availability / doctor_leaves / clinic_holidays: staff CRUD;
  public read allowed so the booking wizard can compute free slots.

4. Security changes
- RLS enabled on all 14 tables; explicit GRANTs limited to app usage.

5. Notes
- All policies are idempotent (DROP POLICY IF EXISTS first).
- anon insert on appointments is denied at the table level; the wizard
  calls the RPC instead.
*/

ALTER TABLE doctors ADD COLUMN IF NOT EXISTS user_account_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_doctors_user_account ON doctors(user_account_id);

-- ==================== ENABLE RLS ====================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE before_after_items ENABLE ROW LEVEL SECURITY;

-- helper functions
CREATE OR REPLACE FUNCTION is_admin() RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT COALESCE((SELECT role = 'admin' FROM profiles WHERE id = auth.uid()), false);
$$;

CREATE OR REPLACE FUNCTION is_staff() RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION is_admin_or_receptionist() RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT COALESCE((SELECT role IN ('admin','receptionist') FROM profiles WHERE id = auth.uid()), false);
$$;

-- ==================== PROFILES ====================
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_admin_all" ON profiles;
CREATE POLICY "profiles_admin_all" ON profiles
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- ==================== DOCTORS ====================
DROP POLICY IF EXISTS "doctors_public_read" ON doctors;
CREATE POLICY "doctors_public_read" ON doctors FOR SELECT
TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "doctors_staff_read" ON doctors;
CREATE POLICY "doctors_staff_read" ON doctors FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "doctors_admin_write" ON doctors;
CREATE POLICY "doctors_admin_write" ON doctors
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- ==================== TREATMENTS ====================
DROP POLICY IF EXISTS "treatments_public_read" ON treatments;
CREATE POLICY "treatments_public_read" ON treatments FOR SELECT
TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "treatments_staff_read" ON treatments;
CREATE POLICY "treatments_staff_read" ON treatments FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "treatments_admin_write" ON treatments;
CREATE POLICY "treatments_admin_write" ON treatments
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- ==================== DOCTOR_TREATMENTS ====================
DROP POLICY IF EXISTS "doctor_treatments_public_read" ON doctor_treatments;
CREATE POLICY "doctor_treatments_public_read" ON doctor_treatments FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "doctor_treatments_admin_write" ON doctor_treatments;
CREATE POLICY "doctor_treatments_admin_write" ON doctor_treatments
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- ==================== AVAILABILITY / LEAVES / HOLIDAYS ====================
DROP POLICY IF EXISTS "scheduling_public_read" ON doctor_availability;
CREATE POLICY "scheduling_public_read" ON doctor_availability FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "scheduling_staff_write" ON doctor_availability;
CREATE POLICY "scheduling_staff_write" ON doctor_availability
FOR ALL TO authenticated
USING (is_staff())
WITH CHECK (is_staff());

DROP POLICY IF EXISTS "leaves_public_read" ON doctor_leaves;
CREATE POLICY "leaves_public_read" ON doctor_leaves FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "leaves_staff_write" ON doctor_leaves;
CREATE POLICY "leaves_staff_write" ON doctor_leaves
FOR ALL TO authenticated
USING (is_staff())
WITH CHECK (is_staff());

DROP POLICY IF EXISTS "holidays_public_read" ON clinic_holidays;
CREATE POLICY "holidays_public_read" ON clinic_holidays FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "holidays_staff_write" ON clinic_holidays;
CREATE POLICY "holidays_staff_write" ON clinic_holidays
FOR ALL TO authenticated
USING (is_staff())
WITH CHECK (is_staff());

-- ==================== APPOINTMENTS ====================
DROP POLICY IF EXISTS "appointments_staff_read" ON appointments;
CREATE POLICY "appointments_staff_read" ON appointments FOR SELECT
TO authenticated
USING (
  is_admin_or_receptionist()
  OR (
    COALESCE((SELECT role FROM profiles WHERE id = auth.uid()), '') = 'doctor'
    AND EXISTS (
      SELECT 1 FROM doctors d
      WHERE d.user_account_id = auth.uid() AND d.id = appointments.doctor_id
    )
  )
);

DROP POLICY IF EXISTS "appointments_staff_update" ON appointments;
CREATE POLICY "appointments_staff_update" ON appointments FOR UPDATE
TO authenticated
USING (
  is_admin_or_receptionist()
  OR (
    COALESCE((SELECT role FROM profiles WHERE id = auth.uid()), '') = 'doctor'
    AND EXISTS (
      SELECT 1 FROM doctors d
      WHERE d.user_account_id = auth.uid() AND d.id = appointments.doctor_id
    )
  )
)
WITH CHECK (true);

DROP POLICY IF EXISTS "appointments_staff_insert" ON appointments;
CREATE POLICY "appointments_staff_insert" ON appointments FOR INSERT
TO authenticated WITH CHECK (is_admin_or_receptionist());

DROP POLICY IF EXISTS "appointments_admin_delete" ON appointments;
CREATE POLICY "appointments_admin_delete" ON appointments FOR DELETE
TO authenticated USING (is_admin());

-- ==================== APPOINTMENT STATUS HISTORY ====================
DROP POLICY IF EXISTS "history_staff_read" ON appointment_status_history;
CREATE POLICY "history_staff_read" ON appointment_status_history FOR SELECT
TO authenticated USING (true);

-- ==================== TESTIMONIALS ====================
DROP POLICY IF EXISTS "testimonials_public_read" ON testimonials;
CREATE POLICY "testimonials_public_read" ON testimonials FOR SELECT
TO anon, authenticated USING (is_approved = true);

DROP POLICY IF EXISTS "testimonials_staff_read" ON testimonials;
CREATE POLICY "testimonials_staff_read" ON testimonials FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "testimonials_public_insert" ON testimonials;
CREATE POLICY "testimonials_public_insert" ON testimonials FOR INSERT
TO anon, authenticated WITH CHECK (is_approved = false);

DROP POLICY IF EXISTS "testimonials_admin_update" ON testimonials;
CREATE POLICY "testimonials_admin_update" ON testimonials FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "testimonials_admin_delete" ON testimonials;
CREATE POLICY "testimonials_admin_delete" ON testimonials FOR DELETE
TO authenticated USING (is_admin());

-- ==================== INQUIRIES ====================
DROP POLICY IF EXISTS "inquiries_public_insert" ON patient_inquiries;
CREATE POLICY "inquiries_public_insert" ON patient_inquiries FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "inquiries_staff_read" ON patient_inquiries;
CREATE POLICY "inquiries_staff_read" ON patient_inquiries FOR SELECT
TO authenticated USING (is_staff());

DROP POLICY IF EXISTS "inquiries_staff_update" ON patient_inquiries;
CREATE POLICY "inquiries_staff_update" ON patient_inquiries FOR UPDATE
TO authenticated USING (is_staff()) WITH CHECK (is_staff());

-- ==================== CLINIC SETTINGS ====================
DROP POLICY IF EXISTS "settings_public_read" ON clinic_settings;
CREATE POLICY "settings_public_read" ON clinic_settings FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "settings_admin_update" ON clinic_settings;
CREATE POLICY "settings_admin_update" ON clinic_settings FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- ==================== FAQS ====================
DROP POLICY IF EXISTS "faqs_public_read" ON faqs;
CREATE POLICY "faqs_public_read" ON faqs FOR SELECT
TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "faqs_staff_read" ON faqs;
CREATE POLICY "faqs_staff_read" ON faqs FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "faqs_admin_write" ON faqs;
CREATE POLICY "faqs_admin_write" ON faqs
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- ==================== GALLERY ====================
DROP POLICY IF EXISTS "gallery_public_read" ON before_after_items;
CREATE POLICY "gallery_public_read" ON before_after_items FOR SELECT
TO anon, authenticated USING (is_approved = true);

DROP POLICY IF EXISTS "gallery_staff_read" ON before_after_items;
CREATE POLICY "gallery_staff_read" ON before_after_items FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "gallery_admin_write" ON before_after_items;
CREATE POLICY "gallery_admin_write" ON before_after_items
FOR ALL TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- ==================== GRANTS ====================
-- public read
GRANT SELECT ON doctors, treatments, doctor_treatments, doctor_availability,
  doctor_leaves, clinic_holidays, testimonials, clinic_settings, faqs,
  before_after_items TO anon, authenticated;

-- public inserts
GRANT INSERT (display_name, review, rating, treatment_tag, source, consent_confirmed) ON testimonials TO anon, authenticated;
GRANT INSERT (name, email, phone, subject, message) ON patient_inquiries TO anon, authenticated;

-- staff read/write
GRANT SELECT, INSERT, UPDATE, DELETE ON doctors, treatments, doctor_treatments,
  doctor_availability, doctor_leaves, clinic_holidays, faqs, before_after_items,
  clinic_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON testimonials, patient_inquiries TO authenticated;
GRANT SELECT, INSERT, UPDATE ON appointments, appointment_status_history TO authenticated;
GRANT SELECT, UPDATE (full_name) ON profiles TO authenticated;
GRANT ALL ON profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON appointments, appointment_status_history TO service_role;
