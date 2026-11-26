-- ============================================
-- STEP 2: Patients (20 pets with full details)
-- Clinic: clinic-001
-- ============================================

INSERT INTO patients (
  id, clinic_id, pet_name, species, breed, dob, age, gender, weight, weight_unit,
  color, microchip_id, neutered, owner_name, owner_phone, owner_email, owner_address,
  owner_address_structured, emergency_contact, assigned_staff_id, registration_date,
  medical_alerts, allergies, chronic_conditions, behavioral_warnings,
  vaccinated, deworming_last_date, status, created_at
) VALUES

-- Patient 1
('pat-001-001', 'clinic-001', 'Max', 'Dog', 'Golden Retriever', '2020-03-15', '5 years', 'Male', '30', 'kg',
 'Golden', 'MC982736451', true, 'John Smith', '+1-555-1001', 'john.smith@email.com', '123 Oak Street, Seattle, WA 98101',
 '{"street": "123 Oak Street", "city": "Seattle", "state": "WA", "zip": "98101"}',
 '{"name": "Jane Smith", "phone": "+1-555-1002", "relationship": "Wife"}',
 'staff-001-001', '2021-05-10',
 '["Hip dysplasia"]', '["Penicillin"]', '["Arthritis"]', '[]',
 true, '2026-01-15', 'active', '2021-05-10 09:30:00'),

-- Patient 2
('pat-001-002', 'clinic-001', 'Bella', 'Dog', 'Labrador Retriever', '2019-07-22', '6 years', 'Female', '28', 'kg',
 'Black', 'MC827364519', true, 'Emily Johnson', '+1-555-1003', 'emily.j@email.com', '456 Maple Avenue, Seattle, WA 98102',
 '{"street": "456 Maple Avenue", "city": "Seattle", "state": "WA", "zip": "98102"}',
 '{"name": "Robert Johnson", "phone": "+1-555-1004", "relationship": "Husband"}',
 'staff-001-001', '2020-01-18',
 '[]', '[]', '[]', '[]',
 true, '2025-12-20', 'active', '2020-01-18 10:15:00'),

-- Patient 3
('pat-001-003', 'clinic-001', 'Luna', 'Cat', 'Siamese', '2021-11-05', '4 years', 'Female', '4.5', 'kg',
 'Cream/Brown points', 'MC736451928', true, 'Michael Chen', '+1-555-1005', 'mchen@email.com', '789 Pine Road, Seattle, WA 98103',
 '{"street": "789 Pine Road", "city": "Seattle", "state": "WA", "zip": "98103"}',
 '{"name": "Lisa Chen", "phone": "+1-555-1006", "relationship": "Wife"}',
 'staff-001-004', '2022-01-10',
 '[]', '["Fish"]', '["Hyperthyroidism"]', '[]',
 true, '2026-02-01', 'active', '2022-01-10 11:00:00'),

-- Patient 4
('pat-001-004', 'clinic-001', 'Charlie', 'Dog', 'Beagle', '2022-02-14', '3 years', 'Male', '12', 'kg',
 'Tri-color', 'MC645192837', true, 'Sarah Williams', '+1-555-1007', 'swilliams@email.com', '321 Cedar Lane, Seattle, WA 98104',
 '{"street": "321 Cedar Lane", "city": "Seattle", "state": "WA", "zip": "98104"}',
 '{"name": "Tom Williams", "phone": "+1-555-1008", "relationship": "Husband"}',
 'staff-001-001', '2022-04-20',
 '[]', '[]', '[]', '["Food aggressive"]',
 true, '2026-01-10', 'active', '2022-04-20 14:30:00'),

-- Patient 5
('pat-001-005', 'clinic-001', 'Daisy', 'Dog', 'Poodle', '2020-09-08', '5 years', 'Female', '8', 'kg',
 'White', 'MC519283746', true, 'Robert Martinez', '+1-555-1009', 'rmartinez@email.com', '654 Birch Street, Seattle, WA 98105',
 '{"street": "654 Birch Street", "city": "Seattle", "state": "WA", "zip": "98105"}',
 '{"name": "Maria Martinez", "phone": "+1-555-1010", "relationship": "Wife"}',
 'staff-001-004', '2021-02-15',
 '[]', '[]', '["Diabetes"]', '[]',
 true, '2025-11-25', 'active', '2021-02-15 09:00:00'),

-- Patient 6
('pat-001-006', 'clinic-001', 'Rocky', 'Dog', 'German Shepherd', '2018-05-30', '7 years', 'Male', '38', 'kg',
 'Black/Tan', 'MC192837465', true, 'David Anderson', '+1-555-1011', 'danderson@email.com', '987 Elm Drive, Seattle, WA 98106',
 '{"street": "987 Elm Drive", "city": "Seattle", "state": "WA", "zip": "98106"}',
 '{"name": "Jennifer Anderson", "phone": "+1-555-1012", "relationship": "Wife"}',
 'staff-001-002', '2019-03-10',
 '["Previous surgery - ACL"]', '[]', '["Hip dysplasia"]', '[]',
 true, '2026-01-05', 'active', '2019-03-10 10:45:00'),

-- Patient 7
('pat-001-007', 'clinic-001', 'Molly', 'Cat', 'Persian', '2019-12-20', '6 years', 'Female', '5.2', 'kg',
 'White', 'MC283746519', true, 'Jennifer Taylor', '+1-555-1013', 'jtaylor@email.com', '159 Willow Court, Seattle, WA 98107',
 '{"street": "159 Willow Court", "city": "Seattle", "state": "WA", "zip": "98107"}',
 '{"name": "Mark Taylor", "phone": "+1-555-1014", "relationship": "Husband"}',
 'staff-001-004', '2020-02-28',
 '[]', '[]', '[]', '["Shy with strangers"]',
 true, '2026-02-10', 'active', '2020-02-28 13:20:00'),

-- Patient 8
('pat-001-008', 'clinic-001', 'Buddy', 'Dog', 'French Bulldog', '2021-07-18', '4 years', 'Male', '11', 'kg',
 'Brindle', 'MC374651928', false, 'Amanda Garcia', '+1-555-1015', 'agarcia@email.com', '753 Spruce Avenue, Seattle, WA 98108',
 '{"street": "753 Spruce Avenue", "city": "Seattle", "state": "WA", "zip": "98108"}',
 '{"name": "Carlos Garcia", "phone": "+1-555-1016", "relationship": "Husband"}',
 'staff-001-001', '2021-09-05',
 '["Brachycephalic syndrome"]', '[]', '[]', '[]',
 true, '2026-01-20', 'active', '2021-09-05 15:40:00'),

-- Patient 9
('pat-001-009', 'clinic-001', 'Sophie', 'Cat', 'Maine Coon', '2020-04-12', '5 years', 'Female', '6.8', 'kg',
 'Tabby', 'MC746519283', true, 'Christopher Lee', '+1-555-1017', 'clee@email.com', '246 Aspen Road, Seattle, WA 98109',
 '{"street": "246 Aspen Road", "city": "Seattle", "state": "WA", "zip": "98109"}',
 '{"name": "Michelle Lee", "phone": "+1-555-1018", "relationship": "Wife"}',
 'staff-001-004', '2020-06-22',
 '[]', '[]', '[]', '[]',
 true, '2026-01-28', 'active', '2020-06-22 10:30:00'),

-- Patient 10
('pat-001-010', 'clinic-001', 'Cooper', 'Dog', 'Boxer', '2019-01-09', '7 years', 'Male', '32', 'kg',
 'Fawn', 'MC651928374', true, 'Patricia White', '+1-555-1019', 'pwhite@email.com', '135 Redwood Lane, Seattle, WA 98110',
 '{"street": "135 Redwood Lane", "city": "Seattle", "state": "WA", "zip": "98110"}',
 '{"name": "James White", "phone": "+1-555-1020", "relationship": "Husband"}',
 'staff-001-002', '2019-08-15',
 '[]', '[]', '["Chronic ear infections"]', '[]',
 true, '2025-12-30', 'active', '2019-08-15 11:15:00'),

-- Patient 11
('pat-001-011', 'clinic-001', 'Sadie', 'Dog', 'Dachshund', '2021-10-03', '4 years', 'Female', '6', 'kg',
 'Brown', 'MC519283746', true, 'Daniel Harris', '+1-555-1021', 'dharris@email.com', '864 Cherry Street, Seattle, WA 98111',
 '{"street": "864 Cherry Street", "city": "Seattle", "state": "WA", "zip": "98111"}',
 '{"name": "Laura Harris", "phone": "+1-555-1022", "relationship": "Wife"}',
 'staff-001-001', '2022-01-15',
 '["IVDD risk - long spine"]', '[]', '[]', '[]',
 true, '2026-02-05', 'active', '2022-01-15 12:00:00'),

-- Patient 12
('pat-001-012', 'clinic-001', 'Milo', 'Cat', 'British Shorthair', '2022-06-25', '3 years', 'Male', '6', 'kg',
 'Blue/Gray', 'MC192837465', true, 'Jessica Martin', '+1-555-1023', 'jmartin@email.com', '975 Hickory Drive, Seattle, WA 98112',
 '{"street": "975 Hickory Drive", "city": "Seattle", "state": "WA", "zip": "98112"}',
 '{"name": "Andrew Martin", "phone": "+1-555-1024", "relationship": "Husband"}',
 'staff-001-004', '2022-08-30',
 '[]', '[]', '[]', '[]',
 true, '2026-01-18', 'active', '2022-08-30 14:15:00'),

-- Patient 13
('pat-001-013', 'clinic-001', 'Lola', 'Dog', 'Chihuahua', '2020-11-11', '5 years', 'Female', '3', 'kg',
 'Tan', 'MC283746519', false, 'Matthew Thompson', '+1-555-1025', 'mthompson@email.com', '642 Poplar Avenue, Seattle, WA 98113',
 '{"street": "642 Poplar Avenue", "city": "Seattle", "state": "WA", "zip": "98113"}',
 '{"name": "Rachel Thompson", "phone": "+1-555-1026", "relationship": "Wife"}',
 'staff-001-001', '2021-03-20',
 '["Patellar luxation"]', '[]', '[]', '["Barks at other dogs"]',
 true, '2026-01-12', 'active', '2021-03-20 09:45:00'),

-- Patient 14
('pat-001-014', 'clinic-001', 'Oliver', 'Cat', 'Ragdoll', '2021-03-08', '4 years', 'Male', '7.5', 'kg',
 'Seal point', 'MC374651928', true, 'Ashley Davis', '+1-555-1027', 'adavis@email.com', '318 Sycamore Road, Seattle, WA 98114',
 '{"street": "318 Sycamore Road", "city": "Seattle", "state": "WA", "zip": "98114"}',
 '{"name": "Brian Davis", "phone": "+1-555-1028", "relationship": "Husband"}',
 'staff-001-004', '2021-05-25',
 '[]', '[]', '[]', '[]',
 true, '2026-02-08', 'active', '2021-05-25 10:30:00'),

-- Patient 15
('pat-001-015', 'clinic-001', 'Toby', 'Dog', 'Cocker Spaniel', '2018-08-14', '7 years', 'Male', '14', 'kg',
 'Black', 'MC746519283', true, 'Ryan Wilson', '+1-555-1029', 'rwilson@email.com', '527 Magnolia Lane, Seattle, WA 98115',
 '{"street": "527 Magnolia Lane", "city": "Seattle", "state": "WA", "zip": "98115"}',
 '{"name": "Kelly Wilson", "phone": "+1-555-1030", "relationship": "Wife"}',
 'staff-001-001', '2019-01-22',
 '[]', '[]', '["Chronic otitis"]', '[]',
 true, '2025-12-15', 'active', '2019-01-22 13:50:00'),

-- Patient 16
('pat-001-016', 'clinic-001', 'Chloe', 'Cat', 'Bengal', '2020-02-29', '5 years', 'Female', '4.8', 'kg',
 'Brown spotted', 'MC651928374', true, 'Brandon Moore', '+1-555-1031', 'bmoore@email.com', '741 Dogwood Court, Seattle, WA 98116',
 '{"street": "741 Dogwood Court", "city": "Seattle", "state": "WA", "zip": "98116"}',
 '{"name": "Nicole Moore", "phone": "+1-555-1032", "relationship": "Wife"}',
 'staff-001-004', '2020-05-18',
 '[]', '[]', '[]', '["Very active"]',
 true, '2026-01-22', 'active', '2020-05-18 11:25:00'),

-- Patient 17
('pat-001-017', 'clinic-001', 'Duke', 'Dog', 'Rottweiler', '2019-09-27', '6 years', 'Male', '45', 'kg',
 'Black/Tan', 'MC519283746', true, 'Eric Jackson', '+1-555-1033', 'ejackson@email.com', '258 Walnut Drive, Seattle, WA 98117',
 '{"street": "258 Walnut Drive", "city": "Seattle", "state": "WA", "zip": "98117"}',
 '{"name": "Amy Jackson", "phone": "+1-555-1034", "relationship": "Wife"}',
 'staff-001-002', '2020-02-10',
 '[]', '[]', '[]', '["Requires muzzle for exams"]',
 true, '2026-01-08', 'active', '2020-02-10 14:40:00'),

-- Patient 18
('pat-001-018', 'clinic-001', 'Princess', 'Cat', 'Sphynx', '2021-05-17', '4 years', 'Female', '4', 'kg',
 'Pink skin', 'MC192837465', true, 'Stephanie Young', '+1-555-1035', 'syoung@email.com', '963 Laurel Street, Seattle, WA 98118',
 '{"street": "963 Laurel Street", "city": "Seattle", "state": "WA", "zip": "98118"}',
 '{"name": "Kevin Young", "phone": "+1-555-1036", "relationship": "Husband"}',
 'staff-001-004', '2021-07-30',
 '["Requires warm environment"]', '[]', '[]', '[]',
 true, '2026-02-02', 'active', '2021-07-30 15:10:00'),

-- Patient 19
('pat-001-019', 'clinic-001', 'Bear', 'Dog', 'Bernese Mountain Dog', '2020-06-04', '5 years', 'Male', '42', 'kg',
 'Tri-color', 'MC283746519', true, 'William King', '+1-555-1037', 'wking@email.com', '147 Pecan Avenue, Seattle, WA 98119',
 '{"street": "147 Pecan Avenue", "city": "Seattle", "state": "WA", "zip": "98119"}',
 '{"name": "Elizabeth King", "phone": "+1-555-1038", "relationship": "Wife"}',
 'staff-001-001', '2020-09-20',
 '[]', '[]', '[]', '[]',
 true, '2026-01-15', 'active', '2020-09-20 09:30:00'),

-- Patient 20
('pat-001-020', 'clinic-001', 'Whiskers', 'Cat', 'Domestic Shorthair', '2019-04-22', '6 years', 'Male', '5.5', 'kg',
 'Orange Tabby', 'MC374651928', true, 'Michelle Scott', '+1-555-1039', 'mscott@email.com', '852 Chestnut Road, Seattle, WA 98120',
 '{"street": "852 Chestnut Road", "city": "Seattle", "state": "WA", "zip": "98120"}',
 '{"name": "Steven Scott", "phone": "+1-555-1040", "relationship": "Husband"}',
 'staff-001-004', '2019-07-15',
 '[]', '[]', '["FIV positive"]', '[]',
 true, '2026-01-30', 'active', '2019-07-15 12:30:00');

-- Verification Query
SELECT 'Step 2 Complete: ' || COUNT(*) || ' patients inserted' FROM patients WHERE clinic_id = 'clinic-001';
