-- Seed Data for Clinic-001 (matching actual schema)
-- Run: Get-Content seed-clinic-001-simple.sql | docker exec -i clinic-companion-postgres psql -U clinic_user -d clinic_db_clinic_001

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
INSERT INTO inventory_items (id, clinic_id, name, type, price, stock_qty, is_active) VALUES
  ('inv-001', 'clinic-001', 'Rabies Vaccine', 'vaccine', 25.00, 50, true),
  ('inv-002', 'clinic-001', 'DHPP Vaccine', 'vaccine', 35.00, 45, true),
  ('inv-003', 'clinic-001', 'Amoxicillin 250mg', 'medication', 0.75, 200, true),
  ('inv-004', 'clinic-001', 'Carprofen 75mg', 'medication', 1.20, 150, true),
  ('inv-005', 'clinic-001', 'Flea & Tick Treatment', 'medication', 15.00, 80, true),
  ('inv-006', 'clinic-001', 'Dewormer (Pyrantel)', 'medication', 0.90, 100, true),
  ('inv-007', 'clinic-001', 'Surgical Gloves (L)', 'supply', 0.25, 500, true),
  ('inv-008', 'clinic-001', 'Syringes 3ml', 'supply', 0.15, 300, true),
  ('inv-009', 'clinic-001', 'Bandages', 'supply', 2.50, 150, true),
  ('inv-010', 'clinic-001', 'IV Fluids (Saline)', 'medication', 8.00, 40, true),
  ('inv-011', 'clinic-001', 'Ear Cleaner', 'supply', 6.50, 60, true),
  ('inv-012', 'clinic-001', 'Dental Cleaning Kit', 'equipment', 45.00, 25, true),
  ('inv-013', 'clinic-001', 'X-Ray Film', 'supply', 3.00, 100, true),
  ('inv-014', 'clinic-001', 'Blood Test Strips', 'supply', 1.50, 200, true),
  ('inv-015', 'clinic-001', 'Pet Shampoo', 'supply', 8.00, 35, true)
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- PATIENTS (12 pets)
-- =========================================
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status) VALUES
  ('pet-001', 'clinic-001', 'Max', 'Dog', 'Golden Retriever', '5 years', 'Male', '32 kg', 'John Smith', '555-1001', 'john.smith@email.com', 'staff-001', 'active'),
  ('pet-002', 'clinic-001', 'Luna', 'Cat', 'Persian', '3 years', 'Female', '4.5 kg', 'Sarah Johnson', '555-1002', 'sarah.j@email.com', 'staff-002', 'active'),
  ('pet-003', 'clinic-001', 'Charlie', 'Dog', 'Labrador', '7 years', 'Male', '35 kg', 'Michael Brown', '555-1003', 'michael.b@email.com', 'staff-001', 'active'),
  ('pet-004', 'clinic-001', 'Bella', 'Cat', 'Siamese', '2 years', 'Female', '3.8 kg', 'Emily Davis', '555-1004', 'emily.d@email.com', 'staff-006', 'active'),
  ('pet-005', 'clinic-001', 'Rocky', 'Dog', 'German Shepherd', '4 years', 'Male', '38 kg', 'David Wilson', '555-1005', 'david.w@email.com', 'staff-002', 'active'),
  ('pet-006', 'clinic-001', 'Whiskers', 'Cat', 'Maine Coon', '6 years', 'Male', '7 kg', 'Lisa Martinez', '555-1006', 'lisa.m@email.com', 'staff-001', 'active'),
  ('pet-007', 'clinic-001', 'Daisy', 'Dog', 'Beagle', '3 years', 'Female', '12 kg', 'Robert Taylor', '555-1007', 'robert.t@email.com', 'staff-006', 'active'),
  ('pet-008', 'clinic-001', 'Shadow', 'Cat', 'British Shorthair', '4 years', 'Male', '5.5 kg', 'Amanda Lee', '555-1008', 'amanda.l@email.com', 'staff-002', 'active'),
  ('pet-009', 'clinic-001', 'Buddy', 'Dog', 'Poodle', '8 years', 'Male', '15 kg', 'James Anderson', '555-1009', 'james.a@email.com', 'staff-001', 'active'),
  ('pet-010', 'clinic-001', 'Mittens', 'Cat', 'Ragdoll', '1 year', 'Female', '4 kg', 'Jennifer White', '555-1010', 'jennifer.w@email.com', 'staff-006', 'active'),
  ('pet-011', 'clinic-001', 'Duke', 'Dog', 'Boxer', '5 years', 'Male', '30 kg', 'Thomas Garcia', '555-1011', 'thomas.g@email.com', 'staff-002', 'active'),
  ('pet-012', 'clinic-001', 'Chloe', 'Cat', 'Scottish Fold', '2 years', 'Female', '4.2 kg', 'Maria Rodriguez', '555-1012', 'maria.r@email.com', 'staff-006', 'active')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- APPOINTMENTS (20 appointments)
-- =========================================
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status) VALUES
  ('appt-001', 'clinic-001', 'pet-001', '2026-02-01 09:00:00', 'completed'),
  ('appt-002', 'clinic-001', 'pet-002', '2026-02-01 10:30:00', 'completed'),
  ('appt-003', 'clinic-001', 'pet-003', '2026-02-02 11:00:00', 'completed'),
  ('appt-004', 'clinic-001', 'pet-004', '2026-02-02 14:00:00', 'completed'),
  ('appt-005', 'clinic-001', 'pet-005', '2026-02-03 09:30:00', 'completed'),
  ('appt-006', 'clinic-001', 'pet-006', '2026-02-03 15:00:00', 'completed'),
  ('appt-007', 'clinic-001', 'pet-007', '2026-02-04 10:00:00', 'confirmed'),
  ('appt-008', 'clinic-001', 'pet-008', '2026-02-04 11:30:00', 'confirmed'),
  ('appt-009', 'clinic-001', 'pet-009', '2026-02-05 09:00:00', 'confirmed'),
  ('appt-010', 'clinic-001', 'pet-010', '2026-02-05 14:00:00', 'confirmed'),
  ('appt-011', 'clinic-001', 'pet-011', '2026-02-06 10:30:00', 'confirmed'),
  ('appt-012', 'clinic-001', 'pet-012', '2026-02-06 15:00:00', 'confirmed'),
  ('appt-013', 'clinic-001', 'pet-001', '2026-02-07 09:00:00', 'pending'),
  ('appt-014', 'clinic-001', 'pet-003', '2026-02-08 11:00:00', 'pending'),
  ('appt-015', 'clinic-001', 'pet-005', '2026-02-10 10:00:00', 'pending'),
  ('appt-016', 'clinic-001', 'pet-007', '2026-02-12 14:00:00', 'pending'),
  ('appt-017', 'clinic-001', 'pet-002', '2026-02-15 09:30:00', 'pending'),
  ('appt-018', 'clinic-001', 'pet-006', '2026-02-18 10:00:00', 'pending'),
  ('appt-019', 'clinic-001', 'pet-008', '2026-02-20 11:00:00', 'pending'),
  ('appt-020', 'clinic-001', 'pet-009', '2026-02-25 15:00:00', 'pending')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- VACCINATIONS (25 vaccination records)
-- =========================================
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, date_administered, next_due_date) VALUES
  ('vacc-001', 'clinic-001', 'pet-001', 'Rabies', '2025-02-01', '2026-02-01'),
  ('vacc-002', 'clinic-001', 'pet-001', 'DHPP', '2025-02-01', '2026-02-01'),
  ('vacc-003', 'clinic-001', 'pet-001', 'Bordetella', '2025-08-01', '2026-08-01'),
  ('vacc-004', 'clinic-001', 'pet-002', 'FVRCP', '2025-03-15', '2026-03-15'),
  ('vacc-005', 'clinic-001', 'pet-002', 'Rabies', '2025-03-15', '2028-03-15'),
  ('vacc-006', 'clinic-001', 'pet-003', 'Rabies', '2024-01-10', '2027-01-10'),
  ('vacc-007', 'clinic-001', 'pet-003', 'DHPP', '2025-01-10', '2026-01-10'),
  ('vacc-008', 'clinic-001', 'pet-004', 'FVRCP', '2025-06-20', '2026-06-20'),
  ('vacc-009', 'clinic-001', 'pet-004', 'Rabies', '2025-06-20', '2026-06-20'),
  ('vacc-010', 'clinic-001', 'pet-005', 'Rabies', '2024-05-01', '2027-05-01'),
  ('vacc-011', 'clinic-001', 'pet-005', 'DHPP', '2025-05-01', '2026-05-01'),
  ('vacc-012', 'clinic-001', 'pet-006', 'FVRCP', '2024-11-15', '2025-11-15'),
  ('vacc-013', 'clinic-001', 'pet-006', 'Rabies', '2023-11-15', '2026-11-15'),
  ('vacc-014', 'clinic-001', 'pet-007', 'Rabies', '2025-04-10', '2026-04-10'),
  ('vacc-015', 'clinic-001', 'pet-007', 'DHPP', '2025-04-10', '2026-04-10'),
  ('vacc-016', 'clinic-001', 'pet-008', 'FVRCP', '2024-09-01', '2025-09-01'),
  ('vacc-017', 'clinic-001', 'pet-008', 'Rabies', '2024-09-01', '2027-09-01'),
  ('vacc-018', 'clinic-001', 'pet-009', 'Rabies', '2023-03-20', '2026-03-20'),
  ('vacc-019', 'clinic-001', 'pet-009', 'DHPP', '2025-03-20', '2026-03-20'),
  ('vacc-020', 'clinic-001', 'pet-010', 'FVRCP', '2025-12-01', '2026-12-01'),
  ('vacc-021', 'clinic-001', 'pet-010', 'Rabies', '2025-12-01', '2026-12-01'),
  ('vacc-022', 'clinic-001', 'pet-011', 'Rabies', '2024-07-15', '2027-07-15'),
  ('vacc-023', 'clinic-001', 'pet-011', 'DHPP', '2025-07-15', '2026-07-15'),
  ('vacc-024', 'clinic-001', 'pet-012', 'FVRCP', '2025-10-10', '2026-10-10'),
  ('vacc-025', 'clinic-001', 'pet-012', 'Rabies', '2025-10-10', '2026-10-10')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- DEWORMINGS (15 deworming records)
-- =========================================
INSERT INTO dewormings (id, clinic_id, patient_id, medication, date_administered, next_due_date) VALUES
  ('dew-001', 'clinic-001', 'pet-001', 'Pyrantel Pamoate', '2025-11-01', '2026-05-01'),
  ('dew-002', 'clinic-001', 'pet-002', 'Fenbendazole', '2025-12-15', '2026-06-15'),
  ('dew-003', 'clinic-001', 'pet-003', 'Pyrantel Pamoate', '2025-10-20', '2026-04-20'),
  ('dew-004', 'clinic-001', 'pet-004', 'Fenbendazole', '2025-11-30', '2026-05-30'),
  ('dew-005', 'clinic-001', 'pet-005', 'Pyrantel Pamoate', '2025-12-01', '2026-06-01'),
  ('dew-006', 'clinic-001', 'pet-006', 'Fenbendazole', '2025-09-15', '2026-03-15'),
  ('dew-007', 'clinic-001', 'pet-007', 'Pyrantel Pamoate', '2025-11-10', '2026-05-10'),
  ('dew-008', 'clinic-001', 'pet-008', 'Fenbendazole', '2025-10-05', '2026-04-05'),
  ('dew-009', 'clinic-001', 'pet-009', 'Pyrantel Pamoate', '2025-09-20', '2026-03-20'),
  ('dew-010', 'clinic-001', 'pet-010', 'Fenbendazole', '2025-12-20', '2026-06-20'),
  ('dew-011', 'clinic-001', 'pet-011', 'Pyrantel Pamoate', '2025-10-25', '2026-04-25'),
  ('dew-012', 'clinic-001', 'pet-012', 'Fenbendazole', '2025-11-05', '2026-05-05'),
  ('dew-013', 'clinic-001', 'pet-001', 'Pyrantel Pamoate', '2026-01-15', '2026-07-15'),
  ('dew-014', 'clinic-001', 'pet-003', 'Pyrantel Pamoate', '2026-01-20', '2026-07-20'),
  ('dew-015', 'clinic-001', 'pet-005', 'Pyrantel Pamoate', '2026-01-25', '2026-07-25')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- PRESCRIPTIONS (18 prescriptions)
-- =========================================
INSERT INTO prescriptions (id, clinic_id, patient_id, medication, dosage, frequency, start_date, end_date) VALUES
  ('presc-001', 'clinic-001', 'pet-002', 'Albuterol Inhaler', '2 puffs', 'Twice daily', '2026-02-01', '2026-03-03'),
  ('presc-002', 'clinic-001', 'pet-003', 'Carprofen 75mg', '1 tablet', 'Twice daily', '2026-02-02', '2026-04-02'),
  ('presc-003', 'clinic-001', 'pet-005', 'Amoxicillin 250mg', '1 tablet', 'Three times daily', '2026-01-25', '2026-02-04'),
  ('presc-004', 'clinic-001', 'pet-006', 'Enalapril 5mg', '1 tablet', 'Once daily', '2026-01-15', '2026-04-15'),
  ('presc-005', 'clinic-001', 'pet-008', 'Insulin (Glargine)', '3 units', 'Twice daily', '2026-02-01', '2026-03-03'),
  ('presc-006', 'clinic-001', 'pet-009', 'Gabapentin 100mg', '1 capsule', 'Three times daily', '2026-01-20', '2026-03-21'),
  ('presc-007', 'clinic-001', 'pet-001', 'Heartgard Plus', '1 chewable', 'Monthly', '2026-02-01', '2026-08-01'),
  ('presc-008', 'clinic-001', 'pet-003', 'Rimadyl 75mg', '1 tablet', 'Once daily', '2026-01-10', '2026-02-09'),
  ('presc-009', 'clinic-001', 'pet-006', 'Azodyl', '2 capsules', 'Once daily', '2026-01-01', '2026-04-01'),
  ('presc-010', 'clinic-001', 'pet-007', 'Apoquel 16mg', '1 tablet', 'Twice daily', '2026-01-15', '2026-02-14'),
  ('presc-011', 'clinic-001', 'pet-011', 'Pimobendan 5mg', '1 tablet', 'Twice daily', '2026-01-10', '2026-03-11'),
  ('presc-012', 'clinic-001', 'pet-002', 'Prednisolone 5mg', '1/2 tablet', 'Once daily', '2025-12-15', '2026-01-14'),
  ('presc-013', 'clinic-001', 'pet-005', 'Cephalexin 500mg', '1 capsule', 'Twice daily', '2026-01-15', '2026-01-29'),
  ('presc-014', 'clinic-001', 'pet-008', 'Metformin 500mg', '1 tablet', 'Twice daily', '2026-01-05', '2026-03-06'),
  ('presc-015', 'clinic-001', 'pet-009', 'Tramadol 50mg', '1 tablet', 'As needed', '2026-01-20', '2026-02-19'),
  ('presc-016', 'clinic-001', 'pet-012', 'Amoxicillin 50mg', '1/2 tablet', 'Twice daily', '2026-01-28', '2026-02-04'),
  ('presc-017', 'clinic-001', 'pet-001', 'Simparica Trio', '1 chewable', 'Monthly', '2026-02-01', '2026-08-01'),
  ('presc-018', 'clinic-001', 'pet-007', 'Cerenia 60mg', '1 tablet', 'Once daily', '2026-01-20', '2026-01-25')
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- BILLS (15 bills - mix of paid, pending, overdue)
-- =========================================
INSERT INTO bills (id, clinic_id, patient_id, total, amount_paid, date, type, status) VALUES
  ('bill-001', 'clinic-001', 'pet-001', 155.15, 155.15, '2026-02-01', 'invoice', 'paid'),
  ('bill-002', 'clinic-001', 'pet-002', 117.70, 117.70, '2026-02-01', 'invoice', 'paid'),
  ('bill-003', 'clinic-001', 'pet-003', 304.95, 304.95, '2026-02-02', 'invoice', 'paid'),
  ('bill-004', 'clinic-001', 'pet-004', 96.30, 96.30, '2026-02-02', 'invoice', 'paid'),
  ('bill-005', 'clinic-001', 'pet-005', 107.00, 107.00, '2026-02-03', 'invoice', 'paid'),
  ('bill-006', 'clinic-001', 'pet-006', 262.15, 262.15, '2026-02-03', 'invoice', 'paid'),
  ('bill-007', 'clinic-001', 'pet-007', 518.95, 0.00, '2026-02-04', 'estimate', 'pending'),
  ('bill-008', 'clinic-001', 'pet-008', 272.85, 200.00, '2026-01-20', 'invoice', 'partial'),
  ('bill-009', 'clinic-001', 'pet-009', 342.40, 0.00, '2026-01-15', 'invoice', 'overdue'),
  ('bill-010', 'clinic-001', 'pet-010', 176.55, 176.55, '2025-12-20', 'invoice', 'paid'),
  ('bill-011', 'clinic-001', 'pet-011', 321.00, 0.00, '2026-01-10', 'invoice', 'overdue'),
  ('bill-012', 'clinic-001', 'pet-012', 149.80, 149.80, '2026-01-28', 'invoice', 'paid'),
  ('bill-013', 'clinic-001', 'pet-012', 609.90, 0.00, '2026-02-06', 'estimate', 'pending'),
  ('bill-014', 'clinic-001', 'pet-001', 117.70, 117.70, '2026-01-05', 'invoice', 'paid'),
  ('bill-015', 'clinic-001', 'pet-003', 165.85, 165.85, '2025-12-15', 'invoice', 'paid')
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
       (SELECT COUNT(*) FROM bills WHERE clinic_id = 'clinic-001') as bills_count;
