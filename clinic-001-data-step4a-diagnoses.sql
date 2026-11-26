-- ============================================
-- STEP 4: Medical Records (Diagnoses, Procedures, Vaccinations, Dewormings, Prescriptions)
-- Clinic: clinic-001
-- ============================================

-- DIAGNOSES (40 diagnosis records - 2 per patient)
INSERT INTO diagnoses (
  id, clinic_id, patient_id, diagnosis_name, diagnosis, diagnosis_date, diagnosis_time, issue_type,
  diagnosed_by, visit_type, reason_for_visit, diagnostic_certainty, notes, diagnosed_at, created_at
) VALUES
-- Max diagnoses
('diag-001-001', 'clinic-001', 'pat-001-001', 'Osteoarthritis', 'Chronic degenerative joint disease in hips', '2026-01-02', '09:30', 'Chronic',
 'Dr. Sarah Mitchell', 'Routine', 'Annual checkup', 'Definitive', 'Prescribe pain management', '2026-01-02 09:30:00', '2026-01-02 10:00:00'),
('diag-001-002', 'clinic-001', 'pat-001-001', 'Hip Dysplasia', 'Radiographic evidence of hip dysplasia', '2026-02-15', '10:30', 'Chronic',
 'Dr. Sarah Mitchell', 'Follow-up', 'X-ray review', 'Definitive', 'Continue current treatment', '2026-02-15 10:30:00', '2026-02-15 11:00:00'),

-- Bella diagnoses
('diag-001-003', 'clinic-001', 'pat-001-002', 'Healthy', 'No abnormalities detected', '2026-01-06', '14:20', 'Preventive',
 'Nurse Emily Chen', 'Vaccination', 'Annual vaccines', 'Definitive', 'All systems normal', '2026-01-06 14:20:00', '2026-01-06 14:30:00'),
('diag-001-004', 'clinic-001', 'pat-001-002', 'Dental Calculus', 'Moderate tartar buildup', '2026-01-24', '11:00', 'Acute',
 'Dr. James Rodriguez', 'Dental', 'Scheduled dental cleaning', 'Definitive', 'Dental cleaning performed', '2026-01-24 11:00:00', '2026-01-24 12:00:00'),

-- Luna diagnoses
('diag-001-005', 'clinic-001', 'pat-001-003', 'Hyperthyroidism', 'Elevated T4 levels', '2026-01-02', '10:45', 'Chronic',
 'Dr. Michael Thompson', 'Follow-up', 'Thyroid check', 'Definitive', 'Adjust medication dosage', '2026-01-02 10:45:00', '2026-01-02 11:00:00'),
('diag-001-006', 'clinic-001', 'pat-001-003', 'Hyperthyroidism - Controlled', 'T4 within normal range', '2026-01-22', '10:00', 'Chronic',
 'Dr. Michael Thompson', 'Laboratory', 'Blood work review', 'Definitive', 'Continue current medication', '2026-01-22 10:00:00', '2026-01-22 10:30:00'),

-- Charlie diagnoses
('diag-001-007', 'clinic-001', 'pat-001-004', 'Overweight', 'BCS 7/9, needs weight reduction', '2026-01-27', '13:15', 'Chronic',
 'Dr. Sarah Mitchell', 'Routine', 'Weight check', 'Definitive', 'Diet plan provided', '2026-01-27 13:15:00', '2026-01-27 13:30:00'),
('diag-001-008', 'clinic-001', 'pat-001-004', 'Healthy', 'All parameters normal', '2026-01-08', '13:15', 'Preventive',
 'Nurse Emily Chen', 'Vaccination', 'Rabies booster', 'Definitive', 'Vaccination completed', '2026-01-08 13:15:00', '2026-01-08 13:30:00'),

-- Daisy diagnoses
('diag-001-009', 'clinic-001', 'pat-001-005', 'Diabetes Mellitus', 'Well controlled with insulin', '2026-01-03', '11:20', 'Chronic',
 'Dr. Michael Thompson', 'Follow-up', 'Diabetes monitoring', 'Definitive', 'Continue insulin regimen', '2026-01-03 11:20:00', '2026-01-03 11:30:00'),
('diag-001-010', 'clinic-001', 'pat-001-005', 'Diabetes - Stable', 'Blood glucose within target range', '2026-02-03', '09:45', 'Chronic',
 'Dr. Michael Thompson', 'Laboratory', 'Glucose test', 'Definitive', 'No changes needed', '2026-02-03 09:45:00', '2026-02-03 10:00:00'),

-- Rocky diagnoses
('diag-001-011', 'clinic-001', 'pat-001-006', 'Lipoma', 'Benign fatty tumor on left flank', '2026-01-07', '09:45', 'Acute',
 'Dr. James Rodriguez', 'Surgery', 'Tumor removal', 'Definitive', 'Surgical excision performed', '2026-01-07 09:45:00', '2026-01-07 12:00:00'),
('diag-001-012', 'clinic-001', 'pat-001-006', 'Post-surgical Recovery', 'Healing well, sutures intact', '2026-01-21', '11:45', 'Acute',
 'Dr. James Rodriguez', 'Follow-up', 'Post-surgery check', 'Definitive', 'Remove sutures in 7 days', '2026-01-21 11:45:00', '2026-01-21 12:00:00'),

-- Molly diagnoses
('diag-001-013', 'clinic-001', 'pat-001-007', 'Dental Disease Stage 2', 'Gingivitis with some calculus', '2026-01-10', '14:45', 'Acute',
 'Attendant Lisa Brown', 'Grooming', 'Dental cleaning', 'Definitive', 'Dental cleaning completed', '2026-01-10 14:45:00', '2026-01-10 15:30:00'),
('diag-001-014', 'clinic-001', 'pat-001-007', 'Healthy', 'Routine wellness exam normal', '2026-02-04', '13:20', 'Preventive',
 'Dr. Michael Thompson', 'Routine', 'Wellness check', 'Definitive', 'All systems normal', '2026-02-04 13:20:00', '2026-02-04 13:40:00'),

-- Buddy diagnoses
('diag-001-015', 'clinic-001', 'pat-001-008', 'Brachycephalic Airway Syndrome', 'Mild respiratory difficulty', '2026-01-06', '15:45', 'Chronic',
 'Dr. Sarah Mitchell', 'Consultation', 'Breathing issues', 'Probable', 'Monitor symptoms, avoid heat', '2026-01-06 15:45:00', '2026-01-06 16:00:00'),
('diag-001-016', 'clinic-001', 'pat-001-008', 'Dental Disease', 'Tooth root exposure, extraction needed', '2026-02-18', '10:45', 'Acute',
 'Dr. James Rodriguez', 'Surgery', 'Pre-surgical exam', 'Definitive', 'Surgery scheduled', '2026-02-18 10:45:00', '2026-02-18 11:00:00'),

-- Sophie diagnoses
('diag-001-017', 'clinic-001', 'pat-001-009', 'Healthy', 'Annual exam - all normal', '2026-01-14', '09:45', 'Preventive',
 'Dr. Michael Thompson', 'Routine', 'Annual exam', 'Definitive', 'Continue routine care', '2026-01-14 09:45:00', '2026-01-14 10:00:00'),
('diag-001-018', 'clinic-001', 'pat-001-009', 'Healthy', 'Vaccination administered', '2026-02-05', '10:45', 'Preventive',
 'Nurse Emily Chen', 'Vaccination', 'Rabies vaccine', 'Definitive', 'No adverse reactions', '2026-02-05 10:45:00', '2026-02-05 11:00:00'),

-- Cooper diagnoses
('diag-001-019', 'clinic-001', 'pat-001-010', 'Otitis Externa', 'Bilateral ear infection', '2026-01-08', '10:15', 'Acute',
 'Dr. James Rodriguez', 'Follow-up', 'Ear infection recheck', 'Definitive', 'Prescribed ear drops', '2026-01-08 10:15:00', '2026-01-08 10:30:00'),
('diag-001-020', 'clinic-001', 'pat-001-010', 'Otitis - Resolved', 'Ears clear, infection resolved', '2026-02-19', '14:15', 'Acute',
 'Dr. James Rodriguez', 'Follow-up', 'Ear recheck', 'Definitive', 'Treatment successful', '2026-02-19 14:15:00', '2026-02-19 14:30:00'),

-- Sadie diagnoses
('diag-001-021', 'clinic-001', 'pat-001-011', 'IVDD Risk', 'Intervertebral disc disease predisposition', '2026-01-09', '11:45', 'Preventive',
 'Dr. Sarah Mitchell', 'Routine', 'Spinal health check', 'Probable', 'Weight management critical', '2026-01-09 11:45:00', '2026-01-09 12:00:00'),
('diag-001-022', 'clinic-001', 'pat-001-011', 'Back Pain - Mild', 'Slight discomfort on palpation', '2026-01-29', '11:20', 'Acute',
 'Dr. Sarah Mitchell', 'Follow-up', 'Back pain assessment', 'Probable', 'Rest and pain medication', '2026-01-29 11:20:00', '2026-01-29 11:40:00'),

-- Milo diagnoses
('diag-001-023', 'clinic-001', 'pat-001-012', 'Healthy', 'Routine exam normal', '2026-01-15', '14:15', 'Preventive',
 'Dr. Michael Thompson', 'Routine', 'Weight check', 'Definitive', 'Ideal weight maintained', '2026-01-15 14:15:00', '2026-01-15 14:30:00'),
('diag-001-024', 'clinic-001', 'pat-001-012', 'Healthy', 'No abnormalities', '2026-02-06', '14:20', 'Preventive',
 'Dr. Michael Thompson', 'Routine', 'Routine exam', 'Definitive', 'Continue current diet', '2026-02-06 14:20:00', '2026-02-06 14:40:00'),

-- Lola diagnoses
('diag-001-025', 'clinic-001', 'pat-001-013', 'Patellar Luxation Grade 2', 'Right knee instability', '2026-01-10', '09:20', 'Chronic',
 'Dr. Sarah Mitchell', 'Consultation', 'Knee pain', 'Definitive', 'Surgery recommended', '2026-01-10 09:20:00', '2026-01-10 09:40:00'),
('diag-001-026', 'clinic-001', 'pat-001-013', 'Post-Operative Recovery', 'Surgical repair successful', '2026-02-07', '09:15', 'Acute',
 'Dr. James Rodriguez', 'Follow-up', 'Post-surgery assessment', 'Definitive', 'Excellent healing', '2026-02-07 09:15:00', '2026-02-07 09:30:00'),

-- Oliver diagnoses
('diag-001-027', 'clinic-001', 'pat-001-014', 'Healthy', 'Annual exam normal', '2026-01-17', '09:15', 'Preventive',
 'Dr. Michael Thompson', 'Routine', 'Annual exam', 'Definitive', 'All parameters normal', '2026-01-17 09:15:00', '2026-01-17 09:30:00'),
('diag-001-028', 'clinic-001', 'pat-001-014', 'Healthy', 'Vaccination completed', '2026-02-14', '14:15', 'Preventive',
 'Nurse Emily Chen', 'Vaccination', 'Annual vaccines', 'Definitive', 'No reactions observed', '2026-02-14 14:15:00', '2026-02-14 14:30:00'),

-- Toby diagnoses
('diag-001-029', 'clinic-001', 'pat-001-015', 'Chronic Otitis', 'Recurring ear infections', '2026-01-13', '10:15', 'Chronic',
 'Dr. Sarah Mitchell', 'Follow-up', 'Ear cleaning', 'Definitive', 'Maintenance ear cleaning', '2026-01-13 10:15:00', '2026-01-13 10:30:00'),
('diag-001-030', 'clinic-001', 'pat-001-015', 'Otitis - Managed', 'Ears responding to treatment', '2026-01-31', '10:15', 'Chronic',
 'Dr. Sarah Mitchell', 'Follow-up', 'Ear infection recheck', 'Definitive', 'Continue ear drops', '2026-01-31 10:15:00', '2026-01-31 10:30:00'),

-- Chloe diagnoses
('diag-001-031', 'clinic-001', 'pat-001-016', 'Healthy', 'High energy, good condition', '2026-01-14', '11:15', 'Preventive',
 'Nurse Emily Chen', 'Vaccination', 'Vaccines', 'Definitive', 'Very active cat', '2026-01-14 11:15:00', '2026-01-14 11:30:00'),
('diag-001-032', 'clinic-001', 'pat-001-016', 'Healthy', 'Activity level appropriate', '2026-02-10', '11:45', 'Preventive',
 'Dr. Michael Thompson', 'Routine', 'Activity check', 'Definitive', 'No concerns', '2026-02-10 11:45:00', '2026-02-10 12:00:00'),

-- Duke diagnoses
('diag-001-033', 'clinic-001', 'pat-001-017', 'Behavioral - Anxiety', 'Aggressive when stressed', '2026-01-13', '13:45', 'Behavioral',
 'Nurse Emily Chen', 'Vaccination', 'Annual vaccines', 'Probable', 'Recommend behavioral training', '2026-01-13 13:45:00', '2026-01-13 14:00:00'),
('diag-001-034', 'clinic-001', 'pat-001-017', 'Healthy', 'Physical exam normal', '2026-02-11', '10:15', 'Preventive',
 'Nurse Emily Chen', 'Vaccination', 'Boosters', 'Definitive', 'Muzzle used successfully', '2026-02-11 10:15:00', '2026-02-11 10:30:00'),

-- Princess diagnoses
('diag-001-035', 'clinic-001', 'pat-001-018', 'Healthy', 'Skin condition good', '2026-01-17', '13:45', 'Preventive',
 'Nurse Emily Chen', 'Vaccination', 'Annual vaccines', 'Definitive', 'Temperature regulated properly', '2026-01-17 13:45:00', '2026-01-17 14:00:00'),
('diag-001-036', 'clinic-001', 'pat-001-018', 'Healthy', 'Skin assessment normal', '2026-02-15', '13:45', 'Preventive',
 'Dr. Michael Thompson', 'Routine', 'Skin assessment', 'Definitive', 'No dermatological issues', '2026-02-15 13:45:00', '2026-02-15 14:00:00'),

-- Bear diagnoses
('diag-001-037', 'clinic-001', 'pat-001-019', 'Healthy', 'Annual wellness normal', '2026-01-16', '10:45', 'Preventive',
 'Dr. Sarah Mitchell', 'Routine', 'Annual wellness', 'Definitive', 'Large breed monitoring', '2026-01-16 10:45:00', '2026-01-16 11:00:00'),
('diag-001-038', 'clinic-001', 'pat-001-019', 'Healthy', 'General health excellent', '2026-02-12', '13:45', 'Preventive',
 'Dr. Sarah Mitchell', 'Routine', 'General health', 'Definitive', 'Continue current care', '2026-02-12 13:45:00', '2026-02-12 14:00:00'),

-- Whiskers diagnoses
('diag-001-039', 'clinic-001', 'pat-001-020', 'FIV Positive - Stable', 'No clinical signs of disease', '2026-01-16', '15:15', 'Chronic',
 'Dr. Michael Thompson', 'Follow-up', 'FIV monitoring', 'Definitive', 'Indoor only, monitor health', '2026-01-16 15:15:00', '2026-01-16 15:30:00'),
('diag-001-040', 'clinic-001', 'pat-001-020', 'FIV - Asymptomatic', 'Blood panel normal', '2026-02-13', '09:45', 'Chronic',
 'Dr. Michael Thompson', 'Follow-up', 'FIV panel', 'Definitive', 'Continue monitoring', '2026-02-13 09:45:00', '2026-02-13 10:00:00');

-- Verification
SELECT 'Step 4 Diagnoses: ' || COUNT(*) || ' diagnoses inserted' FROM diagnoses WHERE clinic_id = 'clinic-001';
