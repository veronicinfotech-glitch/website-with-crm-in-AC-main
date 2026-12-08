-- Prince AC production schema upgrade
-- Target: an existing MariaDB database named princeac1_crm.
-- Compatible target baseline: MariaDB 10.4+ (the supplied dump is MariaDB 10.4.28).
--
-- SAFETY:
--   * This file performs DDL only. It does not import, insert, update, or delete business rows.
--   * Back up the complete target database before running this migration.
--   * Never import prince_ac.sql directly into an existing database: that dump contains
--     DROP TABLE statements and would destroy the target tables and their data.
--   * Check SHOW CREATE TABLE stock_logs before applying. The enum expansion below is
--     safe for the tracked schema.sql/dump values only; stop if production has other enum
--     values or a different change_type definition and resolve it manually first.
--
-- Run using a MariaDB client with the target database selected. Keep a copy of the output.

USE `princeac1_crm`;
SET NAMES utf8mb4;

-- The tracked legacy schema.sql does not include supplier purchasing tables.
-- IF NOT EXISTS preserves any already-deployed tables and their rows.
CREATE TABLE IF NOT EXISTS `suppliers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `supplier_name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `company_name` varchar(150) DEFAULT NULL,
  `gstin` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `purchases` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `purchase_number` varchar(50) NOT NULL,
  `supplier_id` int(11) NOT NULL,
  `total_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `amount_paid` decimal(12,2) NOT NULL DEFAULT 0.00,
  `amount_due` decimal(12,2) NOT NULL DEFAULT 0.00,
  `payment_status` enum('paid','pending','partially_paid') NOT NULL DEFAULT 'pending',
  `payment_method` varchar(50) DEFAULT 'bank_transfer',
  `notes` text DEFAULT NULL,
  `purchase_date` date NOT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `purchase_number` (`purchase_number`),
  KEY `supplier_id` (`supplier_id`),
  CONSTRAINT `purchases_ibfk_1` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `purchase_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `purchase_id` int(11) NOT NULL,
  `item_id` int(11) DEFAULT NULL,
  `product_code` varchar(100) DEFAULT NULL,
  `item_name` varchar(150) NOT NULL,
  `category` varchar(100) DEFAULT 'Spare Parts',
  `quantity` decimal(10,2) NOT NULL DEFAULT 1.00,
  `unit` varchar(30) DEFAULT 'pcs',
  `purchase_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `selling_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `min_stock_level` decimal(10,2) NOT NULL DEFAULT 5.00,
  `total_cost` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `purchase_id` (`purchase_id`),
  CONSTRAINT `purchase_items_ibfk_1` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Additive columns required by the current PHP models/controllers.
-- Defaults/nullability allow existing rows to remain unchanged.
ALTER TABLE `users`
  ADD COLUMN IF NOT EXISTS `firebase_uid` varchar(128) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `avatar` varchar(2048) DEFAULT NULL,
  ADD UNIQUE INDEX IF NOT EXISTS `uq_users_firebase_uid` (`firebase_uid`);

ALTER TABLE `admins`
  ADD COLUMN IF NOT EXISTS `base_salary` decimal(12,2) DEFAULT 25000.00,
  ADD COLUMN IF NOT EXISTS `designation` varchar(100) DEFAULT 'Staff Member',
  ADD COLUMN IF NOT EXISTS `phone` varchar(30) DEFAULT NULL;

ALTER TABLE `attendance`
  ADD COLUMN IF NOT EXISTS `overtime_hours` decimal(5,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `notes` text DEFAULT NULL;

ALTER TABLE `inventory_items`
  ADD COLUMN IF NOT EXISTS `purchase_price` decimal(12,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `selling_price` decimal(12,2) DEFAULT 0.00;

ALTER TABLE `invoices`
  ADD COLUMN IF NOT EXISTS `customer_phone` varchar(20) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `discount_amount` decimal(12,2) DEFAULT 0.00;

ALTER TABLE `salary_slips`
  ADD COLUMN IF NOT EXISTS `slip_number` varchar(50) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `bonus` decimal(12,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `advance_deduction` decimal(12,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `gross_salary` decimal(12,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `amount_paid` decimal(12,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `amount_due` decimal(12,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `payment_status` enum('paid','pending','partially_paid') DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS `payment_date` date DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `payment_method` varchar(50) DEFAULT 'bank_transfer',
  ADD COLUMN IF NOT EXISTS `notes` text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `days_half` int(11) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `overtime_hours` decimal(5,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `overtime_pay` decimal(12,2) DEFAULT 0.00;

-- The current inventory purchase workflow writes purchase_in and job_used values.
-- This widens the exact two-value legacy schema.sql enum without changing old values.
-- Review the preflight query in DEPLOYMENT_MIGRATION_REPORT.md before running this.
ALTER TABLE `stock_logs`
  MODIFY COLUMN `change_type` enum('stock_in','stock_out','purchase_in','job_used') NOT NULL;

-- No seed rows are inserted here. The original service/admin seed scripts are intentionally
-- excluded to prevent duplicates or replacement of existing identities and relationships.
