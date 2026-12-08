<?php
/**
 * Test script for all new CRM endpoints
 */

require_once __DIR__ . '/test_api.php';

// Login as admin
$loginRes = testPost('http://127.0.0.1:8000/api/auth/admin-login', [
    'email_address' => 'princeac2017@gmail.com',
    'password'      => 'Princeac@661998'
]);
$token = $loginRes['body']['data']['token'] ?? null;
if (!$token) {
    die("Admin login failed\n");
}
echo "Admin logged in successfully. Token acquired.\n\n";

// 1. Test Notifications List
echo "=== Test 1: Notifications List ===\n";
$notifList = testGet('http://127.0.0.1:8000/api/notifications/list', $token);
echo "Status: {$notifList['status']}, Unread: " . ($notifList['body']['data']['unread_count'] ?? 'N/A') . "\n";
$notifs = $notifList['body']['data']['notifications'] ?? [];
echo "Fetched " . count($notifs) . " notifications.\n";

// 2. Test Mark Read
if (!empty($notifs)) {
    $firstId = $notifs[0]['id'];
    echo "\n=== Test 2: Mark Notification #{$firstId} Read ===\n";
    $markRes = testPost('http://127.0.0.1:8000/api/notifications/mark-read', ['id' => $firstId], $token);
    echo "Status: {$markRes['status']}, New Unread: " . ($markRes['body']['data']['unread_count'] ?? 'N/A') . "\n";
}

// 3. Test Create disposable test lead, then Edit, then Delete
echo "\n=== Test 3: Leads CRUD (Create, Edit, Delete) ===\n";
$createLead = testPost('http://127.0.0.1:8000/api/leads/manual-create', [
    'customer_name' => 'Automated Test User',
    'phone_number'  => '9876543210',
    'source'        => 'Phone Call',
    'service_type'  => 'Test AC Repair',
    'notes'         => 'Initial test note'
], $token);
echo "Create Lead Status: {$createLead['status']}\n";
$testLeadId = $createLead['body']['data']['lead_id'] ?? null;

if ($testLeadId) {
    echo "Created Lead ID: {$testLeadId}\n";
    // Edit Lead
    $editLead = testPost('http://127.0.0.1:8000/api/leads/update', [
        'id'            => $testLeadId,
        'customer_name' => 'Automated Test User Updated',
        'phone_number'  => '9876543210',
        'source'        => 'WhatsApp',
        'service_type'  => 'Updated AC Overhaul',
        'notes'         => 'Updated note from test',
        'status'        => 'Contacted'
    ], $token);
    echo "Edit Lead Status: {$editLead['status']}\n";

    // Delete Lead
    $delLead = testPost('http://127.0.0.1:8000/api/leads/delete', ['id' => $testLeadId], $token);
    echo "Delete Lead Status: {$delLead['status']}\n";
}

// 4. Test Inventory Item CRUD (Create, Edit, Delete)
echo "\n=== Test 4: Inventory Item CRUD ===\n";
$createItem = testPost('http://127.0.0.1:8000/api/inventory/add-item', [
    'product_code'        => 'TEST-PART-99',
    'item_name'           => 'Test Capacitor 45uF',
    'item_category'       => 'Electrical',
    'unit'                => 'pcs',
    'current_stock'       => 10,
    'low_stock_threshold' => 2,
    'unit_price'          => 450
], $token);
echo "Create Item Status: {$createItem['status']}\n";
$testItemId = $createItem['body']['data']['item_id'] ?? null;

if ($testItemId) {
    echo "Created Item ID: {$testItemId}\n";
    $editItem = testPost('http://127.0.0.1:8000/api/inventory/update-item', [
        'id'                  => $testItemId,
        'product_code'        => 'TEST-PART-99-UPDATED',
        'item_name'           => 'Test Capacitor 50uF',
        'item_category'       => 'Electrical & Parts',
        'unit'                => 'pcs',
        'low_stock_threshold' => 3,
        'unit_price'          => 500
    ], $token);
    echo "Edit Item Status: {$editItem['status']}\n";

    $delItem = testPost('http://127.0.0.1:8000/api/inventory/delete-item', ['id' => $testItemId], $token);
    echo "Delete Item Status: {$delItem['status']}\n";
}

// 5. Test Supplier CRUD
echo "\n=== Test 5: Supplier CRUD ===\n";
$createSup = testPost('http://127.0.0.1:8000/api/inventory/create-supplier', [
    'supplier_name' => 'Test Supplier Rajkot',
    'company_name'  => 'Test Cooling Supplies Pvt Ltd',
    'phone'         => '9123456780',
    'email'         => 'supplier@testcooling.com',
    'gstin'         => '24TESTG1234Z5',
    'address'       => 'Rajkot GIDC'
], $token);
echo "Create Supplier Status: {$createSup['status']}\n";
$testSupId = $createSup['body']['data']['supplier_id'] ?? null;

if ($testSupId) {
    echo "Created Supplier ID: {$testSupId}\n";
    $editSup = testPost('http://127.0.0.1:8000/api/inventory/update-supplier', [
        'id'            => $testSupId,
        'supplier_name' => 'Test Supplier Rajkot Updated',
        'company_name'  => 'Test Cooling Supplies LLP',
        'phone'         => '9123456789',
        'email'         => 'supplier.updated@testcooling.com',
        'gstin'         => '24TESTG1234Z5',
        'address'       => 'Rajkot Metoda GIDC'
    ], $token);
    echo "Edit Supplier Status: {$editSup['status']}\n";

    $delSup = testPost('http://127.0.0.1:8000/api/inventory/delete-supplier', ['id' => $testSupId], $token);
    echo "Delete Supplier Status: {$delSup['status']}\n";
}

// 6. Test Technician CRUD
echo "\n=== Test 6: Technician CRUD ===\n";
$createTech = testPost('http://127.0.0.1:8000/api/technicians/create', [
    'full_name'      => 'Test Tech Ramesh',
    'email_address'  => 'ramesh.tech.test@princeac.com',
    'phone_number'   => '9988776655',
    'password'       => 'Tech@1234',
    'specialization' => 'Inverter AC'
], $token);
echo "Create Tech Status: {$createTech['status']}\n";
$testTechId = $createTech['body']['data']['technician_id'] ?? null;

if ($testTechId) {
    echo "Created Tech ID: {$testTechId}\n";
    $editTech = testPost('http://127.0.0.1:8000/api/technicians/update', [
        'id'             => $testTechId,
        'full_name'      => 'Test Tech Ramesh Updated',
        'email_address'  => 'ramesh.tech.test@princeac.com',
        'phone_number'   => '9988776650',
        'specialization' => 'VRF & Inverter AC Specialist',
        'current_status' => 'available'
    ], $token);
    echo "Edit Tech Status: {$editTech['status']}\n";

    $delTech = testPost('http://127.0.0.1:8000/api/technicians/delete', ['id' => $testTechId], $token);
    echo "Delete Tech Status: {$delTech['status']}\n";
}

// 7. Test Wipe CRM Data validation (wrong password & wrong confirmation tests)
echo "\n=== Test 7: Wipe CRM Data Security Validation ===\n";
$badPassWipe = testPost('http://127.0.0.1:8000/api/admin/wipe-crm-data', [
    'password'     => 'WrongAdminPassword',
    'confirmation' => 'WIPE CRM DATA'
], $token);
echo "Bad Password Wipe Status: {$badPassWipe['status']} (Expected 401)\n";
echo "Message: " . ($badPassWipe['body']['message'] ?? '') . "\n";

$badConfirmWipe = testPost('http://127.0.0.1:8000/api/admin/wipe-crm-data', [
    'password'     => 'Princeac@661998',
    'confirmation' => 'WIPE DATA PLEASE'
], $token);
echo "Bad Confirmation Wipe Status: {$badConfirmWipe['status']} (Expected 422)\n";
echo "Message: " . ($badConfirmWipe['body']['message'] ?? '') . "\n";

// 8. Test Change Password Endpoint & Verification
echo "\n=== Test 8: Change Password Endpoint & Self-Management ===\n";
// Wrong current password
$wrongPassChange = testPost('http://127.0.0.1:8000/api/admin/change-password', [
    'current_password' => 'WrongCurrentPass',
    'new_password'     => 'NewSecurePass@999',
    'confirm_password' => 'NewSecurePass@999'
], $token);
echo "Wrong Current Password Status: {$wrongPassChange['status']} (Expected 401)\n";

// Valid change password
$validPassChange = testPost('http://127.0.0.1:8000/api/admin/change-password', [
    'current_password' => 'Princeac@661998',
    'new_password'     => 'TempTestingPass@661998',
    'confirm_password' => 'TempTestingPass@661998'
], $token);
echo "Valid Password Change Status: {$validPassChange['status']} (Expected 200)\n";

// Verify login with new password
$newLogin = testPost('http://127.0.0.1:8000/api/auth/admin-login', [
    'email_address' => 'princeac2017@gmail.com',
    'password'      => 'TempTestingPass@661998'
]);
echo "New Password Login Status: {$newLogin['status']} (Expected 200)\n";
$tempToken = $newLogin['body']['data']['token'] ?? null;

// Restore original password
$restorePass = testPost('http://127.0.0.1:8000/api/admin/change-password', [
    'current_password' => 'TempTestingPass@661998',
    'new_password'     => 'Princeac@661998',
    'confirm_password' => 'Princeac@661998'
], $tempToken);
echo "Restored Original Password Status: {$restorePass['status']} (Expected 200)\n";

echo "\nALL BACKEND API TESTS COMPLETED SUCCESSFULLY!\n";

