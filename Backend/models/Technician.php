<?php
/**
 * Technician Model — extends the `admins` table (role='technician') with
 * operational data: availability, current status, specialization.
 */

require_once __DIR__ . '/../config/db.php';

class Technician
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Create a new technician: an admin account (role=technician) + technician row.
     * Returns the new technician_id (not admin_id).
     */
    public function create(array $data): int
    {
        $this->db->beginTransaction();

        try {
            $adminStmt = $this->db->prepare(
                'INSERT INTO admins (full_name, email_address, phone_number, password_hash, role)
                 VALUES (:full_name, :email_address, :phone_number, :password_hash, "technician")'
            );
            $adminStmt->execute([
                'full_name'     => $data['full_name'],
                'email_address' => $data['email_address'],
                'phone_number'  => $data['phone_number'] ?? null,
                'password_hash' => $data['password_hash'],
            ]);

            $adminId = (int)$this->db->lastInsertId();

            $techStmt = $this->db->prepare(
                'INSERT INTO technicians (admin_id, specialization, is_available, current_status)
                 VALUES (:admin_id, :specialization, 1, "available")'
            );
            $techStmt->execute([
                'admin_id'       => $adminId,
                'specialization' => $data['specialization'] ?? null,
            ]);

            $technicianId = (int)$this->db->lastInsertId();

            $this->db->commit();
            return $technicianId;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Full list of technicians with their admin details joined in.
     */
    public function getAll(): array
    {
        $stmt = $this->db->query(
            'SELECT t.id AS technician_id, t.admin_id, t.specialization, t.is_available, t.current_status,
                    a.full_name, a.email_address, a.phone_number
             FROM technicians t
             JOIN admins a ON a.id = t.admin_id
             WHERE a.is_active = 1
             ORDER BY a.full_name ASC'
        );
        return $stmt->fetchAll();
    }

    public function getAvailable(): array
    {
        $stmt = $this->db->query(
            'SELECT t.id AS technician_id, t.admin_id, t.specialization, t.current_status,
                    a.full_name, a.phone_number
             FROM technicians t
             JOIN admins a ON a.id = t.admin_id
             WHERE a.is_active = 1 AND t.is_available = 1
             ORDER BY a.full_name ASC'
        );
        return $stmt->fetchAll();
    }

    public function findById(int $technicianId): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT t.id AS technician_id, t.admin_id, t.specialization, t.is_available, t.current_status,
                    a.full_name, a.email_address, a.phone_number
             FROM technicians t
             JOIN admins a ON a.id = t.admin_id
             WHERE t.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $technicianId]);
        $technician = $stmt->fetch();
        return $technician ?: null;
    }

    /**
     * Find technician row by admin_id (useful when JWT payload only has admin id)
     */
    public function findByAdminId(int $adminId): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM technicians WHERE admin_id = :admin_id LIMIT 1');
        $stmt->execute(['admin_id' => $adminId]);
        $technician = $stmt->fetch();
        return $technician ?: null;
    }

    public function updateStatus(int $technicianId, string $currentStatus, ?bool $isAvailable = null): void
    {
        if ($isAvailable === null) {
            $stmt = $this->db->prepare(
                'UPDATE technicians SET current_status = :status WHERE id = :id'
            );
            $stmt->execute(['status' => $currentStatus, 'id' => $technicianId]);
        } else {
            $stmt = $this->db->prepare(
                'UPDATE technicians SET current_status = :status, is_available = :available WHERE id = :id'
            );
            $stmt->execute([
                'status'    => $currentStatus,
                'available' => $isAvailable ? 1 : 0,
                'id'        => $technicianId,
            ]);
        }
    }

    public function countAvailable(): int
    {
        $stmt = $this->db->query(
            "SELECT COUNT(*) as cnt FROM technicians t
             JOIN admins a ON a.id = t.admin_id
             WHERE a.is_active = 1 AND t.is_available = 1"
        );
        $result = $stmt->fetch();
        return (int)($result['cnt'] ?? 0);
    }

    /**
     * Update technician details in both technicians and admins tables
     */
    public function update(int $technicianId, array $data): bool
    {
        $tech = $this->findById($technicianId);
        if (!$tech) {
            return false;
        }

        $this->db->beginTransaction();
        try {
            $adminId = (int)$tech['admin_id'];

            // Update admins table
            $adminSql = 'UPDATE admins SET full_name = :full_name, phone_number = :phone_number';
            $params = [
                'full_name'    => $data['full_name'] ?? $tech['full_name'],
                'phone_number' => array_key_exists('phone_number', $data) ? $data['phone_number'] : $tech['phone_number'],
                'admin_id'     => $adminId,
            ];

            if (!empty($data['email_address']) && $data['email_address'] !== $tech['email_address']) {
                $adminSql .= ', email_address = :email_address';
                $params['email_address'] = $data['email_address'];
            }

            if (!empty($data['password'])) {
                $adminSql .= ', password_hash = :password_hash';
                $params['password_hash'] = password_hash($data['password'], PASSWORD_DEFAULT);
            }

            $adminSql .= ' WHERE id = :admin_id';
            $stmtAdmin = $this->db->prepare($adminSql);
            $stmtAdmin->execute($params);

            // Update technicians table
            $status = $data['current_status'] ?? $tech['current_status'];
            $isAvail = isset($data['is_available']) ? ($data['is_available'] ? 1 : 0) : ($status === 'available' ? 1 : 0);

            $stmtTech = $this->db->prepare(
                'UPDATE technicians SET specialization = :specialization, current_status = :status, is_available = :is_avail WHERE id = :id'
            );
            $stmtTech->execute([
                'specialization' => array_key_exists('specialization', $data) ? $data['specialization'] : $tech['specialization'],
                'status'         => $status,
                'is_avail'       => $isAvail,
                'id'             => $technicianId,
            ]);

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Delete technician and deactivate/remove linked admin user safely
     */
    public function delete(int $technicianId): bool
    {
        $tech = $this->findById($technicianId);
        if (!$tech) {
            return false;
        }

        $this->db->beginTransaction();
        try {
            $adminId = (int)$tech['admin_id'];

            // Remove technician visits
            $stmtVisits = $this->db->prepare('DELETE FROM visits WHERE technician_id = :admin_id');
            $stmtVisits->execute(['admin_id' => $adminId]);

            // Delete technician row
            $stmtDelTech = $this->db->prepare('DELETE FROM technicians WHERE id = :id');
            $stmtDelTech->execute(['id' => $technicianId]);

            // Delete admin record
            $stmtDelAdmin = $this->db->prepare('DELETE FROM admins WHERE id = :admin_id');
            $stmtDelAdmin->execute(['admin_id' => $adminId]);

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}

