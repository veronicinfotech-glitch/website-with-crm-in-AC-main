# Prince AC production migration and deployment report

## Status

**Prepared for review; not applied to any database. Not yet production-ready.**

The local XAMPP PHP CLI was available for PHP syntax and isolated JWT checks. A MariaDB/MySQL client and a project backend test suite were not available. No database connection was made. Frontend build/lint and PHP syntax checks were run locally; database migration, API integration, and product CRUD remain unverified on a real MilesWeb-compatible server.

The target database configured in the examples is `princeac1_crm`. The examples use `princeac.in`, carried forward from the earlier deployment discussion; change the domain values if the production hostname is different.

## Audit scope and results

The audit covered all backend PHP models/controllers/routes/middleware/configuration, the React product-management flow and API service, `Backend/database/schema.sql`, the existing migration, and all 21 tables/data statements in `prince_ac.sql`.

The application uses these 21 tables and columns:

| Table | Application columns |
|---|---|
| `users` | `id`, `user_name`, `full_name`, `email_address`, `firebase_uid`, `avatar`, `phone_number`, `password_hash`, `is_active`, `reset_token`, `reset_token_expires_at`, `created_at`, `updated_at` |
| `admins` | `id`, `full_name`, `email_address`, `phone_number`, `phone`, `password_hash`, `role`, `is_active`, `reset_token`, `reset_token_expires_at`, `designation`, `base_salary` |
| `technicians` | `id`, `admin_id`, `specialization`, `is_available`, `current_status` |
| `services` | `id`, `name`, `description`, `icon_key`, `is_active` |
| `bookings` | `id`, `user_id`, `full_name`, `email_address`, `phone_number`, `service_location_address`, `dispatch_mode`, `preferred_time_slot`, `select_date`, `select_time_slot`, `message_requirements`, `booking_status`, `created_at` |
| `booking_services` | `id`, `booking_id`, `service_id` |
| `contact_messages` | `id`, `full_name`, `email_address`, `phone_number`, `inquiry_topic`, `message_requirements`, `is_read`, `created_at` |
| `leads` | `id`, `booking_id`, `contact_message_id`, `customer_name`, `phone_number`, `email_address`, `source`, `service_type`, `status`, `assigned_to`, `follow_up_due`, `notes`, `created_by`, `created_at`, `updated_at` |
| `lead_status_history` | `id`, `lead_id`, `status`, `changed_by`, `changed_at` |
| `visits` | `id`, `booking_id`, `lead_id`, `technician_id`, `visit_date`, `visit_time_slot`, `visit_status`, `address`, `notes`, `created_at`, `updated_at` |
| `invoices` | `id`, `invoice_number`, `booking_id`, `user_id`, `customer_name`, `customer_phone`, `customer_gstin`, `billing_address`, `customer_state`, `company_state`, `subtotal`, `cgst_amount`, `sgst_amount`, `igst_amount`, `discount_amount`, `total_amount`, `amount_paid`, `amount_due`, `payment_status`, `invoice_date`, `due_date`, `created_by`, `created_at`, `updated_at` |
| `invoice_items` | `id`, `invoice_id`, `product_code`, `item_description`, `quantity`, `unit_price`, `gst_rate`, `line_total` |
| `payments` | `id`, `invoice_id`, `amount`, `payment_method`, `payment_reference`, `payment_date`, `recorded_by` |
| `inventory_items` | `id`, `product_code`, `item_name`, `item_category`, `unit`, `current_stock`, `low_stock_threshold`, `unit_price`, `purchase_price`, `selling_price`, `created_at`, `updated_at` |
| `stock_logs` | `id`, `item_id`, `change_type`, `quantity`, `reason`, `recorded_by`, `created_at` |
| `attendance` | `id`, `admin_id`, `attendance_date`, `status`, `check_in_time`, `check_out_time`, `overtime_hours`, `notes`, `marked_by`, `created_at` |
| `salary_slips` | `id`, `slip_number`, `admin_id`, `slip_month`, `slip_year`, `basic_salary`, `allowances`, `bonus`, `deductions`, `advance_deduction`, `gross_salary`, `net_pay`, `days_present`, `days_absent`, `days_half`, `amount_paid`, `amount_due`, `payment_status`, `payment_method`, `payment_date`, `notes`, `overtime_hours`, `overtime_pay`, `generated_by`, `created_at` |
| `suppliers` | `id`, `supplier_name`, `phone`, `email`, `company_name`, `gstin`, `address`, `created_at`, `updated_at` |
| `purchases` | `id`, `purchase_number`, `supplier_id`, `total_amount`, `amount_paid`, `amount_due`, `payment_status`, `payment_method`, `notes`, `purchase_date`, `created_by`, `created_at`, `updated_at` |
| `purchase_items` | `id`, `purchase_id`, `item_id`, `product_code`, `item_name`, `category`, `quantity`, `unit`, `purchase_price`, `selling_price`, `min_stock_level`, `total_cost`, `created_at` |
| `products` | `id`, `product_code`, `name`, `category`, `badge`, `rating`, `reviews_count`, `image`, `pdf`, `price`, `mrp`, `discount`, `theme_bg`, `specs`, `features`, `description`, `is_active`, `created_at`, `updated_at` |

Relationship requirements are: users→bookings; bookings/services→booking_services; bookings/contact messages/admins→leads; leads/admins→lead history; bookings/leads/admins→visits; bookings/users/admins→invoices; invoices→invoice_items/payments; inventory/admins→stock logs; admins→attendance/salary slips/technicians; suppliers→purchases→purchase_items. Product rows have no relational foreign key in the current schema.

### Schema drift found

`Backend/database/schema.sql` creates 18 tables and contains a non-idempotent service seed. It is not the production migration and does not match the current application or full data dump. The supplied dump has all 21 tables and more current columns.

The production migration adds:

- `users`: `firebase_uid`, `avatar`, and unique index `uq_users_firebase_uid` if missing.
- `admins`: `base_salary`, `designation`, `phone`.
- `attendance`: `overtime_hours`, `notes`.
- `inventory_items`: `purchase_price`, `selling_price`.
- `invoices`: `customer_phone`, `discount_amount`.
- `salary_slips`: `slip_number`, `bonus`, `advance_deduction`, `gross_salary`, `amount_paid`, `amount_due`, `payment_status`, `payment_date`, `payment_method`, `notes`, `days_half`, `overtime_hours`, `overtime_pay`.
- Missing tables, if absent: `suppliers`, `purchases`, `purchase_items`.
- `stock_logs.change_type`: widens the checked-in two-value enum (`stock_in`, `stock_out`) to the application/dump values (`stock_in`, `stock_out`, `purchase_in`, `job_used`).

No existing primary key, foreign key, enum other than the stated stock-log widening, or existing column type is rewritten. New purchasing tables retain their IDs/relationships and use the dump's foreign keys. `ADD COLUMN IF NOT EXISTS` / `CREATE TABLE IF NOT EXISTS` make the documented upgrade repeatable on the MariaDB 10.4.28 dump baseline; review the installed MilesWeb version before executing.

The unique Firebase UID index can fail if the target already contains duplicate non-null Firebase UIDs. Stop and resolve duplicates manually; the migration does not delete or merge accounts.

## Business data preservation and import boundary

`migration_production.sql` contains **DDL only** and does not insert, update, delete, reseed, or replace business rows. Thus it preserves rows already in `princeac1_crm`, password hashes, IDs, and relationships.

The SQL dump contains these row counts, which are minimum expected baseline counts if all dump records have already been loaded:

| Table | Dump rows | Table | Dump rows | Table | Dump rows |
|---|---:|---|---:|---|---:|
| admins | 5 | attendance | 6 | booking_services | 27 |
| bookings | 19 | contact_messages | 4 | inventory_items | 9 |
| invoice_items | 7 | invoices | 2 | lead_status_history | 61 |
| leads | 23 | payments | 1 | products | 8 |
| purchase_items | 3 | purchases | 2 | salary_slips | 4 |
| services | 4 | stock_logs | 3 | suppliers | 1 |
| technicians | 3 | users | 14 | visits | 4 |

**Important blocker:** the migration does not import the records from `prince_ac.sql`. The dump contains `DROP TABLE IF EXISTS` statements and must never be run against a populated production database. Before deployment, verify that `princeac1_crm` already contains every source record, or perform a separately reviewed, conflict-aware data merge on a staging copy. If IDs/natural keys conflict with different data, stop for a manual mapping decision; do not use `INSERT IGNORE`, `REPLACE`, seed scripts, or upserts that can silently discard/overwrite rows. `tests/production_migration_verification.sql` checks row-count floors and selected relationships, but counts alone do not prove every row is identical; compare primary-key records and key relationships against a source restore as part of staging.

## Product catalogue behavior

Existing API routes and tables are retained. Public reads remain `GET /api/products/list?active_only=1`; CRM reads use `GET /api/products/list`; authenticated mutations use `POST /api/products/create`, `/update`, `/delete`, and `/upload-media`.

- The product UI now includes visibility status and an activate/deactivate control.
- The existing remove action now deactivates (`is_active=0`) instead of deleting the product row. IDs, metadata, and media references remain available for reactivation.
- Product fields are validated on the server, including required name/category, string lengths, finite non-negative numbers, rating bounds, status, theme, specifications, features, and media references.
- Uploads require an `admin` or `office_staff` bearer token, permit only JPEG/PNG/WebP/GIF images (5 MiB maximum) and PDF brochures (20 MiB maximum), verify MIME/content, reject SVG, and use collision-resistant filenames. PHP `upload_max_filesize` and `post_max_size` on MilesWeb must be configured to allow the 20 MiB PDF limit plus multipart overhead.
- Media URLs resolve from the configured API origin, not `localhost`.
- Uploaded old files are intentionally not deleted when a product is edited/deactivated; they may be shared or referenced by existing rows.

## Additional production fixes from the audit

- `/api/auth/registered-users` now requires `admin` or `office_staff` authorization.
- JWT validation now rejects unsupported algorithms, invalid signatures/encoding, wrong issuer, and tokens without a future expiry.
- Custom report dates are checked as real `YYYY-MM-DD` calendar dates before entering SQL; repeated PDO named search placeholders are now distinct for native MySQL prepares.
- Business-summary completed-job counts now come from bookings with `booking_status='completed'`, not invalid lead enum values.

## Production environment examples

- [Backend/.env.example](./Backend/.env.example) contains server-only database/JWT settings. Copy it to the private application root `.env` located two directory levels above `Backend/config`; do not put it under `public_html`.
- [.env.production.example](./.env.production.example) contains frontend build-time `VITE_*` values only. These are embedded in browser code; never add DB credentials or JWT secrets to it.
- The root `.env` and `.env.*` files are ignored by Git, while the example files remain trackable.

Generate a unique 32-byte-or-longer JWT secret, set the real MilesWeb DB host/name/user/password in the private `.env`, and set the frontend API URL before building. The database user should have access only to `princeac1_crm`.

## Backup, migration, and rollback procedure

1. **Stage first.** Create a staging copy of the MilesWeb database and backend media uploads. Do not run the dump or migration on production during initial verification.
2. **Verify data.** Export/read the staging database and compare every table, primary key, customer/admin password hash, booking/service relation, lead history, contact message, invoice/item/payment, product, and other row against the agreed source. Resolve ID or unique-key conflicts manually.
3. **Back up production.** Put the app into maintenance/read-only mode; export the entire database including routines/triggers if present. Also copy `Backend/uploads/`. Store backup outside web root and confirm it can be restored into a separate database.
4. **Preflight `stock_logs`.** Run:
   ```sql
   SHOW CREATE TABLE princeac1_crm.stock_logs;
   SELECT change_type, COUNT(*) FROM princeac1_crm.stock_logs GROUP BY change_type;
   ```
   Proceed with the enum widening only if the existing column is the documented legacy enum or already has exactly the four target values, and every stored value is one of those four. Stop if there is another enum definition/value.
5. **Check account-key uniqueness.** Run:
   ```sql
   SELECT firebase_uid, COUNT(*) FROM princeac1_crm.users
   WHERE firebase_uid IS NOT NULL GROUP BY firebase_uid HAVING COUNT(*) > 1;
   ```
   The result must be empty before adding the unique index.
6. Apply `migration_production.sql` to **staging** with a MariaDB 10.4+ client and save the full output. It is additive/idempotent DDL but MariaDB DDL auto-commits; do not assume transaction rollback.
7. Run `tests/production_migration_verification.sql`, compare every count with the pre-migration baseline (no decreases), require zero relationship failures, and verify all required columns are present.
8. Run the API/UI test plan below on staging. If successful, schedule a production maintenance window, take a new backup, repeat preflight, apply the same migration, verify, deploy code/config, and reopen writes.

**Rollback:** Prefer roll-forward for an additive migration. If rollback is necessary before reopening writes, restore the full pre-migration database backup to a separate database, verify it, point the app back to it, and restore the matching media snapshot. Do not issue reverse `ALTER ... DROP COLUMN` statements: new code or intervening writes may have populated those columns. If production writes have resumed, restoring the old backup would discard those new records; stop and plan a forward repair instead.

## Staging verification plan (not run here)

Run against a private staging copy with the production code and non-production test accounts:

1. **Existing data:** run the SQL verification file; compare pre/post table row counts exactly; verify every source ID and representative password hash still exists; inspect foreign-key relationships and `SHOW CREATE TABLE`.
2. **Admin/customer login:** test an existing administrator and an existing customer using their valid credentials; confirm wrong passwords fail and an unauthorized request to `/api/auth/registered-users` is rejected. Do not use the bundled default admin password on a public site.
3. **Booking:** authenticate as an existing staging customer, submit a test booking with selected service IDs, then verify the booking, `booking_services`, and generated lead rows/IDs relate correctly. Cancel/mark the test booking rather than deleting historical rows.
4. **Invoices:** list existing invoices and line items before/after; create a staging invoice/payment, verify totals and `payments.invoice_id`, and confirm no existing invoice/payment IDs or hashes changed.
5. **Product catalogue:** as an admin, search existing products, edit a test product's title/category/price/description/specs, upload a valid image and PDF, verify live public display and production-style media URLs, deactivate it and confirm it disappears publicly while remaining in CRM, then reactivate it. Verify unauthorized users and technician role cannot mutate products. Reject oversized files, mismatched MIME/extensions, SVG, invalid numbers, and invalid media URLs.
6. **Repeatability:** apply the migration a second time to the restored staging copy; expect no duplicate rows or schema errors. Do not run this against live until staged and reviewed.

No PHPUnit or automated backend integration suite is configured in this workspace, and no MariaDB client was available. The SQL verification file is prepared but has **not** been executed.

Local checks performed: `npm run build` succeeded (Vite emitted its existing large-chunk warning); `npm run lint` completed with existing unused-variable/hooks warnings; `php -l` passed for the changed PHP files; and an isolated JWT valid-token/tampered-token check passed. Static checks confirmed the migration has no row-level DML or destructive DDL. The production migration and SQL verification queries were not run.

## Remaining deployment blockers

- MilesWeb's actual MariaDB version, current target schema/data, duplicate UIDs, and `stock_logs.change_type` definition are unknown until inspected in staging.
- The production target must be confirmed to contain all `prince_ac.sql` rows (or receive a separately reviewed data merge); the additive schema migration alone does not import them.
- Existing Firebase configuration values need to correspond to the intended Firebase project, and `princeac.in` must be added as an authorized Firebase domain if Google login is used.
- End-to-end PHP syntax, auth, booking, invoice, and product CRUD/upload tests must pass on staging before production is declared ready.
