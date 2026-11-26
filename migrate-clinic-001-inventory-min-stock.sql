ALTER TABLE inventory_items
  ADD COLUMN IF NOT EXISTS min_stock INTEGER DEFAULT 0;

UPDATE inventory_items
SET min_stock = 0
WHERE min_stock IS NULL;
