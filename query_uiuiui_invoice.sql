-- Query Walk-In Invoice for Patient: uiuiui
-- Database: clinic_db_clinic_002

-- Main Invoice Table Record
\echo '=== WALKIN_INVOICES TABLE ==='
\echo ''
SELECT 
    id,
    ref,
    date,
    staff_id,
    subtotal,
    discount_percent,
    discount,
    tax_percent,
    tax,
    total,
    status as payment_status,
    payment_mode,
    paid_amount,
    balance_amount,
    notes,
    client_name,
    created_at
FROM walkin_invoices 
WHERE client_name = 'uiuiui'
ORDER BY created_at DESC;

\echo ''
\echo '=== WALKIN_INVOICE_ITEMS TABLE ==='
\echo ''
SELECT 
    i.id,
    i.invoice_id,
    i.inventory_item_id,
    i.description,
    i.category,
    i.quantity,
    i.unit_price,
    i.discount_percent,
    i.discount_amount,
    i.line_total
FROM walkin_invoice_items i
INNER JOIN walkin_invoices w ON i.invoice_id = w.id
WHERE w.client_name = 'uiuiui'
ORDER BY i.id;

\echo ''
\echo '=== SUMMARY ==='
SELECT 
    'Database: clinic_db_clinic_002' as info
UNION ALL
SELECT 
    'Patient Name: uiuiui' as info
UNION ALL
SELECT 
    'Tables Filled: walkin_invoices, walkin_invoice_items' as info;
