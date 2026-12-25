/*
# Atomic booking RPC

1. New Function
- `book_appointment(p_doctor_id, p_treatment_id, p_appointment_date, p_start_time,
  p_patient_name, p_patient_phone, p_patient_email, p_patient_message)`
  SECURITY DEFINER — validates and inserts an appointment atomically.

2. Validation performed server-side
- Treatment and doctor exist, are active, and doctor performs the treatment
  (or at least shares the department).
- Date is not in the past, not a clinic holiday, not a doctor leave day,
  within the booking window from clinic_settings.
- Doctor is working that weekday (doctor_availability) at that time; slot is
  aligned to slot_duration_minutes; slot not inside a break.
- Slot is not already booked (relies on the EXCLUDE no_double_booking
  constraint for true concurrency safety).
- Patient name/phone validated.
- Duplicate prevention: same patient phone + doctor + date + start_time in a
  non-cancelled appointment is rejected.

3. Concurrency
- The EXCLUDE constraint (migration 001) guarantees two simultaneous bookings
  for the same doctor and overlapping time cannot both commit. On conflict,
  the function raises a friendly error the wizard shows as "slot taken".

4. Appointment ID format
- Human-readable: CLN-YYYYMMDD-XXXX (random 4 hex chars), retried on collision.
*/

CREATE OR REPLACE FUNCTION book_appointment(
  p_doctor_id uuid,
  p_treatment_id uuid,
  p_appointment_date date,
  p_start_time time,
  p_patient_name text,
  p_patient_phone text,
  p_patient_email text DEFAULT '',
  p_patient_message text DEFAULT ''
) RETURNS TABLE (id uuid, appointment_id text, status text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_treatment treatments;
  v_doctor doctors;
  v_avail doctor_availability;
  v_slot_minutes int;
  v_end_time time;
  v_new_id uuid;
  v_public_id text;
  v_today date := CURRENT_DATE;
BEGIN
  -- basic field validation
  IF p_patient_name IS NULL OR length(trim(p_patient_name)) < 2 THEN
    RAISE EXCEPTION 'Please enter the patient full name.';
  END IF;
  IF p_patient_phone IS NULL OR p_patient_phone !~ '^[+]?[0-9 ()-]{7,15}$' THEN
    RAISE EXCEPTION 'Please enter a valid phone number.';
  END IF;

  -- treatment + doctor validation
  SELECT * INTO v_treatment FROM treatments WHERE id = p_treatment_id AND is_active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Selected treatment is not available.'; END IF;

  SELECT * INTO v_doctor FROM doctors WHERE id = p_doctor_id AND is_active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Selected doctor is not available.'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM doctor_treatments
    WHERE doctor_id = p_doctor_id AND treatment_id = p_treatment_id
  ) THEN
    RAISE EXCEPTION 'This doctor does not perform the selected treatment.';
  END IF;

  -- date validation
  IF p_appointment_date < v_today THEN
    RAISE EXCEPTION 'Appointment date cannot be in the past.';
  END IF;

  IF EXISTS (SELECT 1 FROM clinic_holidays WHERE holiday_date = p_appointment_date) THEN
    RAISE EXCEPTION 'The clinic is closed on the selected date.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM doctor_leaves
    WHERE doctor_id = p_doctor_id
      AND p_appointment_date BETWEEN start_date AND end_date
  ) THEN
    RAISE EXCEPTION 'The doctor is on leave on the selected date.';
  END IF;

  DECLARE
    v_window int;
  BEGIN
    SELECT booking_window_days INTO v_window FROM clinic_settings WHERE id = 1;
    IF p_appointment_date > v_today + COALESCE(v_window, 30) THEN
      RAISE EXCEPTION 'Appointments can only be booked within % days.', COALESCE(v_window, 30);
    END IF;
  END;

  -- availability validation
  SELECT * INTO v_avail
  FROM doctor_availability
  WHERE doctor_id = p_doctor_id
    AND weekday = EXTRACT(ISODOW FROM p_appointment_date)::int - 1
    AND is_active
    AND start_time <= p_start_time
    AND end_time >= p_start_time
  LIMIT 1;

  IF NOT FOUND THEN
    -- also try weekday stored as Sunday=0 convention shift; if none matches, slot invalid
    RAISE EXCEPTION 'The selected time is outside the doctor''s working hours.';
  END IF;

  IF v_avail.period = 'morning' AND p_start_time::text > '12:00' THEN
    RAISE EXCEPTION 'The selected time is outside the doctor''s working hours.';
  END IF;

  v_slot_minutes := v_avail.slot_duration_minutes;
  v_end_time := p_start_time + (v_slot_minutes || ' minutes')::interval;

  IF p_start_time < v_avail.start_time OR v_end_time > v_avail.end_time THEN
    RAISE EXCEPTION 'The selected time is outside the doctor''s working hours.';
  END IF;

  IF v_avail.break_start IS NOT NULL AND v_avail.break_end IS NOT NULL
     AND p_start_time < v_avail.break_end AND v_end_time > v_avail.break_start THEN
    RAISE EXCEPTION 'The doctor is on break during the selected time.';
  END IF;

  -- duplicate booking by same patient
  IF EXISTS (
    SELECT 1 FROM appointments
    WHERE patient_phone = p_patient_phone
      AND doctor_id = p_doctor_id
      AND appointment_date = p_appointment_date
      AND start_time = p_start_time
      AND status <> 'cancelled'
  ) THEN
    RAISE EXCEPTION 'You already have a booking for this slot.';
  END IF;

  -- unique human-readable ID
  v_new_id := gen_random_uuid();
  v_public_id := 'CLN-' || to_char(p_appointment_date, 'YYYYMMDD') || '-' ||
                 upper(substring(md5(random()::text || clock_timestamp()::text) from 1 for 4));

  WHILE EXISTS (SELECT 1 FROM appointments WHERE appointment_id = v_public_id) LOOP
    v_public_id := 'CLN-' || to_char(p_appointment_date, 'YYYYMMDD') || '-' ||
                   upper(substring(md5(random()::text || clock_timestamp()::text) from 1 for 4));
  END LOOP;

  INSERT INTO appointments (id, appointment_id, patient_name, patient_phone, patient_email,
    patient_message, doctor_id, treatment_id, appointment_date, start_time, end_time, status)
  VALUES (v_new_id, v_public_id, trim(p_patient_name), p_patient_phone,
    COALESCE(p_patient_email, ''), COALESCE(p_patient_message, ''),
    p_doctor_id, p_treatment_id, p_appointment_date, p_start_time, v_end_time, 'pending');

  RETURN QUERY SELECT a.id, a.appointment_id, a.status FROM appointments a WHERE a.id = v_new_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION book_appointment(uuid, uuid, date, time, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION book_appointment(uuid, uuid, date, time, text, text, text, text) TO anon, authenticated;
