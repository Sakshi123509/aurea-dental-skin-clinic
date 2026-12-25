/*
# Seed content

1. Data inserted
- clinic_settings: single configuration row (placeholder contact details the
  clinic can edit from the admin dashboard).
- 16 treatments: 8 dental + 8 skin, with slugs, descriptions and durations.
- 4 sample doctor placeholders (clearly generic names, editable in dashboard).
- doctor_availability: Mon–Sat morning + evening schedules for each doctor.
- doctor_treatments links.
- 9 FAQ entries matching the clinic's standard questions.
- clinic closed on Sundays via availability (no Sunday rows), plus a demo
  holiday left empty so the dashboard can add real ones.

2. Notes
- Doctor rows are sample placeholders with generic names — must be replaced
  with verified clinic information before production use.
- No fabricated testimonials, credentials or statistics.
*/
INSERT INTO clinic_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO treatments (name, slug, department, short_description, overview, duration_minutes, typical_sessions, estimated_price, display_order)
VALUES
  ('Root Canal Treatment','root-canal-treatment','dental','Save a damaged or infected tooth with gentle, modern endodontic care.', 'Root canal treatment removes infection from inside the tooth while preserving its natural structure. Our approach prioritizes your comfort with effective anaesthesia and modern rotary instruments.', 60, 'Usually 1–2 visits', 'On consultation', 1),
  ('Dental Implants','dental-implants','dental','A permanent, natural-looking replacement for missing teeth.', 'Dental implants replace missing teeth with a titanium root and a custom crown that looks and functions like a natural tooth. Suitability is confirmed through a thorough clinical evaluation.', 90, 'Multiple visits over several months', 'On consultation', 2),
  ('Braces','braces','dental','Traditional and modern orthodontic braces for aligned smiles.', 'Orthodontic braces gradually align teeth and correct bite concerns. Treatment plans are customized after a full orthodontic assessment.', 45, 'Typically 12–24 months of follow-ups', 'On consultation', 3),
  ('Clear Aligners','clear-aligners','dental','Discreet, removable aligners that straighten teeth gradually.', 'Clear aligners are nearly invisible, removable trays that guide teeth into position. A clinical evaluation determines whether aligners are suitable for your case.', 30, 'Customized per plan', 'On consultation', 4),
  ('Teeth Whitening','teeth-whitening','dental','Professional whitening for a brighter, refreshed smile.', 'Professional teeth whitening lightens discolouration safely under clinical supervision. Results vary by individual and are discussed during consultation.', 45, 'Often 1 session', 'On consultation', 5),
  ('Smile Makeover','smile-makeover','dental','A personalized combination of treatments for your ideal smile.', 'A smile makeover combines cosmetic treatments — veneers, whitening, aligners and more — planned around your facial features and goals.', 60, 'Customized per plan', 'On consultation', 6),
  ('Tooth Extraction','tooth-extraction','dental','Gentle removal of teeth that cannot be preserved.', 'When a tooth cannot be saved, a gentle extraction protects the surrounding bone and gum tissue. We discuss comfort options and aftercare thoroughly.', 30, 'Single visit typically', 'On consultation', 7),
  ('Scaling and Polishing','scaling-and-polishing','dental','A professional deep clean for healthy gums and fresh breath.', 'Scaling removes hardened plaque and tartar; polishing leaves the tooth surfaces smooth and clean. Recommended as routine preventive care.', 30, 'Every 6 months typically', 'On consultation', 8),
  ('Laser Hair Reduction','laser-hair-reduction','skin','Clinically proven laser technology for lasting smoothness.', 'Laser hair reduction targets hair follicles with controlled light energy. A patch test and consultation confirm suitability for your skin and hair type.', 45, 'Typically 6–8 sessions', 'On consultation', 1),
  ('Acne and Acne Scar Treatment','acne-and-acne-scar-treatment','skin','Medical-grade care for active acne and residual scarring.', 'Our dermatology team treats active acne and its aftermath with evidence-based combinations of clinical treatments and home-care guidance.', 45, 'Varies by severity', 'On consultation', 2),
  ('HydraFacial','hydrafacial','skin','A relaxing, multi-step facial for instant hydration and glow.', 'HydraFacial is a gentle multi-step treatment that cleanses, exfoliates and hydrates the skin. Suitable for most skin types, with no downtime.', 40, 'Often monthly', 'On consultation', 3),
  ('Pigmentation Treatment','pigmentation-treatment','skin','Targeted care for uneven tone, dark spots and melasma.', 'Pigmentation concerns are approached with careful diagnosis followed by tailored clinical treatments and sun-protection guidance.', 40, 'Varies by condition', 'On consultation', 4),
  ('Anti-Aging Treatments','anti-aging-treatments','skin','Evidence-based treatments to soften lines and restore vitality.', 'Our anti-aging approach combines clinically supported treatments with skin-health guidance. Individual results vary and are discussed candidly.', 45, 'Varies by treatment', 'On consultation', 5),
  ('Skin Rejuvenation','skin-rejuvenation','skin','Advanced therapies that refresh texture, tone and radiance.', 'Skin rejuvenation therapies stimulate the skin''s natural renewal for smoother, brighter skin over a course of sessions.', 50, 'Typically 3–6 sessions', 'On consultation', 6),
  ('Chemical Peels','chemical-peels','skin','Controlled exfoliation for clearer, brighter skin.', 'Chemical peels use controlled formulations to renew the skin surface. Peel type and depth are matched to your skin after clinical review.', 30, 'Often 3–6 sessions', 'On consultation', 7),
  ('Dermatology Consultation','dermatology-consultation','skin','A detailed skin assessment with a personalized care plan.', 'A comprehensive consultation with our dermatology team to diagnose concerns and build a personalized treatment plan.', 20, 'Single visit', 'On consultation', 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO doctors (name, qualifications, designation, specialization, experience_years, biography, consultation_information, languages_spoken, display_order)
VALUES
  ('Dr. A. Sharma (Sample)','BDS, MDS','Consultant Dentist','Endodontics and restorative dentistry', 8, 'Sample profile — replace with verified clinic information. Focused on gentle, patient-centred dental care.', 'Mon–Sat, 10:00–13:00 and 17:00–20:00', 'English, Hindi', 1),
  ('Dr. R. Iyer (Sample)','BDS, MDS','Consultant Orthodontist','Braces and clear aligners', 6, 'Sample profile — replace with verified clinic information. Dedicated to comfortable orthodontic journeys.', 'Mon–Sat, 10:00–13:00 and 17:00–20:00', 'English, Hindi', 2),
  ('Dr. S. Menon (Sample)','MBBS, MD Dermatology','Consultant Dermatologist','Clinical and cosmetic dermatology', 9, 'Sample profile — replace with verified clinic information. Evidence-led skin care for lasting results.', 'Mon–Sat, 10:00–13:00 and 17:00–20:00', 'English, Hindi, Malayalam', 3),
  ('Dr. K. Patel (Sample)','MBBS, MD Dermatology','Consultant Dermatologist','Aesthetic dermatology and lasers', 7, 'Sample profile — replace with verified clinic information. Combines technology and careful diagnosis.', 'Mon–Sat, 10:00–13:00 and 17:00–20:00', 'English, Hindi, Gujarati', 4)
ON CONFLICT DO NOTHING;

-- link doctors to treatments by department
INSERT INTO doctor_treatments (doctor_id, treatment_id)
SELECT d.id, t.id FROM doctors d, treatments t
WHERE (t.department = 'dental' AND d.specialization ILIKE '%dent%')
   OR (t.department = 'skin' AND d.specialization ILIKE '%dermat%')
ON CONFLICT DO NOTHING;

-- weekly availability: Mon–Sat (weekday 1..6 => ISO-1), mornings + evenings
INSERT INTO doctor_availability (doctor_id, weekday, period, start_time, end_time, slot_duration_minutes, break_start, break_end)
SELECT d.id, wd, p, t_start, t_end, 30, '13:00'::time, '17:00'::time
FROM doctors d
CROSS JOIN generate_series(1,6) AS wd
CROSS JOIN (VALUES ('morning','10:00'::time,'13:00'::time), ('evening','17:00'::time,'20:00'::time)) AS v(p, t_start, t_end)
WHERE NOT EXISTS (
  SELECT 1 FROM doctor_availability da WHERE da.doctor_id = d.id AND da.weekday = wd
);

INSERT INTO faqs (question, answer, display_order)
VALUES
  ('Is the first consultation chargeable?', 'Consultation fees, when applicable, are shared with you at the time of booking. Please contact the clinic for the current schedule of charges.', 1),
  ('How can I book an appointment?', 'You can book online through this website in a few quick steps, call the clinic, or message us on WhatsApp. Online bookings receive an appointment ID immediately.', 2),
  ('What should I bring for my consultation?', 'Please bring any previous prescriptions, reports or X-rays, a list of current medications, and a photo ID if requested by the clinic.', 3),
  ('Are dental procedures painful?', 'We use modern anaesthesia techniques and gentle methods to keep you comfortable. You may feel mild sensations depending on the procedure — your dentist will explain what to expect beforehand.', 4),
  ('How many sessions may a skin treatment require?', 'It depends on the treatment and your skin''s response. Some treatments show results in one session; others need a series. Your dermatologist will give you an individualized plan after assessment.', 5),
  ('What are the available payment options?', 'We accept common payment methods. Please confirm current options with the clinic reception when booking.', 6),
  ('Do you offer EMI options?', 'EMI availability depends on the treatment and current clinic arrangements. Please ask the reception team for the latest information.', 7),
  ('What is the cancellation policy?', 'If you cannot attend, please inform the clinic as early as possible so the slot can be offered to another patient.', 8),
  ('How can I contact the clinic in an emergency?', 'For urgent medical concerns, please call the clinic number shown on the contact page during working hours, or seek the nearest emergency medical service. Online booking is not monitored for emergencies.', 9)
ON CONFLICT DO NOTHING;
