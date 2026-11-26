-- ============================================
-- STEP 4B: Procedures and Prescriptions
-- Clinic: clinic-001
-- ============================================

-- PROCEDURES (20 procedures linked to surgeries/dental work)
INSERT INTO procedures (
  id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at,
  performed_by, category, description, duration_minutes
) VALUES
('proc-001-001', 'clinic-001', 'pat-001-006', 'Lipoma Removal', 'Clean margins obtained, sent to pathology',
 '2026-01-07 09:00:00', 'Completed', '2026-01-07 09:00:00', 'staff-001-003', 'Surgery',
 'Surgical excision of benign lipoma from left flank', 45),

('proc-001-002', 'clinic-001', 'pat-001-002', 'Dental Prophylaxis', 'Removed moderate calculus, all teeth stable',
 '2026-01-24 10:30:00', 'Completed', '2026-01-24 10:30:00', 'staff-001-003', 'Dental',
 'Complete oral examination and teeth cleaning', 60),

('proc-001-003', 'clinic-001', 'pat-001-007', 'Dental Cleaning', 'Stage 2 dental disease, no extractions needed',
 '2026-01-10 14:00:00', 'Completed', '2026-01-10 14:00:00', 'staff-001-005', 'Dental',
 'Routine dental cleaning and polishing', 45),

('proc-001-004', 'clinic-001', 'pat-001-013', 'Patellar Luxation Repair',
 'Trochlear recession and tibial tuberosity transposition performed', '2026-01-28 08:00:00',
 'Completed', '2026-01-28 08:00:00', 'staff-001-003', 'Surgery',
 'Surgical correction of right patellar luxation', 90),

('proc-001-005', 'clinic-001', 'pat-001-001', 'Radiograph - Hips',
 'OFA positioning, moderate dysplastic changes visible', '2026-02-15 10:00:00',
 'Completed', '2026-02-15 10:00:00', 'staff-001-002', 'Diagnostic',
 'Bilateral hip radiographs to assess dysplasia', 20),

('proc-001-006', 'clinic-001', 'pat-001-003', 'Thyroid Panel',
 'Blood draw and analysis, results within normal limits', '2026-01-22 09:30:00',
 'Completed', '2026-01-22 09:30:00', 'staff-001-002', 'Laboratory',
 'Complete thyroid function testing', 5),

('proc-001-007', 'clinic-001', 'pat-001-005', 'Blood Glucose Monitoring',
 '8-hour glucose monitoring, levels well controlled', '2026-02-03 08:00:00',
 'Completed', '2026-02-03 08:00:00', 'staff-001-002', 'Laboratory',
 'Fasting blood glucose curve', 180),

('proc-001-008', 'clinic-001', 'pat-001-010', 'Ear Cytology',
 'Cocci bacteria identified, gram positive', '2026-01-08 10:00:00',
 'Completed', '2026-01-08 10:00:00', 'staff-001-003', 'Laboratory',
 'Microscopic examination of ear discharge', 10),

('proc-001-009', 'clinic-001', 'pat-001-011', 'Spinal Radiographs',
 'Mild disc space narrowing T12-L1', '2026-01-29 11:00:00',
 'Completed', '2026-01-29 11:00:00', 'staff-001-002', 'Diagnostic',
 'Thoracolumbar spine x-rays', 25),

('proc-001-010', 'clinic-001', 'pat-001-013', 'Suture Removal',
 'Incision well healed, no complications', '2026-02-07 09:00:00',
 'Completed', '2026-02-07 09:00:00', 'staff-001-004', 'Post-Op',
 'Removal of surgical sutures from knee', 10),

('proc-001-011', 'clinic-001', 'pat-001-006', 'Suture Removal',
 'Excellent healing, histopath confirms benign lipoma', '2026-01-21 11:30:00',
 'Completed', '2026-01-21 11:30:00', 'staff-001-004', 'Post-Op',
 'Removal of flank incision sutures', 10),

('proc-001-012', 'clinic-001', 'pat-001-015', 'Ear Cleaning - Deep',
 'Heavy cerumen and debris removed', '2026-01-13 10:00:00',
 'Completed', '2026-01-13 10:00:00', 'staff-001-001', 'Dermatology',
 'Bilateral ear canal flush and cleaning', 30),

('proc-001-013', 'clinic-001', 'pat-001-004', 'Weight Assessment',
 'BCS 7/9, target weight 32kg', '2026-01-27 13:00:00',
 'Completed', '2026-01-27 13:00:00', 'staff-001-001', 'Preventive',
 'Body condition scoring and weight plan', 15),

('proc-001-014', 'clinic-001', 'pat-001-020', 'FIV Blood Panel',
 'All values within normal limits', '2026-02-13 09:30:00',
 'Completed', '2026-02-13 09:30:00', 'staff-001-002', 'Laboratory',
 'Complete blood count and biochemistry for FIV monitoring', 5),

('proc-001-015', 'clinic-001', 'pat-001-010', 'Ear Recheck',
 'Both ears clear, infection resolved', '2026-02-19 14:00:00',
 'Completed', '2026-02-19 14:00:00', 'staff-001-003', 'Dermatology',
 'Follow-up otoscopic examination', 15),

('proc-001-016', 'clinic-001', 'pat-001-008', 'Pre-Anesthetic Bloodwork',
 'All parameters WNL, cleared for anesthesia', '2026-02-18 10:30:00',
 'Completed', '2026-02-18 10:30:00', 'staff-001-002', 'Laboratory',
 'Chemistry panel and CBC before dental surgery', 5),

('proc-001-017', 'clinic-001', 'pat-001-003', 'Urinalysis',
 'Specific gravity slightly elevated, otherwise normal', '2026-01-02 10:30:00',
 'Completed', '2026-01-02 10:30:00', 'staff-001-002', 'Laboratory',
 'Complete urinalysis for hyperthyroid monitoring', 5),

('proc-001-018', 'clinic-001', 'pat-001-019', 'Joint Supplement Consultation',
 'Started on glucosamine/chondroitin supplement', '2026-01-16 10:30:00',
 'Completed', '2026-01-16 10:30:00', 'staff-001-001', 'Preventive',
 'Large breed joint health assessment', 20),

('proc-001-019', 'clinic-001', 'pat-001-012', 'Fecal Examination',
 'No parasites detected', '2026-02-06 14:00:00',
 'Completed', '2026-02-06 14:00:00', 'staff-001-002', 'Laboratory',
 'Fecal flotation for parasite screening', 5),

('proc-001-020', 'clinic-001', 'pat-001-015', 'Ear Culture',
 'Staphylococcus isolated, sensitive to cephalexin', '2026-01-31 10:00:00',
 'Completed', '2026-01-31 10:00:00', 'staff-001-002', 'Laboratory',
 'Bacterial culture and sensitivity from ear swab', 5);

-- PRESCRIPTIONS (25 prescriptions)
INSERT INTO prescriptions (
  id, clinic_id, patient_id, medicine_name, dosage, frequency, duration,
  created_at, staff_id, diagnosis, notes, prescription_date, status
) VALUES
-- Max prescriptions
('rx-001-001', 'clinic-001', 'pat-001-001', 'Carprofen', 'As directed', 'BID', '30 days',
 '2026-01-02 10:00:00', 'staff-001-001', 'Osteoarthritis', 'For chronic arthritis pain management', '2026-01-02', 'Active'),
 
('rx-001-002', 'clinic-001', 'pat-001-001', 'Gabapentin', 'As directed', 'BID', '30 days',
 '2026-02-15 11:00:00', 'staff-001-001', 'Hip Dysplasia', 'Continue pain management', '2026-02-15', 'Active'),

-- Luna prescriptions
('rx-001-003', 'clinic-001', 'pat-001-003', 'Methimazole', 'As directed', 'BID', '30 days',
 '2026-01-02 11:00:00', 'staff-001-002', 'Hyperthyroidism', 'Hyperthyroid medication adjusted', '2026-01-02', 'Completed'),
 
('rx-001-004', 'clinic-001', 'pat-001-003', 'Methimazole', 'As directed', 'BID', '30 days',
 '2026-01-22 10:30:00', 'staff-001-002', 'Hyperthyroidism - Controlled', 'Continue current dosage', '2026-01-22', 'Active'),

-- Daisy prescriptions
('rx-001-005', 'clinic-001', 'pat-001-005', 'Insulin', 'As directed', 'BID', '30 days',
 '2026-01-03 11:30:00', 'staff-001-002', 'Diabetes Mellitus', 'Insulin therapy ongoing', '2026-01-03', 'Active'),
 
-- Rocky post-surgery
('rx-001-006', 'clinic-001', 'pat-001-006', 'Amoxicillin', 'As directed', 'BID', '10 days',
 '2026-01-07 12:00:00', 'staff-001-003', 'Lipoma', 'Post-surgical pain and infection prevention', '2026-01-07', 'Completed'),

('rx-001-007', 'clinic-001', 'pat-001-006', 'Amoxicillin', 'As directed', 'BID', '7 days',
 '2026-01-21 12:00:00', 'staff-001-003', 'Post-surgical Recovery', 'Continue antibiotics to complete course', '2026-01-21', 'Completed'),

-- Buddy dental
('rx-001-008', 'clinic-001', 'pat-001-008', 'Amoxicillin', 'As directed', 'BID', '7 days',
 '2026-02-18 11:00:00', 'staff-001-003', 'Dental Disease', 'Pre-surgical antibiotics', '2026-02-18', 'Active'),

-- Cooper ear infection
('rx-001-009', 'clinic-001', 'pat-001-010', 'Cephalexin', 'As directed', 'BID', '10 days',
 '2026-01-08 10:30:00', 'staff-001-003', 'Otitis Externa', 'Ear infection treatment', '2026-01-08', 'Completed'),

('rx-001-010', 'clinic-001', 'pat-001-010', 'Ear Drops', 'As directed', 'BID', '14 days',
 '2026-02-19 14:30:00', 'staff-001-003', 'Otitis - Resolved', 'Maintenance ear drops', '2026-02-19', 'Active'),

-- Sadie back pain
('rx-001-011', 'clinic-001', 'pat-001-011', 'Gabapentin', 'As directed', 'BID', '14 days',
 '2026-01-29 11:40:00', 'staff-001-001', 'Back Pain - Mild', 'Pain management for IVDD', '2026-01-29', 'Active'),

-- Lola knee surgery
('rx-001-012', 'clinic-001', 'pat-001-013', 'Carprofen', 'As directed', 'BID', '10 days',
 '2026-01-28 15:00:00', 'staff-001-003', 'Patellar Luxation Grade 2', 'Post-operative pain control', '2026-01-28', 'Completed'),

('rx-001-013', 'clinic-001', 'pat-001-013', 'Meloxicam', 'As directed', 'SID', '14 days',
 '2026-02-07 09:30:00', 'staff-001-003', 'Post-Operative Recovery', 'Continued NSAID therapy', '2026-02-07', 'Active'),

-- Toby chronic ears
('rx-001-014', 'clinic-001', 'pat-001-015', 'Ear Drops', 'As directed', 'BID', '7 days',
 '2026-01-13 10:30:00', 'staff-001-001', 'Chronic Otitis', 'Chronic otitis maintenance', '2026-01-13', 'Completed'),

('rx-001-015', 'clinic-001', 'pat-001-015', 'Cephalexin', 'As directed', 'BID', '10 days',
 '2026-01-31 10:30:00', 'staff-001-001', 'Otitis - Managed', 'Continue ear treatment based on culture results', '2026-01-31', 'Active'),

-- Bella dental
('rx-001-016', 'clinic-001', 'pat-001-002', 'Amoxicillin', 'As directed', 'BID', '7 days',
 '2026-01-24 12:00:00', 'staff-001-003', 'Dental Calculus', 'Post-dental antibiotics', '2026-01-24', 'Completed'),

-- Charlie weight management (supplement)
('rx-001-017', 'clinic-001', 'pat-001-004', 'Joint Supplement', 'As directed', 'SID', '30 days',
 '2026-01-27 13:30:00', 'staff-001-001', 'Overweight', 'Joint support during weight loss', '2026-01-27', 'Active'),

-- Molly dental
('rx-001-018', 'clinic-001', 'pat-001-007', 'Amoxicillin', 'As directed', 'BID', '7 days',
 '2026-01-10 15:30:00', 'staff-001-005', 'Dental Disease Stage 2', 'Post-dental care', '2026-01-10', 'Completed'),

-- Duke anxiety
('rx-001-019', 'clinic-001', 'pat-001-017', 'Calming Supplement', 'As directed', 'SID', '30 days',
 '2026-01-13 14:00:00', 'staff-001-004', 'Behavioral - Anxiety', 'Calming supplement for stress', '2026-01-13', 'Active'),

-- Bear joint support
('rx-001-020', 'clinic-001', 'pat-001-019', 'Joint Supplement', 'As directed', 'SID', '30 days',
 '2026-01-16 11:00:00', 'staff-001-001', 'Healthy', 'Large breed preventive joint care', '2026-01-16', 'Active'),

-- Whiskers FIV support
('rx-001-021', 'clinic-001', 'pat-001-020', 'Immune Support', 'As directed', 'SID', '30 days',
 '2026-01-16 15:30:00', 'staff-001-002', 'FIV Positive - Stable', 'Immune support for FIV positive cat', '2026-01-16', 'Active'),

-- Additional prescriptions for realistic data
('rx-001-022', 'clinic-001', 'pat-001-002', 'Meloxicam', 'As directed', 'SID', '5 days',
 '2026-01-24 12:15:00', 'staff-001-003', 'Dental Calculus', 'Pain control post-dental', '2026-01-24', 'Completed'),

('rx-001-023', 'clinic-001', 'pat-001-011', 'Carprofen', 'As directed', 'SID', '7 days',
 '2026-01-09 12:00:00', 'staff-001-001', 'IVDD Risk', 'Preventive anti-inflammatory', '2026-01-09', 'Active'),

('rx-001-024', 'clinic-001', 'pat-001-008', 'Prednisone', 'As directed', 'SID', '5 days',
 '2026-01-06 16:00:00', 'staff-001-001', 'Brachycephalic Airway Syndrome', 'Support for brachycephalic syndrome', '2026-01-06', 'Active'),

('rx-001-025', 'clinic-001', 'pat-001-020', 'Immune Support', 'As directed', 'SID', '30 days',
 '2026-02-13 10:00:00', 'staff-001-002', 'FIV - Asymptomatic', 'Ongoing FIV monitoring support', '2026-02-13', 'Active');

-- Verification
SELECT 'Step 4B Procedures: ' || COUNT(*) || ' procedures inserted' FROM procedures WHERE clinic_id = 'clinic-001';
SELECT 'Step 4B Prescriptions: ' || COUNT(*) || ' prescriptions inserted' FROM prescriptions WHERE clinic_id = 'clinic-001';
