-- Read-only post-migration checks for princeac1_crm.
-- Run only after the backup and migration have been reviewed.
-- Compare each count with the pre-migration baseline; the dump counts are lower bounds,
-- because a live production database may legitimately contain newer records.

USE `princeac1_crm`;

SELECT 'admins' AS table_name, COUNT(*) AS rows_present, 5 AS dump_rows_min FROM admins
UNION ALL SELECT 'attendance', COUNT(*), 6 FROM attendance
UNION ALL SELECT 'booking_services', COUNT(*), 27 FROM booking_services
UNION ALL SELECT 'bookings', COUNT(*), 19 FROM bookings
UNION ALL SELECT 'contact_messages', COUNT(*), 4 FROM contact_messages
UNION ALL SELECT 'inventory_items', COUNT(*), 9 FROM inventory_items
UNION ALL SELECT 'invoice_items', COUNT(*), 7 FROM invoice_items
UNION ALL SELECT 'invoices', COUNT(*), 2 FROM invoices
UNION ALL SELECT 'lead_status_history', COUNT(*), 61 FROM lead_status_history
UNION ALL SELECT 'leads', COUNT(*), 23 FROM leads
UNION ALL SELECT 'payments', COUNT(*), 1 FROM payments
UNION ALL SELECT 'products', COUNT(*), 8 FROM products
UNION ALL SELECT 'purchase_items', COUNT(*), 3 FROM purchase_items
UNION ALL SELECT 'purchases', COUNT(*), 2 FROM purchases
UNION ALL SELECT 'salary_slips', COUNT(*), 4 FROM salary_slips
UNION ALL SELECT 'services', COUNT(*), 4 FROM services
UNION ALL SELECT 'stock_logs', COUNT(*), 3 FROM stock_logs
UNION ALL SELECT 'suppliers', COUNT(*), 1 FROM suppliers
UNION ALL SELECT 'technicians', COUNT(*), 3 FROM technicians
UNION ALL SELECT 'users', COUNT(*), 14 FROM users
UNION ALL SELECT 'visits', COUNT(*), 4 FROM visits
ORDER BY table_name;

-- Relationship integrity checks: every result should be zero.
SELECT 'booking_services without booking' AS check_name, COUNT(*) AS failures
FROM booking_services bs LEFT JOIN bookings b ON b.id = bs.booking_id WHERE b.id IS NULL
UNION ALL
SELECT 'booking_services without service', COUNT(*)
FROM booking_services bs LEFT JOIN services s ON s.id = bs.service_id WHERE s.id IS NULL
UNION ALL
SELECT 'lead history without lead', COUNT(*)
FROM lead_status_history h LEFT JOIN leads l ON l.id = h.lead_id WHERE l.id IS NULL
UNION ALL
SELECT 'invoice items without invoice', COUNT(*)
FROM invoice_items ii LEFT JOIN invoices i ON i.id = ii.invoice_id WHERE i.id IS NULL
UNION ALL
SELECT 'payments without invoice', COUNT(*)
FROM payments p LEFT JOIN invoices i ON i.id = p.invoice_id WHERE i.id IS NULL
UNION ALL
SELECT 'purchase items without purchase', COUNT(*)
FROM purchase_items pi LEFT JOIN purchases p ON p.id = pi.purchase_id WHERE p.id IS NULL
UNION ALL
SELECT 'purchases without supplier', COUNT(*)
FROM purchases p LEFT JOIN suppliers s ON s.id = p.supplier_id WHERE s.id IS NULL;

-- Confirm required additive columns are present. Expected result: present for every row.
SELECT required.table_name, required.column_name,
       IF(actual.COLUMN_NAME IS NULL, 'MISSING', 'present') AS migration_status
FROM (
    SELECT 'admins' AS table_name, 'base_salary' AS column_name
    UNION ALL SELECT 'admins', 'designation'
    UNION ALL SELECT 'admins', 'phone'
    UNION ALL SELECT 'attendance', 'overtime_hours'
    UNION ALL SELECT 'attendance', 'notes'
    UNION ALL SELECT 'inventory_items', 'purchase_price'
    UNION ALL SELECT 'inventory_items', 'selling_price'
    UNION ALL SELECT 'invoices', 'customer_phone'
    UNION ALL SELECT 'invoices', 'discount_amount'
    UNION ALL SELECT 'salary_slips', 'slip_number'
    UNION ALL SELECT 'salary_slips', 'bonus'
    UNION ALL SELECT 'salary_slips', 'advance_deduction'
    UNION ALL SELECT 'salary_slips', 'gross_salary'
    UNION ALL SELECT 'salary_slips', 'amount_paid'
    UNION ALL SELECT 'salary_slips', 'amount_due'
    UNION ALL SELECT 'salary_slips', 'payment_status'
    UNION ALL SELECT 'salary_slips', 'payment_date'
    UNION ALL SELECT 'salary_slips', 'payment_method'
    UNION ALL SELECT 'salary_slips', 'notes'
    UNION ALL SELECT 'salary_slips', 'days_half'
    UNION ALL SELECT 'salary_slips', 'overtime_hours'
    UNION ALL SELECT 'salary_slips', 'overtime_pay'
    UNION ALL SELECT 'users', 'firebase_uid'
    UNION ALL SELECT 'users', 'avatar'
) required
LEFT JOIN information_schema.COLUMNS actual
  ON actual.TABLE_SCHEMA = DATABASE()
 AND actual.TABLE_NAME = required.table_name
 AND actual.COLUMN_NAME = required.column_name
ORDER BY required.table_name, required.column_name;
