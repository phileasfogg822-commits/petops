SELECT 
    id,
    description,
    category,
    quantity,
    unit_price,
    discount_percent,
    discount_amount,
    line_total
FROM walkin_invoice_items 
WHERE invoice_id = '7c03e135-7f2b-4530-9cc7-a5e54500f187'
ORDER BY id;
