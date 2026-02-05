-- Complete Demo Data for Clinic-001
-- Demo User: admin@clinic-001 / test123
-- This gives clients a fully populated system to explore

-- =========================================
-- STAFF (10 members)
-- =========================================
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active) VALUES
  ('staff-001', 'clinic-001', 'Dr. Sarah Johnson', 'Veterinarian', 'sarah.j@clinic001.com', '555-0101', true),
  ('staff-002', 'clinic-001', 'Dr. Michael Chen', 'Senior Veterinarian', 'michael.c@clinic001.com', '555-0102', true),
  ('staff-003', 'clinic-001', 'Emily Rodriguez', 'Veterinary Technician', 'emily.r@clinic001.com', '555-0103', true),
  ('staff-004', 'clinic-001', 'James Wilson', 'Veterinary Assistant', 'james.w@clinic001.com', '555-0104', true),
  ('staff-005', 'clinic-001', 'Lisa Anderson', 'Receptionist', 'lisa.a@clinic001.com', '555-0105', true),
  ('staff-006', 'clinic-001', 'Dr. Amanda Foster', 'Veterinarian', 'amanda.f@clinic001.com', '555-0106', true),
  ('staff-007', 'clinic-001', 'Carlos Martinez', 'Veterinary Nurse', 'carlos.m@clinic001.com', '555-0107', true),
  ('staff-008', 'clinic-001', 'Jennifer Lee', 'Pharmacy Technician', 'jennifer.l@clinic001.com', '555-0108', true),
  ('staff-009', 'clinic-001', 'Robert Taylor', 'Practice Manager', 'robert.t@clinic001.com', '555-0109', true),
  ('staff-010', 'clinic-001', 'Maria Garcia', 'Groomer', 'maria.g@clinic001.com', '555-0110', true)
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- INVENTORY (15 items)
-- =========================================
INSERT INTO inventory_items (id, clinic_id, name, category, quantity, unit, reorder_level, cost_per_unit, supplier) VALUES
  ('inv-001', 'clinic-001', 'Rabies Vaccine', 'Vaccines', 50, 'doses', 10, 12.50, 'VetSupply Co'),
  ('inv-002', 'clinic-001', 'DHPP Vaccine', 'Vaccines', 45, 'doses', 10, 18.00, 'VetSupply Co'),
  ('inv-003', 'clinic-001', 'Amoxicillin 250mg', 'Antibiotics', 200, 'tablets', 50, 0.75, 'MediVet'),
  ('inv-004', 'clinic-001', 'Carprofen 75mg', 'Pain Relief', 150, 'tablets', 30, 1.20, 'MediVet'),
  ('inv-005', 'clinic-001', 'Flea & Tick Treatment', 'Parasiticides', 80, 'doses', 20, 15.00, 'PetCare Plus'),
  ('inv-006', 'clinic-001', 'Dewormer (Pyrantel)', 'Dewormers', 100, 'tablets', 25, 0.90, 'PetCare Plus'),
  ('inv-007', 'clinic-001', 'Surgical Gloves (L)', 'Supplies', 500, 'pairs', 100, 0.25, 'MedSupply Inc'),
  ('inv-008', 'clinic-001', 'Syringes 3ml', 'Supplies', 300, 'units', 50, 0.15, 'MedSupply Inc'),
  ('inv-009', 'clinic-001', 'Bandages', 'Supplies', 150, 'rolls', 30, 2.50, 'MedSupply Inc'),
  ('inv-010', 'clinic-001', 'IV Fluids (Saline)', 'Medications', 40, 'bags', 10, 8.00, 'VetSupply Co'),
  ('inv-011', 'clinic-001', 'Ear Cleaner', 'Grooming', 60, 'bottles', 15, 6.50, 'PetCare Plus'),
  ('inv-012', 'clinic-001', 'Dental Cleaning Kit', 'Dental', 25, 'kits', 5, 45.00, 'DentalVet'),
  ('inv-013', 'clinic-001', 'X-Ray Film', 'Diagnostics', 100, 'sheets', 20, 3.00, 'MedImaging'),
  ('inv-014', 'clinic-001', 'Blood Test Strips', 'Diagnostics', 200, 'strips', 40, 1.50, 'LabSupply'),
  ('inv-015', 'clinic-001', 'Pet Shampoo', 'Grooming', 35, 'bottles', 10, 8.00, 'PetCare Plus')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- PATIENTS (12 pets)
-- =========================================
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, owner_address, medical_history, allergies) VALUES
  ('pet-001', 'clinic-001', 'Max', 'Dog', 'Golden Retriever', '5 years', 'Male', '32 kg', 'John Smith', '555-1001', 'john.smith@email.com', '123 Oak Street', 'Healthy, regular checkups', 'None'),
  ('pet-002', 'clinic-001', 'Luna', 'Cat', 'Persian', '3 years', 'Female', '4.5 kg', 'Sarah Johnson', '555-1002', 'sarah.j@email.com', '456 Maple Ave', 'Asthma - on medication', 'Chicken'),
  ('pet-003', 'clinic-001', 'Charlie', 'Dog', 'Labrador', '7 years', 'Male', '35 kg', 'Michael Brown', '555-1003', 'michael.b@email.com', '789 Pine Road', 'Hip dysplasia, arthritis', 'None'),
  ('pet-004', 'clinic-001', 'Bella', 'Cat', 'Siamese', '2 years', 'Female', '3.8 kg', 'Emily Davis', '555-1004', 'emily.d@email.com', '321 Elm Street', 'Healthy', 'Fish'),
  ('pet-005', 'clinic-001', 'Rocky', 'Dog', 'German Shepherd', '4 years', 'Male', '38 kg', 'David Wilson', '555-1005', 'david.w@email.com', '654 Cedar Lane', 'Previous ear infections', 'None'),
  ('pet-006', 'clinic-001', 'Whiskers', 'Cat', 'Maine Coon', '6 years', 'Male', '7 kg', 'Lisa Martinez', '555-1006', 'lisa.m@email.com', '987 Birch Court', 'Chronic kidney disease', 'Beef'),
  ('pet-007', 'clinic-001', 'Daisy', 'Dog', 'Beagle', '3 years', 'Female', '12 kg', 'Robert Taylor', '555-1007', 'robert.t@email.com', '147 Spruce Way', 'Healthy, energetic', 'None'),
  ('pet-008', 'clinic-001', 'Shadow', 'Cat', 'British Shorthair', '4 years', 'Male', '5.5 kg', 'Amanda Lee', '555-1008', 'amanda.l@email.com', '258 Willow Drive', 'Diabetes - insulin therapy', 'Grains'),
  ('pet-009', 'clinic-001', 'Buddy', 'Dog', 'Poodle', '8 years', 'Male', '15 kg', 'James Anderson', '555-1009', 'james.a@email.com', '369 Ash Boulevard', 'Arthritis, senior care', 'Soy'),
  ('pet-010', 'clinic-001', 'Mittens', 'Cat', 'Ragdoll', '1 year', 'Female', '4 kg', 'Jennifer White', '555-1010', 'jennifer.w@email.com', '741 Cherry Street', 'Healthy kitten', 'None'),
  ('pet-011', 'clinic-001', 'Duke', 'Dog', 'Boxer', '5 years', 'Male', '30 kg', 'Thomas Garcia', '555-1011', 'thomas.g@email.com', '852 Poplar Road', 'Heart murmur - monitored', 'None'),
  ('pet-012', 'clinic-001', 'Chloe', 'Cat', 'Scottish Fold', '2 years', 'Female', '4.2 kg', 'Maria Rodriguez', '555-1012', 'maria.r@email.com', '963 Walnut Lane', 'Healthy', 'Dairy')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- APPOINTMENTS (20 appointments)
-- =========================================
INSERT INTO appointments (id, clinic_id, pet_id, pet_name, owner_name, date, time, reason, status, notes) VALUES
  ('appt-001', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-02-01', '09:00', 'Annual checkup', 'completed', 'All vitals normal'),
  ('appt-002', 'clinic-001', 'pet-002', 'Luna', 'Sarah Johnson', '2026-02-01', '10:30', 'Asthma follow-up', 'completed', 'Prescription refilled'),
  ('appt-003', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2026-02-02', '11:00', 'Hip X-ray', 'completed', 'Mild arthritis detected'),
  ('appt-004', 'clinic-001', 'pet-004', 'Bella', 'Emily Davis', '2026-02-02', '14:00', 'Vaccination', 'completed', 'FVRCP administered'),
  ('appt-005', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '2026-02-03', '09:30', 'Ear infection check', 'completed', 'Infection cleared'),
  ('appt-006', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '2026-02-03', '15:00', 'Kidney check', 'completed', 'Stable, continue medication'),
  ('appt-007', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '2026-02-04', '10:00', 'Dental cleaning', 'confirmed', 'Scheduled for procedure'),
  ('appt-008', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '2026-02-04', '11:30', 'Diabetes checkup', 'confirmed', 'Regular monitoring'),
  ('appt-009', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '2026-02-05', '09:00', 'Arthritis treatment', 'confirmed', 'Pain management review'),
  ('appt-010', 'clinic-001', 'pet-010', 'Mittens', 'Jennifer White', '2026-02-05', '14:00', 'First checkup', 'confirmed', 'New patient'),
  ('appt-011', 'clinic-001', 'pet-011', 'Duke', 'Thomas Garcia', '2026-02-06', '10:30', 'Heart exam', 'confirmed', 'Routine monitoring'),
  ('appt-012', 'clinic-001', 'pet-012', 'Chloe', 'Maria Rodriguez', '2026-02-06', '15:00', 'Spay surgery', 'confirmed', 'Pre-op scheduled'),
  ('appt-013', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-02-07', '09:00', 'Grooming', 'pending', 'Full service grooming'),
  ('appt-014', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2026-02-08', '11:00', 'Arthritis follow-up', 'pending', 'Check pain levels'),
  ('appt-015', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '2026-02-10', '10:00', 'Vaccination booster', 'pending', 'Annual vaccines'),
  ('appt-016', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '2026-02-12', '14:00', 'Post-dental checkup', 'pending', 'Follow-up exam'),
  ('appt-017', 'clinic-001', 'pet-002', 'Luna', 'Sarah Johnson', '2026-02-15', '09:30', 'Asthma recheck', 'pending', 'Monthly evaluation'),
  ('appt-018', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '2026-02-18', '10:00', 'Kidney blood work', 'pending', 'Routine monitoring'),
  ('appt-019', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '2026-02-20', '11:00', 'Diabetes recheck', 'pending', 'Glucose check'),
  ('appt-020', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '2026-02-25', '15:00', 'Arthritis progress', 'pending', 'Pain assessment')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- VACCINATIONS (25 records)
-- =========================================
INSERT INTO vaccinations (id, clinic_id, pet_id, vaccine_name, date_administered, next_due_date, administered_by, notes, batch_number) VALUES
  ('vacc-001', 'clinic-001', 'pet-001', 'Rabies', '2025-02-01', '2026-02-01', 'Dr. Sarah Johnson', 'No reaction', 'RB2025-001'),
  ('vacc-002', 'clinic-001', 'pet-001', 'DHPP', '2025-02-01', '2026-02-01', 'Dr. Sarah Johnson', 'Normal', 'DH2025-001'),
  ('vacc-003', 'clinic-001', 'pet-001', 'Bordetella', '2025-08-01', '2026-08-01', 'Dr. Amanda Foster', 'Good', 'BD2025-002'),
  ('vacc-004', 'clinic-001', 'pet-002', 'FVRCP', '2025-03-15', '2026-03-15', 'Dr. Michael Chen', 'No issues', 'FV2025-001'),
  ('vacc-005', 'clinic-001', 'pet-002', 'Rabies', '2025-03-15', '2028-03-15', 'Dr. Michael Chen', '3-year vaccine', 'RB2025-002'),
  ('vacc-006', 'clinic-001', 'pet-003', 'Rabies', '2024-01-10', '2027-01-10', 'Dr. Sarah Johnson', '3-year', 'RB2024-001'),
  ('vacc-007', 'clinic-001', 'pet-003', 'DHPP', '2025-01-10', '2026-01-10', 'Dr. Sarah Johnson', 'Normal', 'DH2025-002'),
  ('vacc-008', 'clinic-001', 'pet-004', 'FVRCP', '2025-06-20', '2026-06-20', 'Dr. Amanda Foster', 'Good', 'FV2025-002'),
  ('vacc-009', 'clinic-001', 'pet-004', 'Rabies', '2025-06-20', '2026-06-20', 'Dr. Amanda Foster', 'No reaction', 'RB2025-003'),
  ('vacc-010', 'clinic-001', 'pet-005', 'Rabies', '2024-05-01', '2027-05-01', 'Dr. Michael Chen', '3-year', 'RB2024-002'),
  ('vacc-011', 'clinic-001', 'pet-005', 'DHPP', '2025-05-01', '2026-05-01', 'Dr. Michael Chen', 'Normal', 'DH2025-003'),
  ('vacc-012', 'clinic-001', 'pet-006', 'FVRCP', '2024-11-15', '2025-11-15', 'Dr. Sarah Johnson', 'Needs booster', 'FV2024-001'),
  ('vacc-013', 'clinic-001', 'pet-006', 'Rabies', '2023-11-15', '2026-11-15', 'Dr. Sarah Johnson', '3-year', 'RB2023-001'),
  ('vacc-014', 'clinic-001', 'pet-007', 'Rabies', '2025-04-10', '2026-04-10', 'Dr. Amanda Foster', 'Good', 'RB2025-004'),
  ('vacc-015', 'clinic-001', 'pet-007', 'DHPP', '2025-04-10', '2026-04-10', 'Dr. Amanda Foster', 'Normal', 'DH2025-004'),
  ('vacc-016', 'clinic-001', 'pet-008', 'FVRCP', '2024-09-01', '2025-09-01', 'Dr. Michael Chen', 'Needs booster', 'FV2024-002'),
  ('vacc-017', 'clinic-001', 'pet-008', 'Rabies', '2024-09-01', '2027-09-01', 'Dr. Michael Chen', '3-year', 'RB2024-003'),
  ('vacc-018', 'clinic-001', 'pet-009', 'Rabies', '2023-03-20', '2026-03-20', 'Dr. Sarah Johnson', '3-year', 'RB2023-002'),
  ('vacc-019', 'clinic-001', 'pet-009', 'DHPP', '2025-03-20', '2026-03-20', 'Dr. Sarah Johnson', 'Normal', 'DH2025-005'),
  ('vacc-020', 'clinic-001', 'pet-010', 'FVRCP', '2025-12-01', '2026-12-01', 'Dr. Amanda Foster', 'First vaccine', 'FV2025-003'),
  ('vacc-021', 'clinic-001', 'pet-010', 'Rabies', '2025-12-01', '2026-12-01', 'Dr. Amanda Foster', 'First vaccine', 'RB2025-005'),
  ('vacc-022', 'clinic-001', 'pet-011', 'Rabies', '2024-07-15', '2027-07-15', 'Dr. Michael Chen', '3-year', 'RB2024-004'),
  ('vacc-023', 'clinic-001', 'pet-011', 'DHPP', '2025-07-15', '2026-07-15', 'Dr. Michael Chen', 'Normal', 'DH2025-006'),
  ('vacc-024', 'clinic-001', 'pet-012', 'FVRCP', '2025-10-10', '2026-10-10', 'Dr. Sarah Johnson', 'Good', 'FV2025-004'),
  ('vacc-025', 'clinic-001', 'pet-012', 'Rabies', '2025-10-10', '2026-10-10', 'Dr. Sarah Johnson', 'Normal', 'RB2025-006')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- DEWORMINGS (15 records)
-- =========================================
INSERT INTO dewormings (id, clinic_id, pet_id, medication, date_administered, next_due_date, administered_by, notes) VALUES
  ('dew-001', 'clinic-001', 'pet-001', 'Pyrantel Pamoate', '2025-11-01', '2026-05-01', 'Emily Rodriguez', 'No issues, routine treatment'),
  ('dew-002', 'clinic-001', 'pet-002', 'Fenbendazole', '2025-12-15', '2026-06-15', 'Emily Rodriguez', 'Normal reaction'),
  ('dew-003', 'clinic-001', 'pet-003', 'Pyrantel Pamoate', '2025-10-20', '2026-04-20', 'Carlos Martinez', 'Good tolerance'),
  ('dew-004', 'clinic-001', 'pet-004', 'Fenbendazole', '2025-11-30', '2026-05-30', 'Emily Rodriguez', 'No adverse effects'),
  ('dew-005', 'clinic-001', 'pet-005', 'Pyrantel Pamoate', '2025-12-01', '2026-06-01', 'Carlos Martinez', 'Normal'),
  ('dew-006', 'clinic-001', 'pet-006', 'Fenbendazole', '2025-09-15', '2026-03-15', 'Emily Rodriguez', 'Well tolerated'),
  ('dew-007', 'clinic-001', 'pet-007', 'Pyrantel Pamoate', '2025-11-10', '2026-05-10', 'Carlos Martinez', 'Good response'),
  ('dew-008', 'clinic-001', 'pet-008', 'Fenbendazole', '2025-10-05', '2026-04-05', 'Emily Rodriguez', 'No issues'),
  ('dew-009', 'clinic-001', 'pet-009', 'Pyrantel Pamoate', '2025-09-20', '2026-03-20', 'Carlos Martinez', 'Normal'),
  ('dew-010', 'clinic-001', 'pet-010', 'Fenbendazole', '2025-12-20', '2026-06-20', 'Emily Rodriguez', 'First deworming'),
  ('dew-011', 'clinic-001', 'pet-011', 'Pyrantel Pamoate', '2025-10-25', '2026-04-25', 'Carlos Martinez', 'Good'),
  ('dew-012', 'clinic-001', 'pet-012', 'Fenbendazole', '2025-11-05', '2026-05-05', 'Emily Rodriguez', 'Normal'),
  ('dew-013', 'clinic-001', 'pet-001', 'Pyrantel Pamoate', '2026-01-15', '2026-07-15', 'Emily Rodriguez', 'Routine'),
  ('dew-014', 'clinic-001', 'pet-003', 'Pyrantel Pamoate', '2026-01-20', '2026-07-20', 'Carlos Martinez', 'Normal'),
  ('dew-015', 'clinic-001', 'pet-005', 'Pyrantel Pamoate', '2026-01-25', '2026-07-25', 'Carlos Martinez', 'Good')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- PRESCRIPTIONS (18 records)
-- =========================================
INSERT INTO prescriptions (id, clinic_id, pet_id, medication, dosage, frequency, duration, start_date, prescribed_by, notes) VALUES
  ('presc-001', 'clinic-001', 'pet-002', 'Albuterol Inhaler', '2 puffs', 'Twice daily', '30 days', '2026-02-01', 'Dr. Michael Chen', 'For asthma control'),
  ('presc-002', 'clinic-001', 'pet-003', 'Carprofen 75mg', '1 tablet', 'Twice daily', '60 days', '2026-02-02', 'Dr. Sarah Johnson', 'For arthritis pain'),
  ('presc-003', 'clinic-001', 'pet-005', 'Amoxicillin 250mg', '1 tablet', 'Three times daily', '10 days', '2026-01-25', 'Dr. Michael Chen', 'Ear infection'),
  ('presc-004', 'clinic-001', 'pet-006', 'Enalapril 5mg', '1 tablet', 'Once daily', '90 days', '2026-01-15', 'Dr. Sarah Johnson', 'Kidney support'),
  ('presc-005', 'clinic-001', 'pet-008', 'Insulin Glargine', '3 units', 'Twice daily', '30 days', '2026-02-01', 'Dr. Michael Chen', 'Diabetes management'),
  ('presc-006', 'clinic-001', 'pet-009', 'Gabapentin 100mg', '1 capsule', 'Three times daily', '60 days', '2026-01-20', 'Dr. Sarah Johnson', 'Arthritis pain'),
  ('presc-007', 'clinic-001', 'pet-001', 'Heartgard Plus', '1 chewable', 'Monthly', '180 days', '2026-02-01', 'Dr. Sarah Johnson', 'Heartworm prevention'),
  ('presc-008', 'clinic-001', 'pet-003', 'Rimadyl 75mg', '1 tablet', 'Once daily', '30 days', '2026-01-10', 'Dr. Sarah Johnson', 'Hip pain relief'),
  ('presc-009', 'clinic-001', 'pet-006', 'Azodyl', '2 capsules', 'Once daily', '90 days', '2026-01-01', 'Dr. Sarah Johnson', 'Kidney support'),
  ('presc-010', 'clinic-001', 'pet-007', 'Apoquel 16mg', '1 tablet', 'Twice daily', '30 days', '2026-01-15', 'Dr. Amanda Foster', 'Allergy control'),
  ('presc-011', 'clinic-001', 'pet-011', 'Pimobendan 5mg', '1 tablet', 'Twice daily', '60 days', '2026-01-10', 'Dr. Michael Chen', 'Heart murmur'),
  ('presc-012', 'clinic-001', 'pet-002', 'Prednisolone 5mg', '1/2 tablet', 'Once daily', '30 days', '2025-12-15', 'Dr. Michael Chen', 'Asthma flare-up'),
  ('presc-013', 'clinic-001', 'pet-005', 'Cephalexin 500mg', '1 capsule', 'Twice daily', '14 days', '2026-01-15', 'Dr. Michael Chen', 'Skin infection'),
  ('presc-014', 'clinic-001', 'pet-008', 'Metformin 500mg', '1 tablet', 'Twice daily', '60 days', '2026-01-05', 'Dr. Michael Chen', 'Diabetes support'),
  ('presc-015', 'clinic-001', 'pet-009', 'Tramadol 50mg', '1 tablet', 'As needed', '30 days', '2026-01-20', 'Dr. Sarah Johnson', 'Breakthrough pain'),
  ('presc-016', 'clinic-001', 'pet-012', 'Amoxicillin 50mg', '1/2 tablet', 'Twice daily', '7 days', '2026-01-28', 'Dr. Amanda Foster', 'Respiratory infection'),
  ('presc-017', 'clinic-001', 'pet-001', 'Simparica Trio', '1 chewable', 'Monthly', '180 days', '2026-02-01', 'Dr. Sarah Johnson', 'Flea, tick prevention'),
  ('presc-018', 'clinic-001', 'pet-007', 'Cerenia 60mg', '1 tablet', 'Once daily', '5 days', '2026-01-20', 'Dr. Amanda Foster', 'Nausea control')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- BILLS (15 bills)
-- =========================================
INSERT INTO bills (id, clinic_id, pet_id, pet_name, owner_name, date, type, items, subtotal, tax, total, amount_paid, balance, payment_method, status, notes) VALUES
  ('bill-001', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-02-01', 'invoice', '[{"name":"Annual Checkup","quantity":1,"price":85.00},{"name":"Rabies Vaccine","quantity":1,"price":25.00}]', 110.00, 7.70, 117.70, 117.70, 0, 'Credit Card', 'paid', 'Paid in full'),
  ('bill-002', 'clinic-001', 'pet-002', 'Luna', 'Sarah Johnson', '2026-02-01', 'invoice', '[{"name":"Asthma Follow-up","quantity":1,"price":65.00},{"name":"Albuterol","quantity":1,"price":45.00}]', 110.00, 7.70, 117.70, 117.70, 0, 'Cash', 'paid', 'Paid'),
  ('bill-003', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2026-02-02', 'invoice', '[{"name":"X-Ray","quantity":2,"price":120.00},{"name":"Consultation","quantity":1,"price":75.00}]', 195.00, 13.65, 208.65, 208.65, 0, 'Credit Card', 'paid', 'Paid'),
  ('bill-004', 'clinic-001', 'pet-004', 'Bella', 'Emily Davis', '2026-02-02', 'invoice', '[{"name":"Vaccination","quantity":1,"price":35.00},{"name":"Office Visit","quantity":1,"price":55.00}]', 90.00, 6.30, 96.30, 96.30, 0, 'Debit Card', 'paid', 'Paid'),
  ('bill-005', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '2026-02-03', 'invoice', '[{"name":"Ear Exam","quantity":1,"price":65.00},{"name":"Medication","quantity":1,"price":35.00}]', 100.00, 7.00, 107.00, 107.00, 0, 'Credit Card', 'paid', 'Paid'),
  ('bill-006', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '2026-02-03', 'invoice', '[{"name":"Kidney Checkup","quantity":1,"price":85.00},{"name":"Blood Work","quantity":1,"price":95.00}]', 180.00, 12.60, 192.60, 192.60, 0, 'Credit Card', 'paid', 'Paid'),
  ('bill-007', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '2026-02-04', 'estimate', '[{"name":"Dental Cleaning","quantity":1,"price":250.00},{"name":"Anesthesia","quantity":1,"price":150.00}]', 400.00, 28.00, 428.00, 0, 428.00, '', 'pending', 'Estimate'),
  ('bill-008', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '2026-01-20', 'invoice', '[{"name":"Diabetes Checkup","quantity":1,"price":75.00},{"name":"Glucose Test","quantity":1,"price":55.00}]', 130.00, 9.10, 139.10, 100.00, 39.10, 'Credit Card', 'partial', 'Partial payment'),
  ('bill-009', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '2026-01-15', 'invoice', '[{"name":"Consultation","quantity":1,"price":85.00},{"name":"X-Ray","quantity":1,"price":180.00}]', 265.00, 18.55, 283.55, 0, 283.55, '', 'overdue', 'Payment overdue'),
  ('bill-010', 'clinic-001', 'pet-010', 'Mittens', 'Jennifer White', '2025-12-20', 'invoice', '[{"name":"First Exam","quantity":1,"price":75.00},{"name":"Vaccines","quantity":2,"price":60.00}]', 135.00, 9.45, 144.45, 144.45, 0, 'Cash', 'paid', 'New patient'),
  ('bill-011', 'clinic-001', 'pet-011', 'Duke', 'Thomas Garcia', '2026-01-10', 'invoice', '[{"name":"Heart Exam","quantity":1,"price":95.00},{"name":"EKG","quantity":1,"price":120.00}]', 215.00, 15.05, 230.05, 0, 230.05, '', 'overdue', 'Payment overdue'),
  ('bill-012', 'clinic-001', 'pet-012', 'Chloe', 'Maria Rodriguez', '2026-01-28', 'invoice', '[{"name":"Pre-op Exam","quantity":1,"price":65.00},{"name":"Blood Work","quantity":1,"price":75.00}]', 140.00, 9.80, 149.80, 149.80, 0, 'Debit Card', 'paid', 'Pre-spay'),
  ('bill-013', 'clinic-001', 'pet-012', 'Chloe', 'Maria Rodriguez', '2026-02-06', 'estimate', '[{"name":"Spay Surgery","quantity":1,"price":350.00},{"name":"Anesthesia","quantity":1,"price":150.00}]', 500.00, 35.00, 535.00, 0, 535.00, '', 'pending', 'Surgery estimate'),
  ('bill-014', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-01-05', 'invoice', '[{"name":"Grooming","quantity":1,"price":75.00},{"name":"Nail Trim","quantity":1,"price":15.00}]', 90.00, 6.30, 96.30, 96.30, 0, 'Credit Card', 'paid', 'Grooming'),
  ('bill-015', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2025-12-15', 'invoice', '[{"name":"Wellness Exam","quantity":1,"price":75.00},{"name":"Tests","quantity":2,"price":80.00}]', 155.00, 10.85, 165.85, 165.85, 0, 'Cash', 'paid', 'Annual check')
ON CONFLICT (id) DO NOTHING;

-- Success message
\echo '=========================================='
\echo 'Demo Data Inserted Successfully!'
\echo '=========================================='
\echo ''
\echo 'Demo Account:'
\echo 'Username: admin@clinic-001'
\echo 'Password: test123'
\echo ''
SELECT 
  (SELECT COUNT(*) FROM staff WHERE clinic_id = 'clinic-001') as staff,
  (SELECT COUNT(*) FROM inventory_items WHERE clinic_id = 'clinic-001') as inventory,
  (SELECT COUNT(*) FROM patients WHERE clinic_id = 'clinic-001') as patients,
  (SELECT COUNT(*) FROM appointments WHERE clinic_id = 'clinic-001') as appointments,
  (SELECT COUNT(*) FROM vaccinations WHERE clinic_id = 'clinic-001') as vaccinations,
  (SELECT COUNT(*) FROM dewormings WHERE clinic_id = 'clinic-001') as dewormings,
  (SELECT COUNT(*) FROM prescriptions WHERE clinic_id = 'clinic-001') as prescriptions,
  (SELECT COUNT(*) FROM bills WHERE clinic_id = 'clinic-001') as bills;
