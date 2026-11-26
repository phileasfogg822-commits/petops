-- BILLS (35 bills linked to completed appointments and procedures)
INSERT INTO bills (
  id, clinic_id, patient_id, staff_id, subtotal, discount, tax, total,
  billable, status, paid_amount, balance_amount, ref, date, notes,
  payment_mode, created_at
) VALUES
-- Bill for Max's annual checkup
('bill-001-001', 'clinic-001', 'pat-001-001', 'staff-001-001', 185.00, 0, 0, 185.00,
 TRUE, 'Paid', 185.00, 0.00, 'bill-001-001', '2026-01-02', 'Annual exam with arthritis meds',
 'Credit Card', '2026-01-02 10:30:00'),

-- Bill for Luna's thyroid check
('bill-001-002', 'clinic-001', 'pat-001-003', 'staff-001-002', 140.00, 0, 0, 140.00,
 TRUE, 'Paid', 140.00, 0.00, 'bill-001-002', '2026-01-02', 'Thyroid medication adjustment',
 'Debit Card', '2026-01-02 11:30:00'),

-- Bill for Daisy's diabetes follow-up
('bill-001-003', 'clinic-001', 'pat-001-005', 'staff-001-002', 165.00, 0, 0, 165.00,
 TRUE, 'Paid', 165.00, 0.00, 'bill-001-003', '2026-01-03', 'Diabetes monitoring',
 'Cash', '2026-01-03 12:00:00'),

-- Bill for Bella's vaccination
('bill-001-004', 'clinic-001', 'pat-001-002', 'staff-001-004', 125.00, 0, 0, 125.00,
 TRUE, 'Paid', 125.00, 0.00, 'bill-001-004', '2026-01-06', 'Annual vaccines (DHPP + Rabies)',
 'Credit Card', '2026-01-06 15:00:00'),

-- Bill for Buddy's consultation
('bill-001-005', 'clinic-001', 'pat-001-008', 'staff-001-001', 95.00, 0, 0, 95.00,
 TRUE, 'Paid', 95.00, 0.00, 'bill-001-005', '2026-01-06', 'Breathing issues consultation',
 'Debit Card', '2026-01-06 16:30:00'),

-- Bill for Rocky's surgery (large bill)
('bill-001-006', 'clinic-001', 'pat-001-006', 'staff-001-003', 685.00, 0, 0, 685.00,
 TRUE, 'Paid', 685.00, 0.00, 'bill-001-006', '2026-01-07', 'Lipoma removal surgery with histopath',
 'Credit Card', '2026-01-07 13:00:00'),

-- Bill for Charlie's rabies vaccine
('bill-001-007', 'clinic-001', 'pat-001-004', 'staff-001-004', 110.00, 0, 0, 110.00,
 TRUE, 'Paid', 110.00, 0.00, 'bill-001-007', '2026-01-08', 'Rabies booster and exam',
 'Cash', '2026-01-08 14:00:00'),

-- Bill for Cooper's follow-up
('bill-001-008', 'clinic-001', 'pat-001-010', 'staff-001-003', 135.00, 0, 0, 135.00,
 TRUE, 'Paid', 135.00, 0.00, 'bill-001-008', '2026-01-08', 'Ear infection treatment',
 'Credit Card', '2026-01-08 11:00:00'),

-- Bill for Sadie's routine exam
('bill-001-009', 'clinic-001', 'pat-001-011', 'staff-001-001', 115.00, 0, 0, 115.00,
 TRUE, 'Paid', 115.00, 0.00, 'bill-001-009', '2026-01-09', 'Spinal health checkup',
 'Debit Card', '2026-01-09 12:30:00'),

-- Bill for Molly's grooming
('bill-001-010', 'clinic-001', 'pat-001-007', 'staff-001-003', 310.00, 0, 0, 310.00,
 TRUE, 'Paid', 310.00, 0.00, 'bill-001-010', '2026-01-10', 'Dental cleaning under anesthesia',
 'Credit Card', '2026-01-10 16:00:00'),

-- Bill for Lola's consultation
('bill-001-011', 'clinic-001', 'pat-001-013', 'staff-001-001', 125.00, 0, 0, 125.00,
 TRUE, 'Paid', 125.00, 0.00, 'bill-001-011', '2026-01-10', 'Knee pain assessment',
 'Cash', '2026-01-10 10:00:00'),

-- Bill for Toby's follow-up
('bill-001-012', 'clinic-001', 'pat-001-015', 'staff-001-001', 145.00, 0, 0, 145.00,
 TRUE, 'Paid', 145.00, 0.00, 'bill-001-012', '2026-01-13', 'Ear cleaning and medication',
 'Credit Card', '2026-01-13 11:00:00'),

-- Bill for Duke's vaccination
('bill-001-013', 'clinic-001', 'pat-001-017', 'staff-001-004', 135.00, 0, 0, 135.00,
 TRUE, 'Paid', 135.00, 0.00, 'bill-001-013', '2026-01-13', 'Annual vaccines and calming supplement',
 'Debit Card', '2026-01-13 14:30:00'),

-- Bill for Sophie's checkup
('bill-001-014', 'clinic-001', 'pat-001-009', 'staff-001-002', 90.00, 0, 0, 90.00,
 TRUE, 'Paid', 90.00, 0.00, 'bill-001-014', '2026-01-14', 'Annual wellness exam',
 'Cash', '2026-01-14 10:30:00'),

-- Bill for Chloe's vaccination
('bill-001-015', 'clinic-001', 'pat-001-016', 'staff-001-004', 115.00, 0, 0, 115.00,
 TRUE, 'Paid', 115.00, 0.00, 'bill-001-015', '2026-01-14', 'FVRCP and Rabies vaccines',
 'Credit Card', '2026-01-14 12:00:00'),

-- Bill for Milo's checkup
('bill-001-016', 'clinic-001', 'pat-001-012', 'staff-001-004', 85.00, 0, 0, 85.00,
 TRUE, 'Paid', 85.00, 0.00, 'bill-001-016', '2026-01-15', 'Routine weight check',
 'Debit Card', '2026-01-15 15:00:00'),

-- Bill for Bear's wellness
('bill-001-017', 'clinic-001', 'pat-001-019', 'staff-001-001', 135.00, 0, 0, 135.00,
 TRUE, 'Paid', 135.00, 0.00, 'bill-001-017', '2026-01-16', 'Annual wellness with joint supplement',
 'Credit Card', '2026-01-16 11:30:00'),

-- Bill for Whiskers' FIV monitoring
('bill-001-018', 'clinic-001', 'pat-001-020', 'staff-001-002', 155.00, 0, 0, 155.00,
 TRUE, 'Paid', 155.00, 0.00, 'bill-001-018', '2026-01-16', 'FIV monitoring visit',
 'Cash', '2026-01-16 16:00:00'),

-- Bill for Oliver's annual exam
('bill-001-019', 'clinic-001', 'pat-001-014', 'staff-001-004', 95.00, 0, 0, 95.00,
 TRUE, 'Paid', 95.00, 0.00, 'bill-001-019', '2026-01-17', 'Annual wellness exam',
 'Debit Card', '2026-01-17 10:00:00'),

-- Bill for Princess' vaccination
('bill-001-020', 'clinic-001', 'pat-001-018', 'staff-001-004', 120.00, 0, 0, 120.00,
 TRUE, 'Paid', 120.00, 0.00, 'bill-001-020', '2026-01-17', 'Annual vaccines for Sphynx',
 'Credit Card', '2026-01-17 14:30:00'),

-- Bill for Rocky's post-surgery check
('bill-001-021', 'clinic-001', 'pat-001-006', 'staff-001-004', 60.00, 0, 0, 60.00,
 TRUE, 'Paid', 60.00, 0.00, 'bill-001-021', '2026-01-21', 'Suture removal and wound check',
 'Cash', '2026-01-21 12:30:00'),

-- Bill for Luna's lab work
('bill-001-022', 'clinic-001', 'pat-001-003', 'staff-001-002', 140.00, 0, 0, 140.00,
 TRUE, 'Paid', 140.00, 0.00, 'bill-001-022', '2026-01-22', 'Thyroid panel',
 'Credit Card', '2026-01-22 11:00:00'),

-- Bill for Bella's dental
('bill-001-023', 'clinic-001', 'pat-001-002', 'staff-001-003', 485.00, 0, 0, 485.00,
 TRUE, 'Paid', 485.00, 0.00, 'bill-001-023', '2026-01-24', 'Dental prophylaxis under anesthesia',
 'Credit Card', '2026-01-24 12:30:00'),

-- Bill for Charlie's weight check
('bill-001-024', 'clinic-001', 'pat-001-004', 'staff-001-001', 95.00, 0, 0, 95.00,
 TRUE, 'Paid', 95.00, 0.00, 'bill-001-024', '2026-01-27', 'Weight management consultation',
 'Debit Card', '2026-01-27 14:00:00'),

-- Bill for Lola's surgery (large bill)
('bill-001-025', 'clinic-001', 'pat-001-013', 'staff-001-003', 1385.00, 0, 0, 1385.00,
 TRUE, 'Paid', 1385.00, 0.00, 'bill-001-025', '2026-01-28', 'Patellar luxation repair surgery',
 'Credit Card', '2026-01-28 16:00:00'),

-- Bill for Sadie's follow-up
('bill-001-026', 'clinic-001', 'pat-001-011', 'staff-001-001', 365.00, 0, 0, 365.00,
 TRUE, 'Paid', 365.00, 0.00, 'bill-001-026', '2026-01-29', 'Back pain assessment with x-rays',
 'Credit Card', '2026-01-29 12:00:00'),

-- Bill for Toby's ear infection
('bill-001-027', 'clinic-001', 'pat-001-015', 'staff-001-002', 185.00, 0, 0, 185.00,
 TRUE, 'Paid', 185.00, 0.00, 'bill-001-027', '2026-01-31', 'Ear culture and medication',
 'Debit Card', '2026-01-31 11:00:00'),

-- Bill for Daisy's lab work
('bill-001-028', 'clinic-001', 'pat-001-005', 'staff-001-002', 220.00, 0, 0, 220.00,
 TRUE, 'Paid', 220.00, 0.00, 'bill-001-028', '2026-02-03', 'Glucose monitoring curve',
 'Cash', '2026-02-03 18:00:00'),

-- Bill for Molly's check
('bill-001-029', 'clinic-001', 'pat-001-007', 'staff-001-002', 75.00, 0, 0, 75.00,
 TRUE, 'Paid', 75.00, 0.00, 'bill-001-029', '2026-02-04', 'Routine wellness check',
 'Credit Card', '2026-02-04 14:00:00'),

-- Bill for Sophie's vaccination
('bill-001-030', 'clinic-001', 'pat-001-009', 'staff-001-004', 115.00, 0, 0, 115.00,
 TRUE, 'Paid', 115.00, 0.00, 'bill-001-030', '2026-02-05', 'Rabies and DHPP vaccines',
 'Debit Card', '2026-02-05 11:30:00'),

-- Bill for Milo's checkup
('bill-001-031', 'clinic-001', 'pat-001-012', 'staff-001-002', 105.00, 0, 0, 105.00,
 TRUE, 'Paid', 105.00, 0.00, 'bill-001-031', '2026-02-06', 'Routine exam with fecal test',
 'Cash', '2026-02-06 15:00:00'),

-- Bill for Lola's post-surgery
('bill-001-032', 'clinic-001', 'pat-001-013', 'staff-001-004', 95.00, 0, 0, 95.00,
 TRUE, 'Paid', 95.00, 0.00, 'bill-001-032', '2026-02-07', 'Post-op check and suture removal',
 'Credit Card', '2026-02-07 10:00:00'),

-- Bill for Chloe's activity check
('bill-001-033', 'clinic-001', 'pat-001-016', 'staff-001-002', 70.00, 0, 0, 70.00,
 TRUE, 'Paid', 70.00, 0.00, 'bill-001-033', '2026-02-10', 'Hyperactivity assessment',
 'Debit Card', '2026-02-10 12:30:00'),

-- Bill for Duke's booster
('bill-001-034', 'clinic-001', 'pat-001-017', 'staff-001-004', 85.00, 0, 0, 85.00,
 TRUE, 'Paid', 85.00, 0.00, 'bill-001-034', '2026-02-11', 'Bordetella booster',
 'Cash', '2026-02-11 11:00:00'),

-- Bill for Bear's routine
('bill-001-035', 'clinic-001', 'pat-001-019', 'staff-001-001', 80.00, 0, 0, 80.00,
 TRUE, 'Paid', 80.00, 0.00, 'bill-001-035', '2026-02-12', 'General health check',
 'Credit Card', '2026-02-12 14:30:00');

-- BILL ITEMS (linking bills to inventory items)
INSERT INTO bill_items (
  id, bill_id, inventory_item_id, description, qty, unit_price, line_total
) VALUES
('billitem-001-001', 'bill-001-001', 'inv-001-016', 'Physical Examination', 1, 75.00, 75.00),
('billitem-001-002', 'bill-001-001', 'inv-001-007', 'Gabapentin 100mg', 1, 30.00, 30.00),
('billitem-001-003', 'bill-001-001', 'inv-001-002', 'Carprofen 75mg', 1, 25.00, 25.00),
('billitem-001-004', 'bill-001-002', 'inv-001-017', 'Blood Chemistry Panel', 1, 65.00, 65.00),
('billitem-001-005', 'bill-001-002', 'inv-001-016', 'Follow-up Examination', 1, 75.00, 75.00),
('billitem-001-006', 'bill-001-003', 'inv-001-017', 'Blood Chemistry Panel', 1, 65.00, 65.00),
('billitem-001-007', 'bill-001-003', 'inv-001-016', 'Diabetes Monitoring', 1, 100.00, 100.00),
('billitem-001-008', 'bill-001-004', 'inv-001-013', 'DHPP Vaccine', 1, 45.00, 45.00),
('billitem-001-009', 'bill-001-004', 'inv-001-014', 'Rabies Vaccine', 1, 35.00, 35.00),
('billitem-001-010', 'bill-001-004', 'inv-001-016', 'Vaccination Exam', 1, 45.00, 45.00),
('billitem-001-011', 'bill-001-005', 'inv-001-016', 'Consultation - Respiratory', 1, 95.00, 95.00),
('billitem-001-012', 'bill-001-006', 'inv-001-011', 'Wound Suturing Kit', 1, 85.00, 85.00),
('billitem-001-013', 'bill-001-006', 'inv-001-001', 'Amoxicillin 500mg', 3, 15.00, 45.00),
('billitem-001-014', 'bill-001-006', 'inv-001-002', 'Carprofen 75mg', 2, 25.00, 50.00),
('billitem-001-015', 'bill-001-006', 'inv-001-016', 'Surgical Procedure - Minor', 1, 350.00, 350.00),
('billitem-001-016', 'bill-001-007', 'inv-001-014', 'Rabies Vaccine', 1, 35.00, 35.00),
('billitem-001-017', 'bill-001-007', 'inv-001-016', 'Physical Examination', 1, 75.00, 75.00),
('billitem-001-018', 'bill-001-008', 'inv-001-005', 'Cephalexin 500mg', 2, 20.00, 40.00),
('billitem-001-019', 'bill-001-008', 'inv-001-016', 'Follow-up Examination', 1, 75.00, 75.00),
('billitem-001-020', 'bill-001-008', 'inv-001-018', 'Ear Cytology', 1, 20.00, 20.00),
('billitem-001-021', 'bill-001-009', 'inv-001-016', 'Physical Examination', 1, 75.00, 75.00),
('billitem-001-022', 'bill-001-009', 'inv-001-019', 'Spinal Assessment (X-Ray)', 1, 40.00, 40.00),
('billitem-001-023', 'bill-001-010', 'inv-001-009', 'Dental Cleaning', 1, 200.00, 200.00),
('billitem-001-024', 'bill-001-010', 'inv-001-016', 'Anesthesia', 1, 85.00, 85.00),
('billitem-001-025', 'bill-001-011', 'inv-001-016', 'Orthopedic Consultation', 1, 125.00, 125.00),
('billitem-001-026', 'bill-001-012', 'inv-001-016', 'Deep Ear Cleaning', 1, 95.00, 95.00),
('billitem-001-027', 'bill-001-012', 'inv-001-005', 'Cephalexin 500mg', 1, 20.00, 20.00),
('billitem-001-028', 'bill-001-013', 'inv-001-013', 'DHPP Vaccine', 1, 45.00, 45.00),
('billitem-001-029', 'bill-001-013', 'inv-001-014', 'Rabies Vaccine', 1, 35.00, 35.00),
('billitem-001-030', 'bill-001-013', 'inv-001-016', 'Vaccination Exam', 1, 45.00, 45.00),
('billitem-001-031', 'bill-001-014', 'inv-001-016', 'Annual Wellness Exam', 1, 90.00, 90.00),
('billitem-001-032', 'bill-001-015', 'inv-001-014', 'Rabies Vaccine', 1, 35.00, 35.00),
('billitem-001-033', 'bill-001-015', 'inv-001-016', 'Feline Examination', 1, 35.00, 35.00),
('billitem-001-034', 'bill-001-016', 'inv-001-016', 'Weight Check', 1, 45.00, 45.00),
('billitem-001-035', 'bill-001-017', 'inv-001-016', 'Large Breed Wellness', 1, 95.00, 95.00),
('billitem-001-036', 'bill-001-018', 'inv-001-016', 'FIV Monitoring Exam', 1, 75.00, 75.00),
('billitem-001-037', 'bill-001-019', 'inv-001-016', 'Annual Exam', 1, 95.00, 95.00),
('billitem-001-038', 'bill-001-020', 'inv-001-014', 'Rabies Vaccine', 1, 35.00, 35.00),
('billitem-001-039', 'bill-001-021', 'inv-001-016', 'Suture Removal', 1, 35.00, 35.00),
('billitem-001-040', 'bill-001-022', 'inv-001-017', 'Thyroid Panel', 1, 85.00, 85.00),
('billitem-001-041', 'bill-001-023', 'inv-001-009', 'Dental Prophylaxis', 1, 350.00, 350.00),
('billitem-001-042', 'bill-001-024', 'inv-001-016', 'Weight Management', 1, 75.00, 75.00),
('billitem-001-043', 'bill-001-025', 'inv-001-010', 'Spay/Neuter Surgery', 1, 1200.00, 1200.00),
('billitem-001-044', 'bill-001-026', 'inv-001-019', 'X-Ray', 1, 180.00, 180.00),
('billitem-001-045', 'bill-001-027', 'inv-001-019', 'Ear Culture', 1, 115.00, 115.00),
('billitem-001-046', 'bill-001-028', 'inv-001-017', 'Glucose Curve', 1, 150.00, 150.00),
('billitem-001-047', 'bill-001-029', 'inv-001-016', 'Wellness Check', 1, 75.00, 75.00),
('billitem-001-048', 'bill-001-030', 'inv-001-014', 'Rabies Vaccine', 1, 35.00, 35.00),
('billitem-001-049', 'bill-001-031', 'inv-001-020', 'Fecal Examination', 1, 40.00, 40.00),
('billitem-001-050', 'bill-001-032', 'inv-001-016', 'Post-Op Check', 1, 60.00, 60.00),
('billitem-001-051', 'bill-001-033', 'inv-001-016', 'Activity Assessment', 1, 70.00, 70.00),
('billitem-001-052', 'bill-001-034', 'inv-001-013', 'Bordetella Vaccine', 1, 40.00, 40.00),
('billitem-001-053', 'bill-001-035', 'inv-001-016', 'General Health Check', 1, 80.00, 80.00);

-- ESTIMATES (15 estimates for upcoming procedures)
INSERT INTO estimates (
  id, clinic_id, patient_id, total, status, created_at
) VALUES
('est-001-001', 'clinic-001', 'pat-001-008', 650.00, 'Approved', '2026-02-18 11:30:00'),
('est-001-002', 'clinic-001', 'pat-001-012', 350.00, 'Pending', '2026-02-15 10:00:00'),
('est-001-003', 'clinic-001', 'pat-001-004', 450.00, 'Approved', '2026-02-14 14:00:00'),
('est-001-004', 'clinic-001', 'pat-001-001', 1800.00, 'Pending', '2026-02-15 15:00:00'),
('est-001-005', 'clinic-001', 'pat-001-016', 250.00, 'Pending', '2026-02-10 13:00:00'),
('est-001-006', 'clinic-001', 'pat-001-003', 185.00, 'Approved', '2026-02-01 10:00:00'),
('est-001-007', 'clinic-001', 'pat-001-005', 220.00, 'Approved', '2026-02-03 11:00:00'),
('est-001-008', 'clinic-001', 'pat-001-019', 950.00, 'Pending', '2026-02-12 15:00:00'),
('est-001-009', 'clinic-001', 'pat-001-020', 175.00, 'Approved', '2026-02-13 11:00:00'),
('est-001-010', 'clinic-001', 'pat-001-011', 850.00, 'Pending', '2026-02-08 10:00:00'),
('est-001-011', 'clinic-001', 'pat-001-007', 425.00, 'Pending', '2026-02-04 15:00:00'),
('est-001-012', 'clinic-001', 'pat-001-015', 320.00, 'Approved', '2026-01-31 12:00:00'),
('est-001-013', 'clinic-001', 'pat-001-017', 450.00, 'Pending', '2026-02-11 12:00:00'),
('est-001-014', 'clinic-001', 'pat-001-014', 95.00, 'Approved', '2026-02-14 15:00:00'),
('est-001-015', 'clinic-001', 'pat-001-018', 120.00, 'Approved', '2026-02-15 14:30:00');

-- Verification
SELECT 'Step 5B Bills: ' || COUNT(*) || ' bills inserted' FROM bills WHERE clinic_id = 'clinic-001';
SELECT 'Step 5B Bill Items: ' || COUNT(*) || ' bill items inserted' FROM bill_items;
SELECT 'Step 5B Estimates: ' || COUNT(*) || ' estimates inserted' FROM estimates WHERE clinic_id = 'clinic-001';

-- Final Summary
SELECT 'COMPLETE DATA GENERATION SUMMARY FOR CLINIC-001';
SELECT 'Staff: ' || COUNT(*) FROM staff WHERE clinic_id = 'clinic-001';
SELECT 'Inventory Items: ' || COUNT(*) FROM inventory_items WHERE clinic_id = 'clinic-001';
SELECT 'Patients: ' || COUNT(*) FROM patients WHERE clinic_id = 'clinic-001';
SELECT 'Appointments: ' || COUNT(*) FROM appointments WHERE clinic_id = 'clinic-001';
SELECT 'Diagnoses: ' || COUNT(*) FROM diagnoses WHERE clinic_id = 'clinic-001';
SELECT 'Procedures: ' || COUNT(*) FROM procedures WHERE clinic_id = 'clinic-001';
SELECT 'Prescriptions: ' || COUNT(*) FROM prescriptions WHERE clinic_id = 'clinic-001';
SELECT 'Vaccinations: ' || COUNT(*) FROM vaccinations WHERE clinic_id = 'clinic-001';
SELECT 'Dewormings: ' || COUNT(*) FROM dewormings WHERE clinic_id = 'clinic-001';
SELECT 'Bills: ' || COUNT(*) FROM bills WHERE clinic_id = 'clinic-001';
SELECT 'Bill Items: ' || COUNT(*) FROM bill_items;
SELECT 'Estimates: ' || COUNT(*) FROM estimates WHERE clinic_id = 'clinic-001';
