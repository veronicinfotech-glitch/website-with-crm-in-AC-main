<?php
/**
 * Supplier Model — manages supplier records and contact details
 */

require_once __DIR__ . '/../config/db.php';

class Supplier
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO suppliers (supplier_name, phone, email, company_name, gstin, address)
             VALUES (:supplier_name, :phone, :email, :company_name, :gstin, :address)'
        );
        $stmt->execute([
            'supplier_name' => $data['supplier_name'],
            'phone'         => $data['phone'] ?? null,
            'email'         => $data['email'] ?? null,
            'company_name'  => $data['company_name'] ?? null,
            'gstin'         => $data['gstin'] ?? null,
            'address'       => $data['address'] ?? null,
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function listAll(): array
    {
        $stmt = $this->db->query(
            'SELECT s.*, 
                    COALESCE(COUNT(p.id), 0) AS total_purchases,
                    COALESCE(SUM(p.total_amount), 0) AS total_spent
             FROM suppliers s
             LEFT JOIN purchases p ON p.supplier_id = s.id
             GROUP BY s.id
             ORDER BY s.supplier_name ASC'
        );
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM suppliers WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $supplier = $stmt->fetch();
        return $supplier ?: null;
    }

    public function update(int $id, array $data): bool
    {
        $existing = $this->findById($id);
        if (!$existing) {
            return false;
        }

        $stmt = $this->db->prepare(
            'UPDATE suppliers SET
                supplier_name = :supplier_name,
                phone = :phone,
                email = :email,
                company_name = :company_name,
                gstin = :gstin,
                address = :address
             WHERE id = :id'
        );

        return $stmt->execute([
            'supplier_name' => $data['supplier_name'] ?? $existing['supplier_name'],
            'phone'         => array_key_exists('phone', $data) ? $data['phone'] : $existing['phone'],
            'email'         => array_key_exists('email', $data) ? $data['email'] : $existing['email'],
            'company_name'  => array_key_exists('company_name', $data) ? $data['company_name'] : $existing['company_name'],
            'gstin'         => array_key_exists('gstin', $data) ? $data['gstin'] : $existing['gstin'],
            'address'       => array_key_exists('address', $data) ? $data['address'] : $existing['address'],
            'id'            => $id,
        ]);
    }

    public function delete(int $id): bool
    {
        $check = $this->db->prepare('SELECT COUNT(*) as cnt FROM purchases WHERE supplier_id = :id');
        $check->execute(['id' => $id]);
        if ((int)$check->fetch()['cnt'] > 0) {
            throw new Exception('Supplier has active purchase orders and cannot be removed.');
        }

        $stmt = $this->db->prepare('DELETE FROM suppliers WHERE id = :id');
        return $stmt->execute(['id' => $id]);
    }
}

