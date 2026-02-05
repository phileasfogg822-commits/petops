-- Final Seed Data for Clinic-001 (Correct Schema Match)
-- Run: Get-Content seed-clinic-final.sql | docker exec -i clinic-companion-postgres psql -U clinic_user -d clinic_db_clinic_001

-- VACCINATIONS (25 vaccination records)
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, date_given, next_due) VALUES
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

-- DEWORMINGS (15 deworming records)
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, date_given, next_due) VALUES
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

-- PRESCRIPTIONS (18 prescriptions)
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration) VALUES
  ('presc-001', 'clinic-001', 'pet-002', 'Albuterol Inhaler', '2 puffs', 'Twice daily', '30 days'),
  ('presc-002', 'clinic-001', 'pet-003', 'Carprofen 75mg', '1 tablet', 'Twice daily', '60 days'),
  ('presc-003', 'clinic-001', 'pet-005', 'Amoxicillin 250mg', '1 tablet', 'Three times daily', '10 days'),
  ('presc-004', 'clinic-001', 'pet-006', 'Enalapril 5mg', '1 tablet', 'Once daily', '90 days'),
  ('presc-005', 'clinic-001', 'pet-008', 'Insulin (Glargine)', '3 units', 'Twice daily', '30 days'),
  ('presc-006', 'clinic-001', 'pet-009', 'Gabapentin 100mg', '1 capsule', 'Three times daily', '60 days'),
  ('presc-007', 'clinic-001', 'pet-001', 'Heartgard Plus', '1 chewable', 'Monthly', '180 days'),
  ('presc-008', 'clinic-001', 'pet-003', 'Rimadyl 75mg', '1 tablet', 'Once daily', '30 days'),
  ('presc-009', 'clinic-001', 'pet-006', 'Azodyl', '2 capsules', 'Once daily', '90 days'),
  ('presc-010', 'clinic-001', 'pet-007', 'Apoquel 16mg', '1 tablet', 'Twice daily', '30 days'),
  ('presc-011', 'clinic-001', 'pet-011', 'Pimobendan 5mg', '1 tablet', 'Twice daily', '60 days'),
  ('presc-012', 'clinic-001', 'pet-002', 'Prednisolone 5mg', '1/2 tablet', 'Once daily', '30 days'),
  ('presc-013', 'clinic-001', 'pet-005', 'Cephalexin 500mg', '1 capsule', 'Twice daily', '14 days'),
  ('presc-014', 'clinic-001', 'pet-008', 'Metformin 500mg', '1 tablet', 'Twice daily', '60 days'),
  ('presc-015', 'clinic-001', 'pet-009', 'Tramadol 50mg', '1 tablet', 'As needed', '30 days'),
  ('presc-016', 'clinic-001', 'pet-012', 'Amoxicillin 50mg', '1/2 tablet', 'Twice daily', '7 days'),
  ('presc-017', 'clinic-001', 'pet-001', 'Simparica Trio', '1 chewable', 'Monthly', '180 days'),
  ('presc-018', 'clinic-001', 'pet-007', 'Cerenia 60mg', '1 tablet', 'Once daily', '5 days')
ON CONFLICT (id) DO NOTHING;

-- BILLS (15 bills)
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, payment_status) VALUES
  ('bill-001', 'clinic-001', 'pet-001', 155.15, 155.15, 0.00, 'paid'),
  ('bill-002', 'clinic-001', 'pet-002', 117.70, 117.70, 0.00, 'paid'),
  ('bill-003', 'clinic-001', 'pet-003', 304.95, 304.95, 0.00, 'paid'),
  ('bill-004', 'clinic-001', 'pet-004', 96.30, 96.30, 0.00, 'paid'),
  ('bill-005', 'clinic-001', 'pet-005', 107.00, 107.00, 0.00, 'paid'),
  ('bill-006', 'clinic-001', 'pet-006', 262.15, 262.15, 0.00, 'paid'),
  ('bill-007', 'clinic-001', 'pet-007', 518.95, 0.00, 518.95, 'issued'),
  ('bill-008', 'clinic-001', 'pet-008', 272.85, 200.00, 72.85, 'partial'),
  ('bill-009', 'clinic-001', 'pet-009', 342.40, 0.00, 342.40, 'overdue'),
  ('bill-010', 'clinic-001', 'pet-010', 176.55, 176.55, 0.00, 'paid'),
  ('bill-011', 'clinic-001', 'pet-011', 321.00, 0.00, 321.00, 'overdue'),
  ('bill-012', 'clinic-001', 'pet-012', 149.80, 149.80, 0.00, 'paid'),
  ('bill-013', 'clinic-001', 'pet-012', 609.90, 0.00, 609.90, 'issued'),
  ('bill-014', 'clinic-001', 'pet-001', 117.70, 117.70, 0.00, 'paid'),
  ('bill-015', 'clinic-001', 'pet-003', 165.85, 165.85, 0.00, 'paid')
ON CONFLICT (id) DO NOTHING;

-- Success summary
SELECT 'All dummy data inserted successfully for clinic-001!' as status,
       (SELECT COUNT(*) FROM staff WHERE clinic_id = 'clinic-001') as staff_count,
       (SELECT COUNT(*) FROM inventory_items WHERE clinic_id = 'clinic-001') as inventory_count,
       (SELECT COUNT(*) FROM patients WHERE clinic_id = 'clinic-001') as patients_count,
       (SELECT COUNT(*) FROM appointments WHERE clinic_id = 'clinic-001') as appointments_count,
       (SELECT COUNT(*) FROM vaccinations WHERE clinic_id = 'clinic-001') as vaccinations_count,
       (SELECT COUNT(*) FROM dewormings WHERE clinic_id = 'clinic-001') as dewormings_count,
       (SELECT COUNT(*) FROM prescriptions WHERE clinic_id = 'clinic-001') as prescriptions_count,
       (SELECT COUNT(*) FROM bills WHERE clinic_id = 'clinic-001') as bills_count;
