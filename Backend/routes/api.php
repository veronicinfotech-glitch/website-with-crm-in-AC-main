<?php
/**
 * API Routes — Prince AC CRM & ERP System
 * All routes are prefixed with /api by index.php
 */

require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/AdminController.php';
require_once __DIR__ . '/../controllers/NotificationController.php';
require_once __DIR__ . '/../controllers/BookingController.php';
require_once __DIR__ . '/../controllers/ContactController.php';
require_once __DIR__ . '/../controllers/ServiceController.php';
require_once __DIR__ . '/../controllers/LeadController.php';
require_once __DIR__ . '/../controllers/DashboardController.php';
require_once __DIR__ . '/../controllers/TechnicianController.php';
require_once __DIR__ . '/../controllers/ScheduleController.php';
require_once __DIR__ . '/../controllers/BillingController.php';
require_once __DIR__ . '/../controllers/InventoryController.php';
require_once __DIR__ . '/../controllers/StaffController.php';
require_once __DIR__ . '/../controllers/ReportsController.php';
require_once __DIR__ . '/../controllers/ProductController.php';

/**
 * Simple router: matches $method + $path against a list of routes.
 * $path here is already stripped of the /api prefix, e.g. "/auth/customer-login"
 */
function routeApiRequest(string $method, string $path): void
{
    $authController         = new AuthController();
    $adminController        = new AdminController();
    $notificationController = new NotificationController();
    $bookingController      = new BookingController();
    $contactController      = new ContactController();
    $serviceController      = new ServiceController();
    $leadController         = new LeadController();
    $dashboardController    = new DashboardController();
    $technicianController   = new TechnicianController();
    $scheduleController     = new ScheduleController();
    $billingController      = new BillingController();
    $inventoryController    = new InventoryController();
    $staffController        = new StaffController();
    $reportsController      = new ReportsController();
    $productController      = new ProductController();

    $routes = [
        'POST' => [
            // Authentication & Account Security
            '/auth/customer-signup'         => [$authController, 'customerSignup'],
            '/auth/customer-login'          => [$authController, 'customerLogin'],
            '/auth/google-login'            => [$authController, 'googleLogin'],
            '/auth/admin-login'             => [$authController, 'adminLogin'],
            '/auth/forgot-password'         => [$authController, 'forgotPassword'],
            '/auth/reset-password'          => [$authController, 'resetPassword'],
            '/auth/change-password'         => [$adminController, 'changePassword'],
            '/admin/change-password'        => [$adminController, 'changePassword'],
            '/admin/wipe-crm-data'          => [$adminController, 'wipeCrmData'],

            // Notifications
            '/notifications/mark-read'      => [$notificationController, 'markRead'],
            '/notifications/mark-all-read'  => [$notificationController, 'markAllRead'],

            // Bookings
            '/booking/create'               => [$bookingController, 'create'],
            '/booking/update'               => [$bookingController, 'update'],
            '/booking/delete'               => [$bookingController, 'delete'],

            // Inquiries & Leads
            '/contact/create'               => [$contactController, 'create'],
            '/leads/manual-create'          => [$leadController, 'manualCreate'],
            '/leads/update-status'          => [$leadController, 'updateStatus'],
            '/leads/update'                 => [$leadController, 'update'],
            '/leads/delete'                 => [$leadController, 'delete'],
            '/leads/assign'                 => [$leadController, 'assign'],

            // Technicians & Visits
            '/technicians/create'           => [$technicianController, 'create'],
            '/technicians/update'           => [$technicianController, 'update'],
            '/technicians/delete'           => [$technicianController, 'delete'],
            '/technicians/assign'           => [$technicianController, 'assign'],
            '/technicians/set-availability' => [$technicianController, 'setAvailability'],
            '/schedule/update-status'       => [$scheduleController, 'updateStatus'],
            '/schedule/update-visit'        => [$scheduleController, 'updateVisit'],
            '/schedule/delete-visit'        => [$scheduleController, 'deleteVisit'],

            // Billing & ERP Invoices
            '/billing/create-invoice'       => [$billingController, 'createInvoice'],
            '/billing/update-invoice'       => [$billingController, 'updateInvoice'],
            '/billing/delete-invoice'       => [$billingController, 'deleteInvoice'],
            '/billing/record-payment'       => [$billingController, 'recordPayment'],

            // Inventory & Spare Parts
            '/inventory/add-item'           => [$inventoryController, 'addItem'],
            '/inventory/update-item'        => [$inventoryController, 'updateItem'],
            '/inventory/delete-item'        => [$inventoryController, 'deleteItem'],
            '/inventory/stock-in'           => [$inventoryController, 'stockIn'],
            '/inventory/stock-out'          => [$inventoryController, 'stockOut'],
            '/inventory/create-supplier'    => [$inventoryController, 'createSupplier'],
            '/inventory/update-supplier'    => [$inventoryController, 'updateSupplier'],
            '/inventory/delete-supplier'    => [$inventoryController, 'deleteSupplier'],
            '/inventory/create-purchase'    => [$inventoryController, 'createPurchase'],
            '/inventory/delete-purchase'    => [$inventoryController, 'deletePurchase'],

            // Staff & HR
            '/staff/mark-attendance'        => [$staffController, 'markAttendance'],
            '/staff/generate-salary-slip'   => [$staffController, 'generateSalarySlip'],
            '/staff/add-employee'           => [$staffController, 'addEmployee'],
            '/staff/update-employee'        => [$staffController, 'updateEmployee'],
            '/staff/delete-employee'        => [$staffController, 'deleteEmployee'],
            '/staff/delete-salary-slip'     => [$staffController, 'deleteSalarySlip'],
            '/staff/record-payment'         => [$staffController, 'recordPayment'],

            // Products (Independent catalog)
            '/products/create'              => [$productController, 'create'],
            '/products/update'              => [$productController, 'update'],
            '/products/delete'              => [$productController, 'delete'],
            '/products/upload-media'        => [$productController, 'uploadMedia'],
        ],
        'GET' => [
            '/auth/verify-token'          => [$authController, 'verifyToken'],
            '/auth/registered-users'      => [$authController, 'listRegisteredUsers'],
            '/notifications/list'         => [$notificationController, 'list'],
            '/booking/my-bookings'        => [$bookingController, 'myBookings'],
            '/booking/list-all'           => [$bookingController, 'listAll'],
            '/services/list'              => [$serviceController, 'list'],
            '/products/list'              => [$productController, 'list'],
            '/products/detail'            => [$productController, 'detail'],
            '/leads/list'                 => [$leadController, 'list'],
            '/leads/pipeline'             => [$leadController, 'pipeline'],
            '/leads/history'             => [$leadController, 'history'],
            '/dashboard/stats'           => [$dashboardController, 'stats'],
            '/technicians/list'           => [$technicianController, 'list'],
            '/schedule/today'             => [$scheduleController, 'today'],
            '/schedule/calendar'         => [$scheduleController, 'calendar'],
            '/billing/invoice'            => [$billingController, 'getInvoice'],
            '/billing/list-invoices'     => [$billingController, 'listInvoices'],
            '/inventory/list'             => [$inventoryController, 'list'],
            '/inventory/low-stock'       => [$inventoryController, 'lowStock'],
            '/inventory/stock-logs'     => [$inventoryController, 'stockLogs'],
            '/inventory/list-suppliers'   => [$inventoryController, 'listSuppliers'],
            '/inventory/list-purchases'   => [$inventoryController, 'listPurchases'],
            '/staff/attendance-summary'  => [$staffController, 'attendanceSummary'],
            '/staff/salary-slips'       => [$staffController, 'listSalarySlips'],
            '/staff/list-employees'      => [$staffController, 'listEmployees'],
            '/reports/client-report'     => [$reportsController, 'clientReport'],
            '/reports/leads-report'      => [$reportsController, 'leadsReport'],
            '/reports/inventory-report'  => [$reportsController, 'inventoryReport'],
            '/reports/payments-report'   => [$reportsController, 'paymentsReport'],
            '/reports/business-summary'  => [$reportsController, 'businessSummary'],
        ],
    ];

    if (isset($routes[$method][$path])) {
        call_user_func($routes[$method][$path]);
        return;
    }

    Response::notFound("No route found for {$method} {$path}");
}

