<?php
/**
 * StaffController — staff list, employee creation without password, attendance + salary slips & payroll.
 */

require_once __DIR__ . '/../models/Attendance.php';
require_once __DIR__ . '/../models/SalarySlip.php';
require_once __DIR__ . '/../models/Admin.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class StaffController
{
    /**
     * GET /api/staff/list-employees
     */
    public function listEmployees(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);
        $db = Database::getConnection();
        $stmt = $db->query('SELECT id, full_name, email_address, role, designation, base_salary, phone_number, phone, is_active FROM admins ORDER BY full_name ASC');
        $staff = $stmt->fetchAll();
        Response::success('Staff members retrieved', $staff);
    }

    /**
     * POST /api/staff/add-employee
     * (No password required from form)
     */
    public function addEmployee(): void
    {
        AuthMiddleware::requireRole(['admin']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['full_name', 'email_address', 'role']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $email = trim($data['email_address']);
        $adminModel = new Admin();
        if ($adminModel->findByEmail($email)) {
            Response::error('Email address is already registered', 422);
        }

        $db = Database::getConnection();
        // Default password if needed for login
        $defaultPassword = $data['password'] ?? 'Staff@123';
        $hash = password_hash($defaultPassword, PASSWORD_BCRYPT);
        $phone = isset($data['phone']) ? Validator::clean($data['phone']) : null;

        $stmt = $db->prepare(
            'INSERT INTO admins (full_name, email_address, password_hash, role, designation, base_salary, phone_number, phone, is_active)
             VALUES (:fname, :email, :hash, :role, :desig, :salary, :phone_num, :phone, 1)'
        );

        $stmt->execute([
            'fname'     => Validator::clean($data['full_name']),
            'email'     => $email,
            'hash'      => $hash,
            'role'      => $data['role'],
            'desig'     => isset($data['designation']) ? Validator::clean($data['designation']) : 'Technician',
            'salary'    => (float)($data['base_salary'] ?? 25000.00),
            'phone_num' => $phone,
            'phone'     => $phone,
        ]);

        $id = (int)$db->lastInsertId();
        Response::success('Employee added successfully', ['employee_id' => $id], 201);
    }

    /**
     * POST /api/staff/mark-attendance
     */
    public function markAttendance(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['admin_id', 'attendance_date', 'status'])
            ->date($data, 'attendance_date')
            ->inList($data, 'status', ['present', 'absent', 'half_day', 'on_leave']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $adminModel = new Admin();
        if (!$adminModel->findById((int)$data['admin_id'])) {
            Response::notFound('Staff member not found');
        }

        $attendanceModel = new Attendance();
        $attendanceModel->mark([
            'admin_id'        => (int)$data['admin_id'],
            'attendance_date' => $data['attendance_date'],
            'status'          => $data['status'],
            'check_in_time'   => $data['check_in_time'] ?? null,
            'check_out_time'  => $data['check_out_time'] ?? null,
            'notes'           => isset($data['notes']) ? Validator::clean($data['notes']) : null,
            'marked_by'       => $payload['sub'],
        ]);

        Response::success('Attendance marked successfully');
    }

    /**
     * GET /api/staff/attendance-summary?admin_id=X&month=8&year=2026
     */
    public function attendanceSummary(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $adminId = isset($_GET['admin_id']) ? (int)$_GET['admin_id'] : 0;
        $month = isset($_GET['month']) ? (int)$_GET['month'] : (int)date('n');
        $year = isset($_GET['year']) ? (int)$_GET['year'] : (int)date('Y');

        if ($adminId <= 0) {
            Response::error('admin_id query parameter is required', 422);
        }

        $attendanceModel = new Attendance();

        Response::success('Attendance summary retrieved', [
            'summary' => $attendanceModel->getMonthlySummary($adminId, $month, $year),
            'records' => $attendanceModel->getMonthlyRecords($adminId, $month, $year),
        ]);
    }

    /**
     * POST /api/staff/generate-salary-slip
     */
    public function generateSalarySlip(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['admin_id', 'slip_month', 'slip_year', 'basic_salary']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        if ((int)$data['slip_month'] < 1 || (int)$data['slip_month'] > 12) {
            Response::error('slip_month must be between 1 and 12', 422);
        }

        $adminModel = new Admin();
        if (!$adminModel->findById((int)$data['admin_id'])) {
            Response::notFound('Staff member not found');
        }

        $salarySlipModel = new SalarySlip();
        $slip = $salarySlipModel->generate([
            'admin_id'          => (int)$data['admin_id'],
            'slip_month'        => (int)$data['slip_month'],
            'slip_year'         => (int)$data['slip_year'],
            'basic_salary'      => $data['basic_salary'],
            'allowances'        => $data['allowances'] ?? 0,
            'bonus'             => $data['bonus'] ?? 0,
            'advance_deduction' => $data['advance_deduction'] ?? 0,
            'deductions'        => $data['deductions'] ?? 0,
            'payment_status'    => $data['payment_status'] ?? 'paid',
            'amount_paid'       => $data['amount_paid'] ?? null,
            'payment_method'    => $data['payment_method'] ?? 'bank_transfer',
            'notes'             => $data['notes'] ?? null,
            'generated_by'      => $payload['sub'],
        ]);

        Response::success('Salary slip generated successfully', $slip, 201);
    }

    /**
     * POST /api/staff/record-payment
     */
    public function recordPayment(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($data['slip_id']) || empty($data['amount'])) {
            Response::error('slip_id and amount are required', 422);
        }

        $salarySlipModel = new SalarySlip();
        $updated = $salarySlipModel->recordPayment(
            (int)$data['slip_id'],
            (float)$data['amount'],
            $data['payment_method'] ?? 'bank_transfer',
            isset($data['notes']) ? Validator::clean($data['notes']) : null
        );

        if (!$updated) {
            Response::notFound('Salary slip not found');
        }

        Response::success('Salary payment recorded successfully', $updated);
    }

    /**
     * GET /api/staff/salary-slips?admin_id=X
     */
    public function listSalarySlips(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $adminId = isset($_GET['admin_id']) ? (int)$_GET['admin_id'] : 0;
        if ($adminId <= 0) {
            Response::error('admin_id query parameter is required', 422);
        }

        $salarySlipModel = new SalarySlip();
        Response::success('Salary slips retrieved', $salarySlipModel->listForAdmin($adminId));
    }

    /**
     * POST /api/staff/update-employee
     */
    public function updateEmployee(): void
    {
        AuthMiddleware::requireRole(['admin']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $employeeId = (int)($data['id'] ?? $data['admin_id'] ?? 0);

        if ($employeeId <= 0) {
            Response::error('Employee ID is required', 422);
        }

        if (empty($data['full_name'])) {
            Response::error('Full name is required', 422);
        }

        $adminModel = new Admin();
        $employee = $adminModel->findById($employeeId);
        if (!$employee) {
            Response::notFound('Employee not found');
        }

        $db = Database::getConnection();
        $sql = 'UPDATE admins SET full_name = :fname, designation = :desig, base_salary = :salary, phone = :phone, phone_number = :phone_num';
        $params = [
            'fname'     => Validator::clean($data['full_name']),
            'desig'     => isset($data['designation']) ? Validator::clean($data['designation']) : $employee['designation'],
            'salary'    => isset($data['base_salary']) ? (float)$data['base_salary'] : $employee['base_salary'],
            'phone'     => isset($data['phone']) ? Validator::clean($data['phone']) : $employee['phone'],
            'phone_num' => isset($data['phone']) ? Validator::clean($data['phone']) : $employee['phone_number'],
            'id'        => $employeeId,
        ];

        if (!empty($data['email_address']) && $data['email_address'] !== $employee['email_address']) {
            $sql .= ', email_address = :email';
            $params['email'] = trim($data['email_address']);
        }

        if (!empty($data['role']) && in_array($data['role'], ['admin', 'office_staff', 'technician'])) {
            $sql .= ', role = :role';
            $params['role'] = $data['role'];
        }

        if (!empty($data['password'])) {
            $sql .= ', password_hash = :hash';
            $params['hash'] = password_hash(trim($data['password']), PASSWORD_DEFAULT);
        }

        $sql .= ' WHERE id = :id';
        $stmt = $db->prepare($sql);
        $stmt->execute($params);

        Response::success('Employee details updated successfully', ['employee_id' => $employeeId]);
    }

    /**
     * POST /api/staff/delete-employee
     */
    public function deleteEmployee(): void
    {
        AuthMiddleware::requireRole(['admin']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $employeeId = (int)($data['id'] ?? $data['admin_id'] ?? 0);

        if ($employeeId <= 0) {
            Response::error('Employee ID is required', 422);
        }

        if ($employeeId === 1) {
            Response::error('The primary administrator account cannot be deleted', 403);
        }

        $adminModel = new Admin();
        $employee = $adminModel->findById($employeeId);
        if (!$employee) {
            Response::notFound('Employee not found');
        }

        $db = Database::getConnection();
        $db->beginTransaction();
        try {
            // Delete associated technician record if any
            $delTech = $db->prepare('DELETE FROM technicians WHERE admin_id = :id');
            $delTech->execute(['id' => $employeeId]);

            // Delete attendance records
            $delAtt = $db->prepare('DELETE FROM attendance WHERE admin_id = :id');
            $delAtt->execute(['id' => $employeeId]);

            // Delete salary slips
            $delSlips = $db->prepare('DELETE FROM salary_slips WHERE admin_id = :id');
            $delSlips->execute(['id' => $employeeId]);

            // Unlink lead assignments
            $unlead = $db->prepare('UPDATE leads SET assigned_to = NULL WHERE assigned_to = :id');
            $unlead->execute(['id' => $employeeId]);

            // Delete admin user
            $delAdmin = $db->prepare('DELETE FROM admins WHERE id = :id');
            $delAdmin->execute(['id' => $employeeId]);

            $db->commit();
            Response::success('Employee record deleted successfully', ['employee_id' => $employeeId]);
        } catch (Exception $e) {
            $db->rollBack();
            error_log('Failed to delete employee: ' . $e->getMessage());
            Response::serverError('Failed to delete employee: ' . $e->getMessage());
        }
    }

    /**
     * POST /api/staff/delete-salary-slip
     */
    public function deleteSalarySlip(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $slipId = (int)($data['id'] ?? $data['slip_id'] ?? 0);

        if ($slipId <= 0) {
            Response::error('Salary slip ID is required', 422);
        }

        $salarySlipModel = new SalarySlip();
        if (!$salarySlipModel->findById($slipId)) {
            Response::notFound('Salary slip not found');
        }

        try {
            $salarySlipModel->delete($slipId);
            Response::success('Salary slip deleted successfully', ['slip_id' => $slipId]);
        } catch (Exception $e) {
            error_log('Failed to delete salary slip: ' . $e->getMessage());
            Response::serverError('Failed to delete salary slip');
        }
    }
}

