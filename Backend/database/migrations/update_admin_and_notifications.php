<?php
/**
 * Migration: Create notifications table and update admin account credentials
 */

require_once __DIR__ . '/../../config/db.php';

try {
    $db = Database::getConnection();

    // 1. Create notifications table if not exists
    $sqlNotif = "CREATE TABLE IF NOT EXISTS `notifications` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `user_id` INT NULL,
        `title` VARCHAR(255) NOT NULL,
        `message` TEXT NOT NULL,
        `type` VARCHAR(50) DEFAULT 'lead',
        `reference_id` INT NULL,
        `link` VARCHAR(255) NULL,
        `is_read` TINYINT(1) NOT NULL DEFAULT 0,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX `idx_notif_read` (`is_read`),
        INDEX `idx_notif_created` (`created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    $db->exec($sqlNotif);
    echo "Notifications table verified/created successfully.\n";

    // 2. Identify Admin Account ID 1
    $adminStmt = $db->query("SELECT id, full_name, email_address, role FROM admins WHERE id = 1 LIMIT 1");
    $admin = $adminStmt->fetch();

    if ($admin) {
        $targetEmail = 'princeac2017@gmail.com';
        $targetPassword = 'Princeac' . '@' . '661998';
        $newHash = password_hash($targetPassword, PASSWORD_DEFAULT);

        // Check if any other admin has this email to avoid duplicate key error
        $checkStmt = $db->prepare("SELECT id FROM admins WHERE email_address = :email AND id != 1");
        $checkStmt->execute(['email' => $targetEmail]);
        if ($checkStmt->fetch()) {
            echo "Warning: Another account already uses {$targetEmail}\n";
        } else {
            $upStmt = $db->prepare("UPDATE admins SET email_address = :email, password_hash = :hash WHERE id = 1");
            $upStmt->execute([
                'email' => $targetEmail,
                'hash'  => $newHash
            ]);
            echo "Admin ID 1 email updated to {$targetEmail} and password hash updated successfully.\n";
        }
    } else {
        echo "Error: Admin ID 1 not found.\n";
    }

    // 3. Populate initial sample notifications from recent leads if notifications table is empty
    $countStmt = $db->query("SELECT COUNT(*) as cnt FROM notifications");
    $cnt = (int)$countStmt->fetch()['cnt'];
    if ($cnt === 0) {
        $leadStmt = $db->query("SELECT id, customer_name, service_type, created_at FROM leads ORDER BY id DESC LIMIT 5");
        $leads = $leadStmt->fetchAll();
        $insStmt = $db->prepare("INSERT INTO notifications (title, message, type, reference_id, link, is_read, created_at) VALUES (:title, :msg, :type, :ref, :link, 0, :created)");
        foreach ($leads as $l) {
            $insStmt->execute([
                'title'   => 'New Lead: ' . $l['customer_name'],
                'msg'     => 'Inquiry for ' . ($l['service_type'] ?: 'AC Service') . ' received.',
                'type'    => 'lead',
                'ref'     => $l['id'],
                'link'    => '/admin/leads',
                'created' => $l['created_at'] ?: date('Y-m-d H:i:s')
            ]);
        }
        echo "Initial notifications seeded from existing leads.\n";
    }

} catch (Exception $e) {
    echo "Migration failed: " . $e->getMessage() . "\n";
    exit(1);
}
