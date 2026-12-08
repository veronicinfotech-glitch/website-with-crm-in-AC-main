<?php
/**
 * Test script for CRM improvements
 */

function testPost($url, $data, $token = null) {
    $ch = curl_init($url);
    $headers = ['Content-Type: application/json'];
    if ($token) {
        $headers[] = 'Authorization: Bearer ' . $token;
    }
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['status' => $code, 'body' => json_decode($res, true), 'raw' => $res];
}

function testGet($url, $token = null) {
    $ch = curl_init($url);
    $headers = [];
    if ($token) {
        $headers[] = 'Authorization: Bearer ' . $token;
    }
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['status' => $code, 'body' => json_decode($res, true), 'raw' => $res];
}

echo "=== 1. Testing Admin Login with new credentials ===\n";
$loginRes = testPost('http://127.0.0.1:8000/api/auth/admin-login', [
    'email_address' => 'princeac2017@gmail.com',
    'password'      => 'Princeac@661998'
]);
echo "Status: " . $loginRes['status'] . "\n";
echo "Response: " . $loginRes['raw'] . "\n\n";

echo "=== 2. Testing Old Admin Email Login (should be rejected) ===\n";
$oldLoginRes = testPost('http://127.0.0.1:8000/api/auth/admin-login', [
    'email_address' => 'admin@princeac.com',
    'password'      => 'Princeac@661998'
]);
echo "Status: " . $oldLoginRes['status'] . "\n";
echo "Response: " . $oldLoginRes['raw'] . "\n\n";

echo "=== 3. Testing Wrong Password (should be rejected) ===\n";
$wrongPassRes = testPost('http://127.0.0.1:8000/api/auth/admin-login', [
    'email_address' => 'princeac2017@gmail.com',
    'password'      => 'WrongPassword123'
]);
echo "Status: " . $wrongPassRes['status'] . "\n";
echo "Response: " . $wrongPassRes['raw'] . "\n";
