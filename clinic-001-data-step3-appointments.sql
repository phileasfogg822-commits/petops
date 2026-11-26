-- ============================================
-- STEP 3: Appointments (50 appointments)
-- Dates: Jan 1 - Feb 16, 2026
-- Clinic: clinic-001
-- ============================================

INSERT INTO appointments (
  id, clinic_id, patient_id, scheduled_at, type, assigned_staff, notes, status, created_at
) VALUES

-- January appointments
('appt-001-001', 'clinic-001', 'pat-001-001', '2026-01-02 09:00:00', 'Checkup', 'Dr. Sarah Mitchell', 'Annual wellness exam', 'completed', '2025-12-28 10:00:00'),
('appt-001-002', 'clinic-001', 'pat-001-003', '2026-01-02 10:30:00', 'Checkup', 'Dr. Michael Thompson', 'Thyroid check', 'completed', '2025-12-29 14:00:00'),
('appt-001-003', 'clinic-001', 'pat-001-005', '2026-01-03 11:00:00', 'Follow-up', 'Dr. Michael Thompson', 'Diabetes monitoring', 'completed', '2025-12-30 09:00:00'),
('appt-001-004', 'clinic-001', 'pat-001-002', '2026-01-06 14:00:00', 'Vaccination', 'Nurse Emily Chen', 'Annual vaccines', 'completed', '2026-01-02 10:00:00'),
('appt-001-005', 'clinic-001', 'pat-001-008', '2026-01-06 15:30:00', 'Consultation', 'Dr. Sarah Mitchell', 'Breathing issues', 'completed', '2026-01-03 11:00:00'),
('appt-001-006', 'clinic-001', 'pat-001-006', '2026-01-07 09:30:00', 'Surgery', 'Dr. James Rodriguez', 'Lipoma removal', 'completed', '2026-01-04 13:00:00'),
('appt-001-007', 'clinic-001', 'pat-001-010', '2026-01-08 10:00:00', 'Follow-up', 'Dr. James Rodriguez', 'Ear infection recheck', 'completed', '2026-01-05 09:00:00'),
('appt-001-008', 'clinic-001', 'pat-001-004', '2026-01-08 13:00:00', 'Vaccination', 'Nurse Emily Chen', 'Rabies booster', 'completed', '2026-01-05 14:00:00'),
('appt-001-009', 'clinic-001', 'pat-001-011', '2026-01-09 11:30:00', 'Checkup', 'Dr. Sarah Mitchell', 'Spinal health check', 'completed', '2026-01-06 10:00:00'),
('appt-001-010', 'clinic-001', 'pat-001-013', '2026-01-10 09:00:00', 'Consultation', 'Dr. Sarah Mitchell', 'Knee pain', 'completed', '2026-01-07 11:00:00'),

('appt-001-011', 'clinic-001', 'pat-001-007', '2026-01-10 14:30:00', 'Grooming', 'Attendant Lisa Brown', 'Dental cleaning', 'completed', '2026-01-07 13:00:00'),
('appt-001-012', 'clinic-001', 'pat-001-015', '2026-01-13 10:00:00', 'Follow-up', 'Dr. Sarah Mitchell', 'Ear cleaning', 'completed', '2026-01-10 09:00:00'),
('appt-001-013', 'clinic-001', 'pat-001-017', '2026-01-13 13:30:00', 'Vaccination', 'Nurse Emily Chen', 'Annual vaccines', 'completed', '2026-01-10 14:00:00'),
('appt-001-014', 'clinic-001', 'pat-001-009', '2026-01-14 09:30:00', 'Checkup', 'Dr. Michael Thompson', 'Annual exam', 'completed', '2026-01-11 10:00:00'),
('appt-001-015', 'clinic-001', 'pat-001-016', '2026-01-14 11:00:00', 'Vaccination', 'Nurse Emily Chen', 'Vaccines', 'completed', '2026-01-11 12:00:00'),
('appt-001-016', 'clinic-001', 'pat-001-012', '2026-01-15 14:00:00', 'Checkup', 'Dr. Michael Thompson', 'Weight check', 'completed', '2026-01-12 09:00:00'),
('appt-001-017', 'clinic-001', 'pat-001-019', '2026-01-16 10:30:00', 'Checkup', 'Dr. Sarah Mitchell', 'Annual wellness', 'completed', '2026-01-13 14:00:00'),
('appt-001-018', 'clinic-001', 'pat-001-020', '2026-01-16 15:00:00', 'Follow-up', 'Dr. Michael Thompson', 'FIV monitoring', 'completed', '2026-01-14 11:00:00'),
('appt-001-019', 'clinic-001', 'pat-001-014', '2026-01-17 09:00:00', 'Checkup', 'Dr. Michael Thompson', 'Annual exam', 'completed', '2026-01-14 15:00:00'),
('appt-001-020', 'clinic-001', 'pat-001-018', '2026-01-17 13:30:00', 'Vaccination', 'Nurse Emily Chen', 'Annual vaccines', 'completed', '2026-01-15 10:00:00'),

('appt-001-021', 'clinic-001', 'pat-001-001', '2026-01-20 10:00:00', 'Follow-up', 'Dr. Sarah Mitchell', 'Arthritis medication follow-up', 'completed', '2026-01-16 09:00:00'),
('appt-001-022', 'clinic-001', 'pat-001-006', '2026-01-21 11:30:00', 'Follow-up', 'Dr. James Rodriguez', 'Post-surgery check', 'completed', '2026-01-17 11:00:00'),
('appt-001-023', 'clinic-001', 'pat-001-003', '2026-01-22 09:30:00', 'Laboratory', 'Dr. Michael Thompson', 'Blood work', 'completed', '2026-01-18 14:00:00'),
('appt-001-024', 'clinic-001', 'pat-001-008', '2026-01-23 14:00:00', 'Follow-up', 'Dr. Sarah Mitchell', 'Breathing reassessment', 'completed', '2026-01-19 10:00:00'),
('appt-001-025', 'clinic-001', 'pat-001-002', '2026-01-24 10:30:00', 'Dental', 'Dr. James Rodriguez', 'Dental cleaning', 'completed', '2026-01-20 09:00:00'),
('appt-001-026', 'clinic-001', 'pat-001-004', '2026-01-27 13:00:00', 'Checkup', 'Dr. Sarah Mitchell', 'Weight and diet check', 'completed', '2026-01-23 11:00:00'),
('appt-001-027', 'clinic-001', 'pat-001-010', '2026-01-28 09:00:00', 'Vaccination', 'Nurse Emily Chen', 'Booster shots', 'completed', '2026-01-24 14:00:00'),
('appt-001-028', 'clinic-001', 'pat-001-011', '2026-01-29 11:00:00', 'Follow-up', 'Dr. Sarah Mitchell', 'Back pain assessment', 'completed', '2026-01-25 09:00:00'),
('appt-001-029', 'clinic-001', 'pat-001-013', '2026-01-30 14:30:00', 'Surgery', 'Dr. James Rodriguez', 'Patellar luxation repair', 'completed', '2026-01-26 10:00:00'),
('appt-001-030', 'clinic-001', 'pat-001-015', '2026-01-31 10:00:00', 'Follow-up', 'Dr. Sarah Mitchell', 'Ear infection recheck', 'completed', '2026-01-28 13:00:00'),

-- February appointments
('appt-001-031', 'clinic-001', 'pat-001-005', '2026-02-03 09:30:00', 'Laboratory', 'Dr. Michael Thompson', 'Diabetes glucose test', 'completed', '2026-01-30 09:00:00'),
('appt-001-032', 'clinic-001', 'pat-001-007', '2026-02-04 13:00:00', 'Checkup', 'Dr. Michael Thompson', 'Wellness check', 'completed', '2026-01-31 11:00:00'),
('appt-001-033', 'clinic-001', 'pat-001-009', '2026-02-05 10:30:00', 'Vaccination', 'Nurse Emily Chen', 'Rabies vaccine', 'completed', '2026-02-01 14:00:00'),
('appt-001-034', 'clinic-001', 'pat-001-012', '2026-02-06 14:00:00', 'Checkup', 'Dr. Michael Thompson', 'Routine exam', 'completed', '2026-02-03 09:00:00'),
('appt-001-035', 'clinic-001', 'pat-001-013', '2026-02-07 09:00:00', 'Follow-up', 'Dr. James Rodriguez', 'Post-surgery assessment', 'completed', '2026-02-04 10:00:00'),
('appt-001-036', 'clinic-001', 'pat-001-016', '2026-02-10 11:30:00', 'Checkup', 'Dr. Michael Thompson', 'Activity level check', 'completed', '2026-02-06 13:00:00'),
('appt-001-037', 'clinic-001', 'pat-001-017', '2026-02-11 10:00:00', 'Vaccination', 'Nurse Emily Chen', 'Boosters', 'completed', '2026-02-07 09:00:00'),
('appt-001-038', 'clinic-001', 'pat-001-019', '2026-02-12 13:30:00', 'Checkup', 'Dr. Sarah Mitchell', 'General health', 'completed', '2026-02-08 11:00:00'),
('appt-001-039', 'clinic-001', 'pat-001-020', '2026-02-13 09:30:00', 'Follow-up', 'Dr. Michael Thompson', 'FIV panel', 'completed', '2026-02-10 14:00:00'),
('appt-001-040', 'clinic-001', 'pat-001-014', '2026-02-14 14:00:00', 'Vaccination', 'Nurse Emily Chen', 'Annual vaccines', 'completed', '2026-02-11 10:00:00'),

-- Recent and upcoming appointments
('appt-001-041', 'clinic-001', 'pat-001-001', '2026-02-15 10:00:00', 'Checkup', 'Dr. Sarah Mitchell', 'Hip x-rays', 'completed', '2026-02-12 13:00:00'),
('appt-001-042', 'clinic-001', 'pat-001-018', '2026-02-15 13:30:00', 'Checkup', 'Dr. Michael Thompson', 'Skin assessment', 'completed', '2026-02-13 09:00:00'),
('appt-001-043', 'clinic-001', 'pat-001-003', '2026-02-16 09:00:00', 'Laboratory', 'Dr. Michael Thompson', 'Thyroid retest', 'pending', '2026-02-14 11:00:00'),
('appt-001-044', 'clinic-001', 'pat-001-006', '2026-02-17 11:00:00', 'Checkup', 'Dr. Sarah Mitchell', 'Hip monitoring', 'pending', '2026-02-14 14:00:00'),
('appt-001-045', 'clinic-001', 'pat-001-008', '2026-02-18 10:30:00', 'Surgery', 'Dr. James Rodriguez', 'Dental extraction', 'pending', '2026-02-15 09:00:00'),
('appt-001-046', 'clinic-001', 'pat-001-010', '2026-02-19 14:00:00', 'Follow-up', 'Dr. James Rodriguez', 'Ear recheck', 'pending', '2026-02-15 10:00:00'),
('appt-001-047', 'clinic-001', 'pat-001-002', '2026-02-20 09:30:00', 'Vaccination', 'Nurse Emily Chen', 'Bordetella vaccine', 'pending', '2026-02-15 13:00:00'),
('appt-001-048', 'clinic-001', 'pat-001-011', '2026-02-21 13:00:00', 'Checkup', 'Dr. Sarah Mitchell', 'Back monitoring', 'pending', '2026-02-15 15:00:00'),
('appt-001-049', 'clinic-001', 'pat-001-015', '2026-02-24 10:00:00', 'Dental', 'Dr. James Rodriguez', 'Dental cleaning', 'pending', '2026-02-16 09:00:00'),
('appt-001-050', 'clinic-001', 'pat-001-004', '2026-02-25 14:30:00', 'Checkup', 'Dr. Sarah Mitchell', 'Behavioral consultation', 'pending', '2026-02-16 10:00:00');

-- Verification Query
SELECT 'Step 3 Complete: ' || COUNT(*) || ' appointments inserted' FROM appointments WHERE clinic_id = 'clinic-001';
SELECT 'Completed appointments: ' || COUNT(*) FROM appointments WHERE clinic_id = 'clinic-001' AND status = 'completed';
SELECT 'Pending appointments: ' || COUNT(*) FROM appointments WHERE clinic_id = 'clinic-001' AND status = 'pending';
