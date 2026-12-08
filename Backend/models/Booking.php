<?php
/**
 * Booking Model — handles the "Express Booking Details" form submissions
 */

require_once __DIR__ . '/../config/db.php';

class Booking
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Create a booking + link its selected services in one transaction.
     * Returns the new booking ID.
     */
    public function create(array $data, array $serviceIds): int
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare(
                'INSERT INTO bookings
                    (user_id, full_name, email_address, phone_number, service_location_address,
                     dispatch_mode, preferred_time_slot, select_date, select_time_slot,
                     message_requirements, booking_status)
                 VALUES
                    (:user_id, :full_name, :email_address, :phone_number, :service_location_address,
                     :dispatch_mode, :preferred_time_slot, :select_date, :select_time_slot,
                     :message_requirements, "pending")'
            );

            $stmt->execute([
                'user_id'                   => $data['user_id'] ?? null,
                'full_name'                 => $data['full_name'],
                'email_address'             => $data['email_address'],
                'phone_number'              => $data['phone_number'],
                'service_location_address'  => $data['service_location_address'],
                'dispatch_mode'             => $data['dispatch_mode'],
                'preferred_time_slot'       => $data['preferred_time_slot'],
                'select_date'               => $data['select_date'],
                'select_time_slot'          => $data['select_time_slot'],
                'message_requirements'      => $data['message_requirements'] ?? null,
            ]);

            $bookingId = (int)$this->db->lastInsertId();

            if (!empty($serviceIds)) {
                $serviceStmt = $this->db->prepare(
                    'INSERT INTO booking_services (booking_id, service_id) VALUES (:booking_id, :service_id)'
                );
                foreach ($serviceIds as $serviceId) {
                    $serviceStmt->execute(['booking_id' => $bookingId, 'service_id' => $serviceId]);
                }
            }

            $this->db->commit();
            return $bookingId;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM bookings WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $booking = $stmt->fetch();
        return $booking ?: null;
    }

    /**
     * Count today's bookings (for CRM dashboard, used in a later phase)
     */
    public function countToday(): int
    {
        $stmt = $this->db->query(
            "SELECT COUNT(*) as cnt FROM bookings WHERE DATE(created_at) = CURDATE()"
        );
        $result = $stmt->fetch();
        return (int)($result['cnt'] ?? 0);
    }

    public function listAll(): array
    {
        $stmt = $this->db->query(
            'SELECT b.*, GROUP_CONCAT(s.name SEPARATOR ", ") AS services_names
             FROM bookings b
             LEFT JOIN booking_services bs ON bs.booking_id = b.id
             LEFT JOIN services s ON s.id = bs.service_id
             GROUP BY b.id
             ORDER BY b.created_at DESC'
        );
        return $stmt->fetchAll();
    }

    public function update(int $id, array $data): bool
    {
        $existing = $this->findById($id);
        if (!$existing) {
            return false;
        }

        $stmt = $this->db->prepare(
            'UPDATE bookings SET
                full_name = :full_name,
                email_address = :email_address,
                phone_number = :phone_number,
                service_location_address = :address,
                select_date = :select_date,
                select_time_slot = :time_slot,
                booking_status = :status
             WHERE id = :id'
        );

        return $stmt->execute([
            'full_name'     => $data['full_name'] ?? $existing['full_name'],
            'email_address' => $data['email_address'] ?? $existing['email_address'],
            'phone_number'  => $data['phone_number'] ?? $existing['phone_number'],
            'address'       => $data['service_location_address'] ?? $existing['service_location_address'],
            'select_date'   => $data['select_date'] ?? $existing['select_date'],
            'time_slot'     => $data['select_time_slot'] ?? $existing['select_time_slot'],
            'status'        => $data['booking_status'] ?? $existing['booking_status'],
            'id'            => $id,
        ]);
    }

    public function delete(int $id): bool
    {
        $this->db->beginTransaction();
        try {
            // Unlink leads pointing to this booking
            $stmtLead = $this->db->prepare('UPDATE leads SET booking_id = NULL WHERE booking_id = :id');
            $stmtLead->execute(['id' => $id]);

            // Delete services relation
            $stmtSvc = $this->db->prepare('DELETE FROM booking_services WHERE booking_id = :id');
            $stmtSvc->execute(['id' => $id]);

            // Delete booking
            $stmtDel = $this->db->prepare('DELETE FROM bookings WHERE id = :id');
            $stmtDel->execute(['id' => $id]);

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}

