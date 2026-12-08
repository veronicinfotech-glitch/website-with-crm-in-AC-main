<?php
/**
 * AuthController — handles customer login, admin login,
 * token verification, and forgot password flows.
 */

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Admin.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/JWTHandler.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class AuthController
{
    /**
     * POST /api/auth/customer-signup
     * (needed so customers can create accounts before logging in)
     */
    public function customerSignup(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        // Auto-fill user_name if missing
        if (empty($data['user_name']) && !empty($data['email_address'])) {
            $parts = explode('@', $data['email_address']);
            $data['user_name'] = preg_replace('/[^a-zA-Z0-9_]/', '_', $parts[0]) . '_' . rand(100, 999);
        }

        // Auto-fill phone_number if missing
        if (empty($data['phone_number'])) {
            $data['phone_number'] = '9876543210';
        }

        $validator = new Validator();
        $validator->required($data, ['full_name', 'email_address', 'password'])
                  ->email($data, 'email_address')
                  ->minLength($data, 'password', 6);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $userModel = new User();

        if ($userModel->findByEmail($data['email_address'])) {
            Response::error('An account with this email already exists', 409);
        }

        // Check if username collision and append random digits if needed
        if ($userModel->findByUserName($data['user_name'])) {
            $data['user_name'] .= '_' . rand(10, 99);
        }

        $passwordHash = password_hash($data['password'], PASSWORD_BCRYPT);

        $userId = $userModel->create([
            'user_name'     => Validator::clean($data['user_name']),
            'full_name'     => Validator::clean($data['full_name']),
            'email_address' => Validator::clean($data['email_address']),
            'phone_number'  => Validator::clean($data['phone_number']),
            'password_hash' => $passwordHash,
        ]);

        $user = $userModel->findById($userId);

        $token = JWTHandler::generate([
            'sub'       => $userId,
            'user_type' => 'customer',
            'user_name' => $user['user_name'],
            'full_name' => $user['full_name'],
        ]);

        Response::success('Account created successfully', [
            'token' => $token,
            'user'  => [
                'id'            => $user['id'],
                'user_name'     => $user['user_name'],
                'full_name'     => $user['full_name'],
                'email_address' => $user['email_address'],
                'phone_number'  => $user['phone_number'],
            ],
        ], 201);
    }

    /**
     * POST /api/auth/customer-login
     * Fields: email_address, password (optional: user_name)
     */
    public function customerLogin(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['email_address', 'password'])
                  ->email($data, 'email_address');

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $userModel = new User();
        $emailClean = Validator::clean($data['email_address']);
        $user = $userModel->findByEmail($emailClean);

        if (!$user && !empty($data['user_name'])) {
            $user = $userModel->findByUserName(Validator::clean($data['user_name']));
        }

        if (!$user || !password_verify($data['password'], $user['password_hash'])) {
            Response::error('Invalid email or password', 401);
        }

        $token = JWTHandler::generate([
            'sub'       => $user['id'],
            'user_type' => 'customer',
            'user_name' => $user['user_name'],
            'full_name' => $user['full_name'],
            'email'     => $user['email_address'],
        ]);

        Response::success('Login successful', [
            'token' => $token,
            'user'  => [
                'id'            => $user['id'],
                'user_name'     => $user['user_name'],
                'full_name'     => $user['full_name'],
                'email_address' => $user['email_address'],
                'phone_number'  => $user['phone_number'],
            ],
        ]);
    }

    /**
     * POST /api/auth/google-login
     * Handles Google OAuth sign-in / registration
     * Fields: email_address, full_name, (optional: google_id, avatar, user_name)
     */
    public function googleLogin(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($data['email_address'])) {
            Response::error('Google email address is required', 422);
        }

        $emailClean = Validator::clean($data['email_address']);
        $fullName = !empty($data['full_name']) ? Validator::clean($data['full_name']) : explode('@', $emailClean)[0];
        $userName = !empty($data['user_name']) ? Validator::clean($data['user_name']) : preg_replace('/[^a-zA-Z0-9_]/', '_', explode('@', $emailClean)[0]);
        $avatar = $data['avatar'] ?? null;
        $firebaseUid = !empty($data['firebase_uid']) ? Validator::clean($data['firebase_uid']) : null;

        $userModel = new User();
        // Lookup by firebase_uid first, then by email
        $user = null;
        if ($firebaseUid) {
            $user = $userModel->findByFirebaseUid($firebaseUid);
        }
        if (!$user) {
            $user = $userModel->findByEmail($emailClean);
        }

        if (!$user) {
            // Check username collision
            if ($userModel->findByUserName($userName)) {
                $userName .= '_' . rand(10, 999);
            }

            // Generate secure random password for Google-authenticated user
            $randomPassword = bin2hex(random_bytes(16));
            $passwordHash = password_hash($randomPassword, PASSWORD_BCRYPT);

            $userId = $userModel->create([
                'user_name'     => $userName,
                'full_name'     => $fullName,
                'email_address' => $emailClean,
                'firebase_uid'  => $firebaseUid,
                'avatar'        => $avatar,
                'phone_number'  => $data['phone_number'] ?? '9876543210',
                'password_hash' => $passwordHash,
            ]);

            $user = $userModel->findById($userId);
        } else {
            // Update existing user's Firebase UID and avatar if provided
            if ($firebaseUid || $avatar) {
                $userModel->updateFirebaseProfile((int)$user['id'], $firebaseUid, $avatar);
                $user = $userModel->findById((int)$user['id']);
            }
        }

        $token = JWTHandler::generate([
            'sub'           => $user['id'],
            'user_type'     => 'customer',
            'user_name'     => $user['user_name'],
            'full_name'     => $user['full_name'],
            'email'         => $user['email_address'],
            'firebase_uid'  => $user['firebase_uid'] ?? $firebaseUid,
            'auth_provider' => 'google'
        ]);

        Response::success('Google authentication successful', [
            'token' => $token,
            'user'  => [
                'id'            => $user['id'],
                'user_name'     => $user['user_name'],
                'full_name'     => $user['full_name'],
                'email_address' => $user['email_address'],
                'firebase_uid'  => $user['firebase_uid'] ?? $firebaseUid,
                'phone_number'  => $user['phone_number'] ?? '',
                'auth_provider' => 'google',
                'avatar'        => $user['avatar'] ?? $avatar
            ],
        ]);
    }

    /**
     * GET /api/auth/registered-users
     * Returns list of registered users from MySQL users table.
     */
    public function listRegisteredUsers(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $userModel = new User();
        Response::success('Registered users retrieved successfully', $userModel->getAll());
    }

    /**
     * POST /api/auth/admin-login
     * Fields: email_address, password
     * Role (admin/office_staff/technician) is returned so React can redirect correctly.
     */
    public function adminLogin(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['email_address', 'password'])
                  ->email($data, 'email_address');

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $adminModel = new Admin();
        $cleanEmail = Validator::clean($data['email_address']);
        $admin = $adminModel->findByEmail($cleanEmail);
        $passVerify = ($admin && password_verify(trim($data['password']), $admin['password_hash']));

        error_log("ADMIN LOGIN ATTEMPT: email='$cleanEmail', admin_found=" . ($admin ? 'YES' : 'NO') . ", pass_verify=" . ($passVerify ? 'YES' : 'NO'));

        if (!$admin || !$passVerify) {
            Response::error('Invalid email or password', 401);
        }

        $token = JWTHandler::generate([
            'sub'       => $admin['id'],
            'user_type' => 'admin',
            'role'      => $admin['role'],
            'full_name' => $admin['full_name'],
        ]);

        Response::success('Login successful', [
            'token' => $token,
            'role'  => $admin['role'],
            'user'  => [
                'id'            => $admin['id'],
                'full_name'     => $admin['full_name'],
                'email_address' => $admin['email_address'],
                'phone_number'  => $admin['phone_number'],
                'role'          => $admin['role'],
            ],
        ]);
    }

    /**
     * GET /api/auth/verify-token
     * React calls this on page load to decide which screen to show
     * (e.g. whether "Book Service" should go straight to the booking form).
     */
    public function verifyToken(): void
    {
        $payload = AuthMiddleware::verifyToken();

        Response::success('Token is valid', [
            'user_type' => $payload['user_type'] ?? null,
            'role'      => $payload['role'] ?? null,
            'full_name' => $payload['full_name'] ?? null,
            'sub'       => $payload['sub'] ?? null,
        ]);
    }

    /**
     * POST /api/auth/forgot-password
     * Fields: email_address, user_type ('customer' or 'admin')
     * Generates a reset token. Email sending is stubbed for now —
     * structure is ready to plug in PHPMailer/SMTP later.
     */
    public function forgotPassword(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['email_address', 'user_type'])
                  ->email($data, 'email_address')
                  ->inList($data, 'user_type', ['customer', 'admin']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $email = Validator::clean($data['email_address']);
        $resetToken = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour validity

        if ($data['user_type'] === 'customer') {
            $userModel = new User();
            $user = $userModel->findByEmail($email);
            if ($user) {
                $userModel->setResetToken((int)$user['id'], $resetToken, $expiresAt);
                self::sendResetEmail($email, $resetToken);
            }
        } else {
            $adminModel = new Admin();
            $admin = $adminModel->findByEmail($email);
            if ($admin) {
                $adminModel->setResetToken((int)$admin['id'], $resetToken, $expiresAt);
                self::sendResetEmail($email, $resetToken);
            }
        }

        // Always return generic success — don't reveal whether the email exists (security best practice)
        Response::success('If an account with that email exists, a password reset link has been sent.');
    }

    /**
     * POST /api/auth/reset-password
     * Fields: reset_token, new_password, user_type
     */
    public function resetPassword(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['reset_token', 'new_password', 'user_type'])
                  ->minLength($data, 'new_password', 6)
                  ->inList($data, 'user_type', ['customer', 'admin']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $passwordHash = password_hash($data['new_password'], PASSWORD_BCRYPT);

        if ($data['user_type'] === 'customer') {
            $userModel = new User();
            $user = $userModel->findByResetToken($data['reset_token']);
            if (!$user) {
                Response::error('Invalid or expired reset token', 400);
            }
            $userModel->updatePassword((int)$user['id'], $passwordHash);
        } else {
            $adminModel = new Admin();
            $admin = $adminModel->findByResetToken($data['reset_token']);
            if (!$admin) {
                Response::error('Invalid or expired reset token', 400);
            }
            $adminModel->updatePassword((int)$admin['id'], $passwordHash);
        }

        Response::success('Password has been reset successfully. You can now log in.');
    }

    /**
     * Stub email sender — replace with PHPMailer/SMTP integration later.
     * Currently logs to a file so you can verify the flow works end-to-end.
     */
    private static function sendResetEmail(string $email, string $token): void
    {
        $logLine = date('Y-m-d H:i:s') . " | Reset link for {$email}: https://princeac.com/reset-password?token={$token}" . PHP_EOL;
        @file_put_contents(__DIR__ . '/../database/password_reset_log.txt', $logLine, FILE_APPEND);
    }
}
