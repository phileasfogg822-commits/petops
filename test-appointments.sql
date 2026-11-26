-- Test query to check if appointments are being saved in the database
-- Run this against the clinic_001 database

SELECT 
    a.id,
    a.clinic_id,
    a.patient_id,
    a.scheduled_at,
    a.type,
    a.assigned_staff,
    a.status,
    a.notes,
    a.created_at,
    p.name as pet_name,
    p.owner as owner_name
FROM appointments a
LEFT JOIN patients p ON a.patient_id = p.id
WHERE a.clinic_id = 'clinic_001'
ORDER BY a.created_at DESC
LIMIT 20;

-- Count total appointments
SELECT COUNT(*) as total_appointments FROM appointments WHERE clinic_id = 'clinic_001';
