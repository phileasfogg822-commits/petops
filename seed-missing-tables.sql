-- Seed missing tables for clinic-001

-- Diagnoses (12 records)
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at) VALUES
  ('diag-001', 'clinic-001', 'pet-001', 'Healthy', 'Routine annual checkup', '2026-02-01'),
  ('diag-002', 'clinic-001', 'pet-002', 'Feline Asthma', 'Mild wheezing; continue inhaler', '2026-02-01'),
  ('diag-003', 'clinic-001', 'pet-003', 'Hip Arthritis', 'Mild arthritis in left hip', '2026-02-02'),
  ('diag-004', 'clinic-001', 'pet-004', 'Healthy', 'No issues noted', '2026-02-02'),
  ('diag-005', 'clinic-001', 'pet-005', 'Otitis Externa', 'Resolved with antibiotics', '2026-02-03'),
  ('diag-006', 'clinic-001', 'pet-006', 'Chronic Kidney Disease', 'Stage 2; stable', '2026-02-03'),
  ('diag-007', 'clinic-001', 'pet-007', 'Dental Calculus', 'Dental cleaning recommended', '2026-02-04'),
  ('diag-008', 'clinic-001', 'pet-008', 'Diabetes Mellitus', 'Glucose controlled with insulin', '2026-02-04'),
  ('diag-009', 'clinic-001', 'pet-009', 'Arthritis', 'Joint stiffness; pain management', '2026-02-05'),
  ('diag-010', 'clinic-001', 'pet-010', 'Healthy', 'New patient baseline', '2026-02-05'),
  ('diag-011', 'clinic-001', 'pet-011', 'Heart Murmur', 'Grade II/VI; monitor', '2026-02-06'),
  ('diag-012', 'clinic-001', 'pet-012', 'Pre-op Exam', 'Cleared for spay', '2026-02-06')
ON CONFLICT (id) DO NOTHING;

-- Procedures (10 records)
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status) VALUES
  ('proc-001', 'clinic-001', 'pet-007', 'Dental Cleaning', 'Full dental cleaning with scaling', '2026-02-04 10:00:00', 'scheduled'),
  ('proc-002', 'clinic-001', 'pet-012', 'Spay Surgery', 'Standard spay procedure', '2026-02-06 15:00:00', 'scheduled'),
  ('proc-003', 'clinic-001', 'pet-003', 'Hip X-Ray', 'Two views required', '2026-02-02 11:00:00', 'completed'),
  ('proc-004', 'clinic-001', 'pet-011', 'EKG', 'Baseline ECG', '2026-02-06 10:30:00', 'completed'),
  ('proc-005', 'clinic-001', 'pet-008', 'Glucose Test', 'Fasting glucose check', '2026-02-04 11:30:00', 'completed'),
  ('proc-006', 'clinic-001', 'pet-006', 'Kidney Blood Work', 'BUN/Creatinine panel', '2026-02-03 15:00:00', 'completed'),
  ('proc-007', 'clinic-001', 'pet-001', 'Grooming', 'Full grooming session', '2026-02-07 09:00:00', 'scheduled'),
  ('proc-008', 'clinic-001', 'pet-005', 'Ear Cleaning', 'Routine ear cleaning', '2026-02-03 09:30:00', 'completed'),
  ('proc-009', 'clinic-001', 'pet-009', 'Arthritis Consultation', 'Pain management plan', '2026-02-05 09:00:00', 'completed'),
  ('proc-010', 'clinic-001', 'pet-010', 'New Patient Exam', 'Initial wellness exam', '2026-02-05 14:00:00', 'completed')
ON CONFLICT (id) DO NOTHING;

-- Reminders (12 records)
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status) VALUES
  ('rem-001', 'clinic-001', 'pet-001', 'vaccination', '2026-02-20', 'Bordetella booster due', 'pending'),
  ('rem-002', 'clinic-001', 'pet-002', 'appointment', '2026-02-15', 'Asthma recheck appointment', 'pending'),
  ('rem-003', 'clinic-001', 'pet-003', 'medication', '2026-03-15', 'Carprofen refill needed', 'pending'),
  ('rem-004', 'clinic-001', 'pet-004', 'vaccination', '2026-06-20', 'FVRCP booster due', 'pending'),
  ('rem-005', 'clinic-001', 'pet-005', 'appointment', '2026-02-10', 'Vaccination booster appointment', 'pending'),
  ('rem-006', 'clinic-001', 'pet-006', 'checkup', '2026-02-18', 'Kidney blood work check', 'pending'),
  ('rem-007', 'clinic-001', 'pet-007', 'procedure', '2026-02-04', 'Dental cleaning today', 'sent'),
  ('rem-008', 'clinic-001', 'pet-008', 'checkup', '2026-02-20', 'Diabetes recheck appointment', 'pending'),
  ('rem-009', 'clinic-001', 'pet-009', 'appointment', '2026-02-25', 'Arthritis progress check', 'pending'),
  ('rem-010', 'clinic-001', 'pet-010', 'vaccination', '2026-12-01', 'FVRCP booster due', 'pending'),
  ('rem-011', 'clinic-001', 'pet-011', 'medication', '2026-03-05', 'Heart medication refill', 'pending'),
  ('rem-012', 'clinic-001', 'pet-012', 'procedure', '2026-02-06', 'Spay surgery today', 'sent')
ON CONFLICT (id) DO NOTHING;

-- Estimates (10 records)
INSERT INTO estimates (id, clinic_id, patient_id, total, status) VALUES
  ('est-001', 'clinic-001', 'pet-007', 518.95, 'approved'),
  ('est-002', 'clinic-001', 'pet-012', 609.90, 'pending'),
  ('est-003', 'clinic-001', 'pet-003', 285.00, 'approved'),
  ('est-004', 'clinic-001', 'pet-005', 107.00, 'approved'),
  ('est-005', 'clinic-001', 'pet-008', 272.85, 'pending'),
  ('est-006', 'clinic-001', 'pet-009', 342.40, 'pending'),
  ('est-007', 'clinic-001', 'pet-010', 176.55, 'approved'),
  ('est-008', 'clinic-001', 'pet-011', 321.00, 'pending'),
  ('est-009', 'clinic-001', 'pet-001', 155.15, 'approved'),
  ('est-010', 'clinic-001', 'pet-006', 262.15, 'approved')
ON CONFLICT (id) DO NOTHING;

-- Summary
SELECT 'Missing tables seeded successfully!' as status,
       (SELECT COUNT(*) FROM diagnoses WHERE clinic_id = 'clinic-001') as diagnoses_count,
       (SELECT COUNT(*) FROM procedures WHERE clinic_id = 'clinic-001') as procedures_count,
       (SELECT COUNT(*) FROM reminders WHERE clinic_id = 'clinic-001') as reminders_count,
       (SELECT COUNT(*) FROM estimates WHERE clinic_id = 'clinic-001') as estimates_count;
