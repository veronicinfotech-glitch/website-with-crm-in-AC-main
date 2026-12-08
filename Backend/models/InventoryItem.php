<?php
/**
 * InventoryItem Model — stock management + low-stock alerts
 */

require_once __DIR__ . '/../config/db.php';

class InventoryItem
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO inventory_items (product_code, item_name, item_category, unit, current_stock, low_stock_threshold, unit_price)
             VALUES (:product_code, :item_name, :item_category, :unit, :current_stock, :low_stock_threshold, :unit_price)'
        );
        $stmt->execute([
            'product_code'         => !empty($data['product_code']) ? trim($data['product_code']) : null,
            'item_name'            => $data['item_name'],
            'item_category'        => $data['item_category'] ?? null,
            'unit'                 => $data['unit'] ?? 'pcs',
            'current_stock'        => $data['current_stock'] ?? 0,
            'low_stock_threshold'  => $data['low_stock_threshold'] ?? 5,
            'unit_price'           => $data['unit_price'] ?? 0,
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM inventory_items WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $item = $stmt->fetch();
        return $item ?: null;
    }

    public function listAll(): array
    {
        $stmt = $this->db->query('SELECT * FROM inventory_items ORDER BY item_name ASC');
        return $stmt->fetchAll();
    }

    /**
     * Items at or below their low_stock_threshold — the low-stock alert list.
     */
    public function getLowStockItems(): array
    {
        $stmt = $this->db->query(
            'SELECT * FROM inventory_items WHERE current_stock <= low_stock_threshold ORDER BY current_stock ASC'
        );
        return $stmt->fetchAll();
    }

    /**
     * Add stock (stock_in) and log the change.
     */
    public function stockIn(int $itemId, float $quantity, ?string $reason, ?int $recordedBy): array
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare(
                'UPDATE inventory_items SET current_stock = current_stock + :qty WHERE id = :id'
            );
            $stmt->execute(['qty' => $quantity, 'id' => $itemId]);

            $logStmt = $this->db->prepare(
                'INSERT INTO stock_logs (item_id, change_type, quantity, reason, recorded_by)
                 VALUES (:item_id, "stock_in", :quantity, :reason, :recorded_by)'
            );
            $logStmt->execute([
                'item_id'     => $itemId,
                'quantity'    => $quantity,
                'reason'      => $reason,
                'recorded_by' => $recordedBy,
            ]);

            $this->db->commit();
            return $this->findById($itemId);
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Remove stock (stock_out) and log the change.
     * Throws an exception if there isn't enough stock available.
     */
    public function stockOut(int $itemId, float $quantity, ?string $reason, ?int $recordedBy): array
    {
        $this->db->beginTransaction();

        try {
            $item = $this->findById($itemId);
            if (!$item) {
                throw new Exception('Inventory item not found');
            }

            if ((float)$item['current_stock'] < $quantity) {
                throw new Exception('Insufficient stock available. Current stock: ' . $item['current_stock']);
            }

            $stmt = $this->db->prepare(
                'UPDATE inventory_items SET current_stock = current_stock - :qty WHERE id = :id'
            );
            $stmt->execute(['qty' => $quantity, 'id' => $itemId]);

            $logStmt = $this->db->prepare(
                'INSERT INTO stock_logs (item_id, change_type, quantity, reason, recorded_by)
                 VALUES (:item_id, "stock_out", :quantity, :reason, :recorded_by)'
            );
            $logStmt->execute([
                'item_id'     => $itemId,
                'quantity'    => $quantity,
                'reason'      => $reason,
                'recorded_by' => $recordedBy,
            ]);

            $this->db->commit();
            return $this->findById($itemId);
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function getStockLogs(int $itemId): array
    {
        $stmt = $this->db->prepare(
            'SELECT sl.*, a.full_name AS recorded_by_name
             FROM stock_logs sl
             LEFT JOIN admins a ON a.id = sl.recorded_by
             WHERE sl.item_id = :item_id
             ORDER BY sl.created_at DESC'
        );
        $stmt->execute(['item_id' => $itemId]);
        return $stmt->fetchAll();
    }

    /**
     * Update inventory item details
     */
    public function update(int $id, array $data): bool
    {
        $existing = $this->findById($id);
        if (!$existing) {
            return false;
        }

        $stmt = $this->db->prepare(
            'UPDATE inventory_items SET
                product_code = :product_code,
                item_name = :item_name,
                item_category = :item_category,
                unit = :unit,
                low_stock_threshold = :low_stock_threshold,
                unit_price = :unit_price
             WHERE id = :id'
        );

        return $stmt->execute([
            'product_code'        => array_key_exists('product_code', $data) ? $data['product_code'] : $existing['product_code'],
            'item_name'           => $data['item_name'] ?? $existing['item_name'],
            'item_category'       => $data['item_category'] ?? $existing['item_category'],
            'unit'                => $data['unit'] ?? $existing['unit'],
            'low_stock_threshold' => isset($data['low_stock_threshold']) ? (int)$data['low_stock_threshold'] : $existing['low_stock_threshold'],
            'unit_price'          => isset($data['unit_price']) ? (float)$data['unit_price'] : $existing['unit_price'],
            'id'                  => $id,
        ]);
    }

    /**
     * Delete inventory item if safe
     */
    public function delete(int $id): bool
    {
        $item = $this->findById($id);
        if (!$item) {
            return false;
        }

        // Check if item is used in invoices by product_code
        if (!empty($item['product_code'])) {
            $stmtInv = $this->db->prepare('SELECT COUNT(*) as cnt FROM invoice_items WHERE product_code = :pcode');
            $stmtInv->execute(['pcode' => $item['product_code']]);
            if ((int)$stmtInv->fetch()['cnt'] > 0) {
                throw new Exception('Item cannot be deleted because it is referenced in invoices. Please adjust stock to 0 instead.');
            }
        }

        // Check if item is used in purchases
        $stmtPur = $this->db->prepare('SELECT COUNT(*) as cnt FROM purchase_items WHERE item_id = :id');
        $stmtPur->execute(['id' => $id]);
        if ((int)$stmtPur->fetch()['cnt'] > 0) {
            throw new Exception('Item cannot be deleted because it is linked to purchase orders.');
        }

        $this->db->beginTransaction();
        try {
            // Delete stock logs
            $delLogs = $this->db->prepare('DELETE FROM stock_logs WHERE item_id = :id');
            $delLogs->execute(['id' => $id]);

            // Delete item
            $delItem = $this->db->prepare('DELETE FROM inventory_items WHERE id = :id');
            $delItem->execute(['id' => $id]);

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}


