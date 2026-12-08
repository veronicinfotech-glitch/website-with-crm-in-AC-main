<?php
/**
 * AdminController — handles administrative operations:
 * 1. Account security & password change
 * 2. Secure Wipe CRM Data with 2-step verification (password + confirmation phrase)
 */

require_once __DIR__ . '/../models/Admin.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class AdminController
{
    /**
     * POST /api/auth/change-password or /api/admin/change-password
     * Requires authenticated user.
     * Validates current password, updates to secure hash.
     */
    public function changePassword(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);
        $adminId = (int)($payload['sub'] ?? 0);

        if ($adminId <= 0) {
            Response::error('Invalid user session', 401);
        }

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['current_password', 'new_password', 'confirm_password'])
                  ->minLength($data, 'new_password', 6);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        if ($data['new_password'] !== $data['confirm_password']) {
            Response::error('New password and confirmation do not match', 422);
        }

        $adminModel = new Admin();
        $admin = $adminModel->findById($adminId);

        if (!$admin) {
            Response::notFound('Administrator account not found');
        }

        if (!password_verify(trim($data['current_password']), $admin['password_hash'])) {
            Response::error('Current password is incorrect', 401);
        }

        $newHash = password_hash(trim($data['new_password']), PASSWORD_DEFAULT);
        $adminModel->updatePassword($adminId, $newHash);

        Response::success('Password updated successfully');
    }

    /**
     * POST /api/admin/wipe-crm-data
     * Strictly restricted to role: admin
     * Requires:
     *  - Current admin password (verified server-side with password_verify)
     *  - Exact confirmation string "WIPE CRM DATA"
     *
     * Protected tables (EXPLICIT ALLOWLIST):
     *  1. lead_status_history
     *  2. visits
     *  3. payments
     *  4. invoice_items
     *  5. invoices
     *  6. leads
     *  7. booking_services
     *  8. bookings
     *  9. contact_messages
     *  10. purchase_items
     *  11. purchases
     *  12. stock_logs
     *  13. attendance
     *  14. salary_slips
     *  15. notifications
     *
     * TABLES EXCLUDED AND NEVER WIPED:
     *  - products (and product images/media)
     *  - admins (and admin credentials)
     *  - services (master catalogue)
     *  - inventory_items (master items)
     *  - suppliers (master directory)
     *  - users (registered customers)
     */
    public function wipeCrmData(): void
    {
        $payload = AuthMiddleware::requireRole(['admin']);
        $adminId = (int)($payload['sub'] ?? 0);

        if ($adminId <= 0) {
            Response::error('Unauthorized access', 403);
        }

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($data['password'])) {
            Response::error('Administrator password is required to authorize CRM data wipe', 422);
        }

        if (empty($data['confirmation']) || trim($data['confirmation']) !== 'WIPE CRM DATA') {
            Response::error('Please type WIPE CRM DATA to confirm the operation', 422);
        }

        $adminModel = new Admin();
        $admin = $adminModel->findById($adminId);

        if (!$admin || $admin['role'] !== 'admin') {
            Response::error('Only authorized administrators can perform this operation', 403);
        }

        if (!password_verify(trim($data['password']), $admin['password_hash'])) {
            Response::error('Incorrect administrator password. Wipe aborted.', 401);
        }

        // Operational tables allowlist in safe foreign key deletion order
        $operationalTables = [
            'lead_status_history',
            'visits',
            'payments',
            'invoice_items',
            'invoices',
            'leads',
            'booking_services',
            'bookings',
            'contact_messages',
            'purchase_items',
            'purchases',
            'stock_logs',
            'attendance',
            'salary_slips',
            'notifications',
        ];

        $db = Database::getConnection();
        $db->beginTransaction();

        $summary = [];

        try {
            foreach ($operationalTables as $table) {
                // Count rows before wipe
                $countStmt = $db->query("SELECT COUNT(*) as cnt FROM `{$table}`");
                $count = (int)$countStmt->fetch()['cnt'];

                // Execute safe deletion without dropping table or structure
                $delStmt = $db->prepare("DELETE FROM `{$table}`");
                $delStmt->execute();

                $summary[$table] = $count;
            }

            $db->commit();

            // Log administrative action (no secrets logged)
            error_log("ADMIN WIPE CRM DATA: Admin ID {$adminId} ({$admin['email_address']}) successfully executed operational data wipe at " . date('Y-m-d H:i:s'));

            Response::success('Operational CRM data wiped successfully. Product catalog, images, administrator accounts, and master system settings remain intact.', [
                'summary'               => $summary,
                'products_preserved'    => true,
                'admin_preserved'       => true,
                'timestamp'             => date('Y-m-d H:i:s')
            ]);
        } catch (Exception $e) {
            $db->rollBack();
            error_log('CRM Data Wipe Failed: ' . $e->getMessage());
            Response::serverError('Failed to wipe CRM data: ' . $e->getMessage());
        }
    }
}
