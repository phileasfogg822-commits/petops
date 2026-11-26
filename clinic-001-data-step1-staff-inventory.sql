-- ============================================
-- STEP 1: Staff & Inventory (Foundation Data)
-- Clinic: clinic-001
-- ============================================

-- Insert Staff Members (5 staff)
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES
('staff-001-001', 'clinic-001', 'Dr. Sarah Mitchell', 'doctor', 'sarah.mitchell@clinic001.com', '+1-555-0101', true, '2025-12-15 09:00:00'),
('staff-001-002', 'clinic-001', 'Dr. James Rodriguez', 'surgeon', 'james.rodriguez@clinic001.com', '+1-555-0102', true, '2025-12-15 09:00:00'),
('staff-001-003', 'clinic-001', 'Nurse Emily Chen', 'nurse', 'emily.chen@clinic001.com', '+1-555-0103', true, '2025-12-20 09:00:00'),
('staff-001-004', 'clinic-001', 'Dr. Michael Thompson', 'doctor', 'michael.thompson@clinic001.com', '+1-555-0104', true, '2026-01-02 09:00:00'),
('staff-001-005', 'clinic-001', 'Attendant Lisa Brown', 'attendant', 'lisa.brown@clinic001.com', '+1-555-0105', true, '2026-01-05 09:00:00');

-- Insert Inventory Items (20 items across categories)
-- Medicines (8 items)
INSERT INTO inventory_items (id, clinic_id, type, name, category, barcode, price, stock_qty, min_stock, is_active, created_at) VALUES
('inv-001-001', 'clinic-001', 'medicine', 'Amoxicillin 500mg', 'Antibiotics', 'MED-AMX-500', 15.50, 150, 20, true, '2025-12-10 10:00:00'),
('inv-001-002', 'clinic-001', 'medicine', 'Carprofen 75mg', 'Pain Relief', 'MED-CAR-075', 22.75, 120, 15, true, '2025-12-10 10:00:00'),
('inv-001-003', 'clinic-001', 'medicine', 'Prednisone 20mg', 'Steroids', 'MED-PRE-020', 18.25, 100, 15, true, '2025-12-10 10:00:00'),
('inv-001-004', 'clinic-001', 'medicine', 'Metronidazole 250mg', 'Antibiotics', 'MED-MET-250', 12.90, 80, 10, true, '2025-12-10 10:00:00'),
('inv-001-005', 'clinic-001', 'medicine', 'Cephalexin 500mg', 'Antibiotics', 'MED-CEP-500', 16.75, 110, 20, true, '2025-12-10 10:00:00'),
('inv-001-006', 'clinic-001', 'medicine', 'Doxycycline 100mg', 'Antibiotics', 'MED-DOX-100', 14.50, 90, 15, true, '2025-12-10 10:00:00'),
('inv-001-007', 'clinic-001', 'medicine', 'Gabapentin 300mg', 'Pain Management', 'MED-GAB-300', 28.90, 75, 10, true, '2025-12-10 10:00:00'),
('inv-001-008', 'clinic-001', 'medicine', 'Meloxicam 7.5mg', 'Anti-inflammatory', 'MED-MEL-075', 20.50, 85, 15, true, '2025-12-10 10:00:00');

-- Tests (5 items)
INSERT INTO inventory_items (id, clinic_id, type, name, category, barcode, price, stock_qty, min_stock, is_active, created_at) VALUES
('inv-001-009', 'clinic-001', 'test', 'Complete Blood Count (CBC)', 'Laboratory', 'TEST-CBC-001', 45.00, 200, 30, true, '2025-12-10 10:00:00'),
('inv-001-010', 'clinic-001', 'test', 'Blood Chemistry Panel', 'Laboratory', 'TEST-CHEM-001', 65.00, 180, 25, true, '2025-12-10 10:00:00'),
('inv-001-011', 'clinic-001', 'test', 'Urinalysis', 'Laboratory', 'TEST-URIN-001', 35.00, 150, 20, true, '2025-12-10 10:00:00'),
('inv-001-012', 'clinic-001', 'test', 'X-Ray (Single View)', 'Radiology', 'TEST-XRAY-001', 85.00, 0, 0, true, '2025-12-10 10:00:00'),
('inv-001-013', 'clinic-001', 'test', 'Fecal Examination', 'Laboratory', 'TEST-FECAL-001', 30.00, 120, 15, true, '2025-12-10 10:00:00');

-- Procedures (4 items)
INSERT INTO inventory_items (id, clinic_id, type, name, category, barcode, price, stock_qty, min_stock, is_active, created_at) VALUES
('inv-001-014', 'clinic-001', 'procedure', 'Dental Cleaning', 'Dental', 'PROC-DEN-001', 150.00, 0, 0, true, '2025-12-10 10:00:00'),
('inv-001-015', 'clinic-001', 'procedure', 'Spay/Neuter Surgery', 'Surgery', 'PROC-SPN-001', 350.00, 0, 0, true, '2025-12-10 10:00:00'),
('inv-001-016', 'clinic-001', 'procedure', 'Wound Suturing', 'Surgery', 'PROC-SUTURE-001', 120.00, 0, 0, true, '2025-12-10 10:00:00'),
('inv-001-017', 'clinic-001', 'procedure', 'Nail Trim', 'Grooming', 'PROC-NAIL-001', 25.00, 0, 0, true, '2025-12-10 10:00:00');

-- Vaccines & Deworming (3 items)
INSERT INTO inventory_items (id, clinic_id, type, name, category, barcode, price, stock_qty, min_stock, is_active, created_at) VALUES
('inv-001-018', 'clinic-001', 'medicine', 'DHPP Vaccine', 'Vaccines', 'VAC-DHPP-001', 45.00, 60, 10, true, '2025-12-10 10:00:00'),
('inv-001-019', 'clinic-001', 'medicine', 'Rabies Vaccine', 'Vaccines', 'VAC-RAB-001', 35.00, 70, 10, true, '2025-12-10 10:00:00'),
('inv-001-020', 'clinic-001', 'medicine', 'Broad Spectrum Dewormer', 'Dewormers', 'DEW-BROAD-001', 28.00, 95, 15, true, '2025-12-10 10:00:00');

-- Verification Query
SELECT 'Step 1 Complete: ' || COUNT(*) || ' staff members inserted' FROM staff WHERE clinic_id = 'clinic-001';
SELECT 'Step 1 Complete: ' || COUNT(*) || ' inventory items inserted' FROM inventory_items WHERE clinic_id = 'clinic-001';
