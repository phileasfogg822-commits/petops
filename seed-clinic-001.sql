-- Seed Data for Clinic-001
-- Run this on clinic_db_clinic_001 database

\c clinic_db_clinic_001

-- =========================================
-- STAFF MEMBERS (10 staff)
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
-- INVENTORY ITEMS (15 items)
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
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, owner_address, medical_history, allergies, microchip_id) VALUES
  ('pet-001', 'clinic-001', 'Max', 'Dog', 'Golden Retriever', '5 years', 'Male', '32 kg', 'John Smith', '555-1001', 'john.smith@email.com', '123 Oak Street', 'Healthy', 'None', 'MC001'),
  ('pet-002', 'clinic-001', 'Luna', 'Cat', 'Persian', '3 years', 'Female', '4.5 kg', 'Sarah Johnson', '555-1002', 'sarah.j@email.com', '456 Maple Ave', 'Asthma', 'Chicken', 'MC002'),
  ('pet-003', 'clinic-001', 'Charlie', 'Dog', 'Labrador', '7 years', 'Male', '35 kg', 'Michael Brown', '555-1003', 'michael.b@email.com', '789 Pine Road', 'Hip dysplasia history', 'None', 'MC003'),
  ('pet-004', 'clinic-001', 'Bella', 'Cat', 'Siamese', '2 years', 'Female', '3.8 kg', 'Emily Davis', '555-1004', 'emily.d@email.com', '321 Elm Street', 'Healthy', 'Fish', 'MC004'),
  ('pet-005', 'clinic-001', 'Rocky', 'Dog', 'German Shepherd', '4 years', 'Male', '38 kg', 'David Wilson', '555-1005', 'david.w@email.com', '654 Cedar Lane', 'Previous ear infections', 'None', 'MC005'),
  ('pet-006', 'clinic-001', 'Whiskers', 'Cat', 'Maine Coon', '6 years', 'Male', '7 kg', 'Lisa Martinez', '555-1006', 'lisa.m@email.com', '987 Birch Court', 'Chronic kidney disease', 'Beef', 'MC006'),
  ('pet-007', 'clinic-001', 'Daisy', 'Dog', 'Beagle', '3 years', 'Female', '12 kg', 'Robert Taylor', '555-1007', 'robert.t@email.com', '147 Spruce Way', 'Healthy', 'None', 'MC007'),
  ('pet-008', 'clinic-001', 'Shadow', 'Cat', 'British Shorthair', '4 years', 'Male', '5.5 kg', 'Amanda Lee', '555-1008', 'amanda.l@email.com', '258 Willow Drive', 'Diabetes', 'Grains', 'MC008'),
  ('pet-009', 'clinic-001', 'Buddy', 'Dog', 'Poodle', '8 years', 'Male', '15 kg', 'James Anderson', '555-1009', 'james.a@email.com', '369 Ash Boulevard', 'Arthritis', 'Soy', 'MC009'),
  ('pet-010', 'clinic-001', 'Mittens', 'Cat', 'Ragdoll', '1 year', 'Female', '4 kg', 'Jennifer White', '555-1010', 'jennifer.w@email.com', '741 Cherry Street', 'Healthy', 'None', 'MC010'),
  ('pet-011', 'clinic-001', 'Duke', 'Dog', 'Boxer', '5 years', 'Male', '30 kg', 'Thomas Garcia', '555-1011', 'thomas.g@email.com', '852 Poplar Road', 'Heart murmur', 'None', 'MC011'),
  ('pet-012', 'clinic-001', 'Chloe', 'Cat', 'Scottish Fold', '2 years', 'Female', '4.2 kg', 'Maria Rodriguez', '555-1012', 'maria.r@email.com', '963 Walnut Lane', 'Healthy', 'Dairy', 'MC012')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- APPOINTMENTS (20 appointments - past, current, future)
-- =========================================
INSERT INTO appointments (id, clinic_id, pet_id, pet_name, owner_name, date, time, reason, status, notes, assigned_vet) VALUES
  ('appt-001', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-02-01', '09:00', 'Annual checkup', 'completed', 'All vitals normal', 'Dr. Sarah Johnson'),
  ('appt-002', 'clinic-001', 'pet-002', 'Luna', 'Sarah Johnson', '2026-02-01', '10:30', 'Asthma follow-up', 'completed', 'Prescription refilled', 'Dr. Michael Chen'),
  ('appt-003', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2026-02-02', '11:00', 'Hip X-ray', 'completed', 'Mild arthritis detected', 'Dr. Sarah Johnson'),
  ('appt-004', 'clinic-001', 'pet-004', 'Bella', 'Emily Davis', '2026-02-02', '14:00', 'Vaccination', 'completed', 'FVRCP administered', 'Dr. Amanda Foster'),
  ('appt-005', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '2026-02-03', '09:30', 'Ear infection check', 'completed', 'Infection cleared', 'Dr. Michael Chen'),
  ('appt-006', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '2026-02-03', '15:00', 'Kidney check', 'completed', 'Stable, continue medication', 'Dr. Sarah Johnson'),
  ('appt-007', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '2026-02-04', '10:00', 'Dental cleaning', 'confirmed', 'Scheduled for procedure', 'Dr. Amanda Foster'),
  ('appt-008', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '2026-02-04', '11:30', 'Diabetes checkup', 'confirmed', '', 'Dr. Michael Chen'),
  ('appt-009', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '2026-02-05', '09:00', 'Arthritis treatment', 'confirmed', '', 'Dr. Sarah Johnson'),
  ('appt-010', 'clinic-001', 'pet-010', 'Mittens', 'Jennifer White', '2026-02-05', '14:00', 'First checkup', 'confirmed', 'New patient', 'Dr. Amanda Foster'),
  ('appt-011', 'clinic-001', 'pet-011', 'Duke', 'Thomas Garcia', '2026-02-06', '10:30', 'Heart exam', 'confirmed', '', 'Dr. Michael Chen'),
  ('appt-012', 'clinic-001', 'pet-012', 'Chloe', 'Maria Rodriguez', '2026-02-06', '15:00', 'Spay surgery', 'confirmed', 'Pre-op scheduled', 'Dr. Sarah Johnson'),
  ('appt-013', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-02-07', '09:00', 'Grooming', 'pending', '', 'Maria Garcia'),
  ('appt-014', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2026-02-08', '11:00', 'Arthritis follow-up', 'pending', '', 'Dr. Sarah Johnson'),
  ('appt-015', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '2026-02-10', '10:00', 'Vaccination booster', 'pending', '', 'Dr. Amanda Foster'),
  ('appt-016', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '2026-02-12', '14:00', 'Post-dental checkup', 'pending', '', 'Dr. Amanda Foster'),
  ('appt-017', 'clinic-001', 'pet-002', 'Luna', 'Sarah Johnson', '2026-02-15', '09:30', 'Asthma recheck', 'pending', '', 'Dr. Michael Chen'),
  ('appt-018', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '2026-02-18', '10:00', 'Kidney blood work', 'pending', '', 'Dr. Sarah Johnson'),
  ('appt-019', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '2026-02-20', '11:00', 'Diabetes recheck', 'pending', '', 'Dr. Michael Chen'),
  ('appt-020', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '2026-02-25', '15:00', 'Arthritis progress check', 'pending', '', 'Dr. Sarah Johnson')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- VACCINATIONS (25 vaccination records)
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
-- DEWORMINGS (15 deworming records)
-- =========================================
INSERT INTO dewormings (id, clinic_id, pet_id, medication, date_administered, next_due_date, administered_by, notes, weight_at_treatment) VALUES
  ('dew-001', 'clinic-001', 'pet-001', 'Pyrantel Pamoate', '2025-11-01', '2026-05-01', 'Emily Rodriguez', 'No issues', '32 kg'),
  ('dew-002', 'clinic-001', 'pet-002', 'Fenbendazole', '2025-12-15', '2026-06-15', 'Emily Rodriguez', 'Normal', '4.5 kg'),
  ('dew-003', 'clinic-001', 'pet-003', 'Pyrantel Pamoate', '2025-10-20', '2026-04-20', 'Carlos Martinez', 'Good', '35 kg'),
  ('dew-004', 'clinic-001', 'pet-004', 'Fenbendazole', '2025-11-30', '2026-05-30', 'Emily Rodriguez', 'No reaction', '3.8 kg'),
  ('dew-005', 'clinic-001', 'pet-005', 'Pyrantel Pamoate', '2025-12-01', '2026-06-01', 'Carlos Martinez', 'Normal', '38 kg'),
  ('dew-006', 'clinic-001', 'pet-006', 'Fenbendazole', '2025-09-15', '2026-03-15', 'Emily Rodriguez', 'Well tolerated', '7 kg'),
  ('dew-007', 'clinic-001', 'pet-007', 'Pyrantel Pamoate', '2025-11-10', '2026-05-10', 'Carlos Martinez', 'Good', '12 kg'),
  ('dew-008', 'clinic-001', 'pet-008', 'Fenbendazole', '2025-10-05', '2026-04-05', 'Emily Rodriguez', 'No issues', '5.5 kg'),
  ('dew-009', 'clinic-001', 'pet-009', 'Pyrantel Pamoate', '2025-09-20', '2026-03-20', 'Carlos Martinez', 'Normal', '15 kg'),
  ('dew-010', 'clinic-001', 'pet-010', 'Fenbendazole', '2025-12-20', '2026-06-20', 'Emily Rodriguez', 'First deworming', '4 kg'),
  ('dew-011', 'clinic-001', 'pet-011', 'Pyrantel Pamoate', '2025-10-25', '2026-04-25', 'Carlos Martinez', 'Good', '30 kg'),
  ('dew-012', 'clinic-001', 'pet-012', 'Fenbendazole', '2025-11-05', '2026-05-05', 'Emily Rodriguez', 'Normal', '4.2 kg'),
  ('dew-013', 'clinic-001', 'pet-001', 'Pyrantel Pamoate', '2026-01-15', '2026-07-15', 'Emily Rodriguez', 'Routine', '32 kg'),
  ('dew-014', 'clinic-001', 'pet-003', 'Pyrantel Pamoate', '2026-01-20', '2026-07-20', 'Carlos Martinez', 'Normal', '35 kg'),
  ('dew-015', 'clinic-001', 'pet-005', 'Pyrantel Pamoate', '2026-01-25', '2026-07-25', 'Carlos Martinez', 'Good', '38 kg')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- PRESCRIPTIONS (18 prescriptions)
-- =========================================
INSERT INTO prescriptions (id, clinic_id, pet_id, medication, dosage, frequency, duration, start_date, end_date, prescribed_by, notes, refills_remaining) VALUES
  ('presc-001', 'clinic-001', 'pet-002', 'Albuterol Inhaler', '2 puffs', 'Twice daily', '30 days', '2026-02-01', '2026-03-03', 'Dr. Michael Chen', 'For asthma control', 2),
  ('presc-002', 'clinic-001', 'pet-003', 'Carprofen 75mg', '1 tablet', 'Twice daily', '60 days', '2026-02-02', '2026-04-02', 'Dr. Sarah Johnson', 'For arthritis pain', 1),
  ('presc-003', 'clinic-001', 'pet-005', 'Amoxicillin 250mg', '1 tablet', 'Three times daily', '10 days', '2026-01-25', '2026-02-04', 'Dr. Michael Chen', 'Ear infection treatment', 0),
  ('presc-004', 'clinic-001', 'pet-006', 'Enalapril 5mg', '1 tablet', 'Once daily', '90 days', '2026-01-15', '2026-04-15', 'Dr. Sarah Johnson', 'Kidney support', 3),
  ('presc-005', 'clinic-001', 'pet-008', 'Insulin (Glargine)', '3 units', 'Twice daily', '30 days', '2026-02-01', '2026-03-03', 'Dr. Michael Chen', 'Diabetes management', 11),
  ('presc-006', 'clinic-001', 'pet-009', 'Gabapentin 100mg', '1 capsule', 'Three times daily', '60 days', '2026-01-20', '2026-03-21', 'Dr. Sarah Johnson', 'Arthritis pain management', 2),
  ('presc-007', 'clinic-001', 'pet-001', 'Heartgard Plus', '1 chewable', 'Monthly', '180 days', '2026-02-01', '2026-08-01', 'Dr. Sarah Johnson', 'Heartworm prevention', 5),
  ('presc-008', 'clinic-001', 'pet-003', 'Rimadyl 75mg', '1 tablet', 'Once daily', '30 days', '2026-01-10', '2026-02-09', 'Dr. Sarah Johnson', 'Hip pain relief', 2),
  ('presc-009', 'clinic-001', 'pet-006', 'Azodyl', '2 capsules', 'Once daily', '90 days', '2026-01-01', '2026-04-01', 'Dr. Sarah Johnson', 'Kidney support supplement', 2),
  ('presc-010', 'clinic-001', 'pet-007', 'Apoquel 16mg', '1 tablet', 'Twice daily', '30 days', '2026-01-15', '2026-02-14', 'Dr. Amanda Foster', 'Allergy control', 3),
  ('presc-011', 'clinic-001', 'pet-011', 'Pimobendan 5mg', '1 tablet', 'Twice daily', '60 days', '2026-01-10', '2026-03-11', 'Dr. Michael Chen', 'Heart murmur management', 6),
  ('presc-012', 'clinic-001', 'pet-002', 'Prednisolone 5mg', '1/2 tablet', 'Once daily', '30 days', '2025-12-15', '2026-01-14', 'Dr. Michael Chen', 'Asthma flare-up', 0),
  ('presc-013', 'clinic-001', 'pet-005', 'Cephalexin 500mg', '1 capsule', 'Twice daily', '14 days', '2026-01-15', '2026-01-29', 'Dr. Michael Chen', 'Skin infection', 0),
  ('presc-014', 'clinic-001', 'pet-008', 'Metformin 500mg', '1 tablet', 'Twice daily', '60 days', '2026-01-05', '2026-03-06', 'Dr. Michael Chen', 'Diabetes support', 1),
  ('presc-015', 'clinic-001', 'pet-009', 'Tramadol 50mg', '1 tablet', 'As needed', '30 days', '2026-01-20', '2026-02-19', 'Dr. Sarah Johnson', 'Breakthrough pain', 1),
  ('presc-016', 'clinic-001', 'pet-012', 'Amoxicillin 50mg', '1/2 tablet', 'Twice daily', '7 days', '2026-01-28', '2026-02-04', 'Dr. Amanda Foster', 'Upper respiratory infection', 0),
  ('presc-017', 'clinic-001', 'pet-001', 'Simparica Trio', '1 chewable', 'Monthly', '180 days', '2026-02-01', '2026-08-01', 'Dr. Sarah Johnson', 'Flea, tick, heartworm prevention', 5),
  ('presc-018', 'clinic-001', 'pet-007', 'Cerenia 60mg', '1 tablet', 'Once daily', '5 days', '2026-01-20', '2026-01-25', 'Dr. Amanda Foster', 'Nausea control', 0)
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- BILLS (15 bills - mix of paid, pending, overdue)
-- =========================================
INSERT INTO bills (id, clinic_id, pet_id, pet_name, owner_name, date, type, items, subtotal, tax, total, amount_paid, balance, payment_method, status, notes) VALUES
  ('bill-001', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-02-01', 'invoice', '[{"name":"Annual Checkup","quantity":1,"price":85.00},{"name":"Rabies Vaccine","quantity":1,"price":25.00},{"name":"DHPP Vaccine","quantity":1,"price":35.00}]', 145.00, 10.15, 155.15, 155.15, 0, 'Credit Card', 'paid', 'Paid in full'),
  ('bill-002', 'clinic-001', 'pet-002', 'Luna', 'Sarah Johnson', '2026-02-01', 'invoice', '[{"name":"Asthma Follow-up","quantity":1,"price":65.00},{"name":"Albuterol Refill","quantity":1,"price":45.00}]', 110.00, 7.70, 117.70, 117.70, 0, 'Cash', 'paid', 'Paid in full'),
  ('bill-003', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2026-02-02', 'invoice', '[{"name":"X-Ray Hip","quantity":2,"price":120.00},{"name":"Consultation","quantity":1,"price":75.00},{"name":"Carprofen 75mg (60 tabs)","quantity":1,"price":90.00}]', 285.00, 19.95, 304.95, 304.95, 0, 'Credit Card', 'paid', 'Paid in full'),
  ('bill-004', 'clinic-001', 'pet-004', 'Bella', 'Emily Davis', '2026-02-02', 'invoice', '[{"name":"Vaccination","quantity":1,"price":35.00},{"name":"Office Visit","quantity":1,"price":55.00}]', 90.00, 6.30, 96.30, 96.30, 0, 'Debit Card', 'paid', 'Paid in full'),
  ('bill-005', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '2026-02-03', 'invoice', '[{"name":"Ear Exam","quantity":1,"price":65.00},{"name":"Ear Medication","quantity":1,"price":35.00}]', 100.00, 7.00, 107.00, 107.00, 0, 'Credit Card', 'paid', 'Paid in full'),
  ('bill-006', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '2026-02-03', 'invoice', '[{"name":"Kidney Checkup","quantity":1,"price":85.00},{"name":"Blood Work","quantity":1,"price":95.00},{"name":"Enalapril (90 tabs)","quantity":1,"price":65.00}]', 245.00, 17.15, 262.15, 262.15, 0, 'Credit Card', 'paid', 'Paid in full'),
  ('bill-007', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '2026-02-04', 'estimate', '[{"name":"Dental Cleaning","quantity":1,"price":250.00},{"name":"Anesthesia","quantity":1,"price":150.00},{"name":"Pre-op Blood Work","quantity":1,"price":85.00}]', 485.00, 33.95, 518.95, 0, 518.95, '', 'pending', 'Estimate for dental procedure'),
  ('bill-008', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '2026-01-20', 'invoice', '[{"name":"Diabetes Checkup","quantity":1,"price":75.00},{"name":"Glucose Test","quantity":1,"price":55.00},{"name":"Insulin (30 day supply)","quantity":1,"price":125.00}]', 255.00, 17.85, 272.85, 200.00, 72.85, 'Credit Card', 'partial', 'Partial payment received'),
  ('bill-009', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '2026-01-15', 'invoice', '[{"name":"Arthritis Consultation","quantity":1,"price":85.00},{"name":"X-Ray (2 views)","quantity":1,"price":180.00},{"name":"Gabapentin (60 caps)","quantity":1,"price":55.00}]', 320.00, 22.40, 342.40, 0, 342.40, '', 'overdue', 'Payment overdue since 01/25'),
  ('bill-010', 'clinic-001', 'pet-010', 'Mittens', 'Jennifer White', '2025-12-20', 'invoice', '[{"name":"First Exam","quantity":1,"price":75.00},{"name":"FVRCP Vaccine","quantity":1,"price":35.00},{"name":"Rabies Vaccine","quantity":1,"price":25.00},{"name":"Deworming","quantity":1,"price":30.00}]', 165.00, 11.55, 176.55, 176.55, 0, 'Cash', 'paid', 'New patient visit'),
  ('bill-011', 'clinic-001', 'pet-011', 'Duke', 'Thomas Garcia', '2026-01-10', 'invoice', '[{"name":"Heart Exam","quantity":1,"price":95.00},{"name":"EKG","quantity":1,"price":120.00},{"name":"Pimobendan (60 tabs)","quantity":1,"price":85.00}]', 300.00, 21.00, 321.00, 0, 321.00, '', 'overdue', 'Payment overdue since 01/20'),
  ('bill-012', 'clinic-001', 'pet-012', 'Chloe', 'Maria Rodriguez', '2026-01-28', 'invoice', '[{"name":"Pre-op Exam","quantity":1,"price":65.00},{"name":"Blood Work","quantity":1,"price":75.00}]', 140.00, 9.80, 149.80, 149.80, 0, 'Debit Card', 'paid', 'Pre-spay exam'),
  ('bill-013', 'clinic-001', 'pet-012', 'Chloe', 'Maria Rodriguez', '2026-02-06', 'estimate', '[{"name":"Spay Surgery","quantity":1,"price":350.00},{"name":"Anesthesia","quantity":1,"price":150.00},{"name":"Pain Medication","quantity":1,"price":45.00},{"name":"E-collar","quantity":1,"price":25.00}]', 570.00, 39.90, 609.90, 0, 609.90, '', 'pending', 'Estimate for spay surgery'),
  ('bill-014', 'clinic-001', 'pet-001', 'Max', 'John Smith', '2026-01-05', 'invoice', '[{"name":"Grooming - Full Service","quantity":1,"price":75.00},{"name":"Nail Trim","quantity":1,"price":15.00},{"name":"Ear Cleaning","quantity":1,"price":20.00}]', 110.00, 7.70, 117.70, 117.70, 0, 'Credit Card', 'paid', 'Grooming service'),
  ('bill-015', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '2025-12-15', 'invoice', '[{"name":"Wellness Exam","quantity":1,"price":75.00},{"name":"Heartworm Test","quantity":1,"price":45.00},{"name":"Fecal Test","quantity":1,"price":35.00}]', 155.00, 10.85, 165.85, 165.85, 0, 'Cash', 'paid', 'Annual wellness check')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- REMINDERS (20 reminders for various needs)
-- =========================================
INSERT INTO reminders (id, clinic_id, pet_id, pet_name, owner_name, owner_phone, reminder_type, reminder_date, message, status, sent_date, notes) VALUES
  ('rem-001', 'clinic-001', 'pet-001', 'Max', 'John Smith', '555-1001', 'vaccination', '2026-02-20', 'Bordetella booster due', 'pending', NULL, 'Annual booster'),
  ('rem-002', 'clinic-001', 'pet-002', 'Luna', 'Sarah Johnson', '555-1002', 'appointment', '2026-02-13', 'Asthma recheck scheduled for Feb 15', 'pending', NULL, 'Follow-up reminder'),
  ('rem-003', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '555-1003', 'medication', '2026-03-15', 'Carprofen prescription refill needed', 'pending', NULL, 'Arthritis medication'),
  ('rem-004', 'clinic-001', 'pet-004', 'Bella', 'Emily Davis', '555-1004', 'vaccination', '2026-06-15', 'FVRCP booster due', 'pending', NULL, 'Annual vaccine'),
  ('rem-005', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '555-1005', 'appointment', '2026-02-08', 'Vaccination booster appointment on Feb 10', 'pending', NULL, 'Scheduled reminder'),
  ('rem-006', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '555-1006', 'checkup', '2026-02-10', 'Kidney blood work due', 'pending', NULL, 'Monthly monitoring'),
  ('rem-007', 'clinic-001', 'pet-006', 'Whiskers', 'Lisa Martinez', '555-1006', 'medication', '2026-03-28', 'Enalapril prescription expires soon', 'pending', NULL, 'Refill reminder'),
  ('rem-008', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '555-1007', 'appointment', '2026-02-03', 'Dental cleaning tomorrow at 10:00 AM', 'sent', '2026-02-03', 'Pre-procedure reminder'),
  ('rem-009', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '555-1008', 'checkup', '2026-02-03', 'Diabetes checkup scheduled for Feb 4', 'sent', '2026-02-03', 'Appointment reminder'),
  ('rem-010', 'clinic-001', 'pet-008', 'Shadow', 'Amanda Lee', '555-1008', 'medication', '2026-02-25', 'Insulin prescription refill needed', 'pending', NULL, 'Monthly refill'),
  ('rem-011', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '555-1009', 'appointment', '2026-02-04', 'Arthritis treatment tomorrow at 9:00 AM', 'sent', '2026-02-04', 'Appointment confirmation'),
  ('rem-012', 'clinic-001', 'pet-009', 'Buddy', 'James Anderson', '555-1009', 'vaccination', '2026-03-15', 'DHPP booster due', 'pending', NULL, 'Annual vaccine'),
  ('rem-013', 'clinic-001', 'pet-010', 'Mittens', 'Jennifer White', '555-1010', 'appointment', '2026-02-04', 'First checkup scheduled for Feb 5 at 2:00 PM', 'sent', '2026-02-04', 'New patient'),
  ('rem-014', 'clinic-001', 'pet-011', 'Duke', 'Thomas Garcia', '555-1011', 'appointment', '2026-02-05', 'Heart exam tomorrow at 10:30 AM', 'sent', '2026-02-05', 'Important checkup'),
  ('rem-015', 'clinic-001', 'pet-011', 'Duke', 'Thomas Garcia', '555-1011', 'medication', '2026-03-05', 'Pimobendan refill due', 'pending', NULL, 'Heart medication'),
  ('rem-016', 'clinic-001', 'pet-012', 'Chloe', 'Maria Rodriguez', '555-1012', 'appointment', '2026-02-05', 'Spay surgery scheduled for Feb 6 at 3:00 PM', 'sent', '2026-02-05', 'Pre-surgery reminder'),
  ('rem-017', 'clinic-001', 'pet-001', 'Max', 'John Smith', '555-1001', 'deworming', '2026-07-01', 'Deworming treatment due', 'pending', NULL, 'Six-month treatment'),
  ('rem-018', 'clinic-001', 'pet-003', 'Charlie', 'Michael Brown', '555-1003', 'deworming', '2026-07-15', 'Deworming due', 'pending', NULL, 'Routine treatment'),
  ('rem-019', 'clinic-001', 'pet-005', 'Rocky', 'David Wilson', '555-1005', 'deworming', '2026-07-20', 'Deworming treatment needed', 'pending', NULL, 'Preventive care'),
  ('rem-020', 'clinic-001', 'pet-007', 'Daisy', 'Robert Taylor', '555-1007', 'checkup', '2026-04-05', 'Annual wellness exam due', 'pending', NULL, 'Yearly checkup')
ON CONFLICT (id) DO NOTHING;

-- Success message
SELECT 'Dummy data inserted successfully for clinic-001!' as status,
       (SELECT COUNT(*) FROM staff WHERE clinic_id = 'clinic-001') as staff_count,
       (SELECT COUNT(*) FROM inventory_items WHERE clinic_id = 'clinic-001') as inventory_count,
       (SELECT COUNT(*) FROM patients WHERE clinic_id = 'clinic-001') as patients_count,
       (SELECT COUNT(*) FROM appointments WHERE clinic_id = 'clinic-001') as appointments_count,
       (SELECT COUNT(*) FROM vaccinations WHERE clinic_id = 'clinic-001') as vaccinations_count,
       (SELECT COUNT(*) FROM dewormings WHERE clinic_id = 'clinic-001') as dewormings_count,
       (SELECT COUNT(*) FROM prescriptions WHERE clinic_id = 'clinic-001') as prescriptions_count,
       (SELECT COUNT(*) FROM bills WHERE clinic_id = 'clinic-001') as bills_count,
       (SELECT COUNT(*) FROM reminders WHERE clinic_id = 'clinic-001') as reminders_count;
