UPDATE inventory_items
SET stock_qty = (floor(random() * 46) + 5)::int
WHERE clinic_id = 'clinic-001';
