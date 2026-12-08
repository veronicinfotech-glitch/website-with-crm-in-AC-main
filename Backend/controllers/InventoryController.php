<?php
/**
 * InventoryController — stock items, stock in/out, low-stock alerts, suppliers & purchases.
 */

require_once __DIR__ . '/../models/InventoryItem.php';
require_once __DIR__ . '/../models/Supplier.php';
require_once __DIR__ . '/../models/Purchase.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class InventoryController
{
    /**
     * POST /api/inventory/add-item
     */
    public function addItem(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['item_name']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $itemModel = new InventoryItem();
        $itemId = $itemModel->create([
            'product_code'        => isset($data['product_code']) ? Validator::clean($data['product_code']) : null,
            'item_name'           => Validator::clean($data['item_name']),
            'item_category'       => isset($data['item_category']) ? Validator::clean($data['item_category']) : 'Spare Parts',
            'unit'                => $data['unit'] ?? 'pcs',
            'current_stock'       => $data['current_stock'] ?? 0,
            'low_stock_threshold' => $data['low_stock_threshold'] ?? 5,
            'unit_price'          => $data['unit_price'] ?? 0,
        ]);

        Response::success('Inventory item added', ['item_id' => $itemId], 201);
    }

    /**
     * GET /api/inventory/list
     */
    public function list(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $itemModel = new InventoryItem();
        Response::success('Inventory items retrieved', $itemModel->listAll());
    }

    /**
     * GET /api/inventory/low-stock
     */
    public function lowStock(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $itemModel = new InventoryItem();
        Response::success('Low stock items retrieved', $itemModel->getLowStockItems());
    }

    /**
     * POST /api/inventory/stock-in
     */
    public function stockIn(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['item_id', 'quantity']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        if ((float)$data['quantity'] <= 0) {
            Response::error('Quantity must be greater than zero', 422);
        }

        $itemModel = new InventoryItem();

        if (!$itemModel->findById((int)$data['item_id'])) {
            Response::notFound('Inventory item not found');
        }

        $updatedItem = $itemModel->stockIn(
            (int)$data['item_id'],
            (float)$data['quantity'],
            isset($data['reason']) ? Validator::clean($data['reason']) : null,
            $payload['sub']
        );

        Response::success('Stock added successfully', $updatedItem);
    }

    /**
     * POST /api/inventory/stock-out
     */
    public function stockOut(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['item_id', 'quantity']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        if ((float)$data['quantity'] <= 0) {
            Response::error('Quantity must be greater than zero', 422);
        }

        $itemModel = new InventoryItem();

        if (!$itemModel->findById((int)$data['item_id'])) {
            Response::notFound('Inventory item not found');
        }

        try {
            $updatedItem = $itemModel->stockOut(
                (int)$data['item_id'],
                (float)$data['quantity'],
                isset($data['reason']) ? Validator::clean($data['reason']) : null,
                $payload['sub']
            );

            Response::success('Stock removed successfully', $updatedItem);
        } catch (PDOException $e) {
            error_log('Database error during stock-out: ' . $e->getMessage());
            Response::serverError('Database error occurred during stock-out.');
        } catch (Exception $e) {
            Response::error($e->getMessage(), 422);
        }
    }

    /**
     * GET /api/inventory/stock-logs?item_id=X
     */
    public function stockLogs(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $itemId = isset($_GET['item_id']) ? (int)$_GET['item_id'] : 0;
        if ($itemId <= 0) {
            Response::error('item_id query parameter is required', 422);
        }

        $itemModel = new InventoryItem();
        Response::success('Stock logs retrieved', $itemModel->getStockLogs($itemId));
    }

    // ==========================================
    // SUPPLIERS & PURCHASES ENDPOINTS
    // ==========================================

    /**
     * GET /api/inventory/list-suppliers
     */
    public function listSuppliers(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);
        $supplierModel = new Supplier();
        Response::success('Suppliers retrieved', $supplierModel->listAll());
    }

    /**
     * POST /api/inventory/create-supplier
     */
    public function createSupplier(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($data['supplier_name'])) {
            Response::error('Supplier name is required', 422);
        }

        $supplierModel = new Supplier();
        $id = $supplierModel->create([
            'supplier_name' => Validator::clean($data['supplier_name']),
            'phone'         => isset($data['phone']) ? Validator::clean($data['phone']) : null,
            'email'         => isset($data['email']) ? Validator::clean($data['email']) : null,
            'company_name'  => isset($data['company_name']) ? Validator::clean($data['company_name']) : null,
            'gstin'         => isset($data['gstin']) ? Validator::clean($data['gstin']) : null,
            'address'       => isset($data['address']) ? Validator::clean($data['address']) : null,
        ]);

        Response::success('Supplier created successfully', ['supplier_id' => $id], 201);
    }

    /**
     * GET /api/inventory/list-purchases
     */
    public function listPurchases(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);
        $purchaseModel = new Purchase();
        Response::success('Purchases retrieved', $purchaseModel->listAll());
    }

    /**
     * POST /api/inventory/create-purchase
     */
    public function createPurchase(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($data['supplier_id'])) {
            Response::error('Supplier selection is required', 422);
        }

        if (empty($data['items']) || !is_array($data['items'])) {
            Response::error('At least one purchase item is required', 422);
        }

        foreach ($data['items'] as $index => $it) {
            if (empty($it['item_name']) || !isset($it['quantity']) || !isset($it['purchase_price'])) {
                Response::error("Item at index {$index} must include item_name, quantity, and purchase_price", 422);
            }
            if ((float)$it['quantity'] <= 0 || (float)$it['purchase_price'] < 0) {
                Response::error("Item at index {$index} has an invalid quantity or price", 422);
            }
        }

        $purchaseModel = new Purchase();
        try {
            $result = $purchaseModel->createPurchase($data, $data['items'], $payload['sub']);
            Response::success('Stock purchase completed and inventory updated', $result, 201);
        } catch (Exception $e) {
            error_log('Failed to process purchase: ' . $e->getMessage());
            Response::serverError('Failed to process purchase. Please try again.');
        }
    }

    /**
     * POST /api/inventory/update-item
     */
    public function updateItem(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $itemId = (int)($data['id'] ?? $data['item_id'] ?? 0);

        if ($itemId <= 0) {
            Response::error('Item ID is required', 422);
        }

        if (empty($data['item_name'])) {
            Response::error('Item name is required', 422);
        }

        $itemModel = new InventoryItem();
        if (!$itemModel->findById($itemId)) {
            Response::notFound('Inventory item not found');
        }

        try {
            $itemModel->update($itemId, [
                'product_code'        => isset($data['product_code']) ? Validator::clean($data['product_code']) : null,
                'item_name'           => Validator::clean($data['item_name']),
                'item_category'       => isset($data['item_category']) ? Validator::clean($data['item_category']) : 'Spare Parts',
                'unit'                => $data['unit'] ?? 'pcs',
                'low_stock_threshold' => isset($data['low_stock_threshold']) ? (int)$data['low_stock_threshold'] : 5,
                'unit_price'          => isset($data['unit_price']) ? (float)$data['unit_price'] : 0,
            ]);

            Response::success('Inventory item updated successfully', ['item_id' => $itemId]);
        } catch (Exception $e) {
            error_log('Failed to update inventory item: ' . $e->getMessage());
            Response::serverError('Failed to update inventory item');
        }
    }

    /**
     * POST /api/inventory/delete-item
     */
    public function deleteItem(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $itemId = (int)($data['id'] ?? $data['item_id'] ?? 0);

        if ($itemId <= 0) {
            Response::error('Item ID is required', 422);
        }

        $itemModel = new InventoryItem();
        if (!$itemModel->findById($itemId)) {
            Response::notFound('Inventory item not found');
        }

        try {
            $itemModel->delete($itemId);
            Response::success('Inventory item deleted successfully', ['item_id' => $itemId]);
        } catch (Exception $e) {
            Response::error($e->getMessage(), 400);
        }
    }

    /**
     * POST /api/inventory/update-supplier
     */
    public function updateSupplier(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $supId = (int)($data['id'] ?? $data['supplier_id'] ?? 0);

        if ($supId <= 0) {
            Response::error('Supplier ID is required', 422);
        }

        if (empty($data['supplier_name'])) {
            Response::error('Supplier name is required', 422);
        }

        $supplierModel = new Supplier();
        if (!$supplierModel->findById($supId)) {
            Response::notFound('Supplier not found');
        }

        try {
            $supplierModel->update($supId, [
                'supplier_name' => Validator::clean($data['supplier_name']),
                'company_name'  => isset($data['company_name']) ? Validator::clean($data['company_name']) : null,
                'phone'         => isset($data['phone']) ? Validator::clean($data['phone']) : null,
                'email'         => isset($data['email']) ? Validator::clean($data['email']) : null,
                'gstin'         => isset($data['gstin']) ? Validator::clean($data['gstin']) : null,
                'address'       => isset($data['address']) ? Validator::clean($data['address']) : null,
            ]);

            Response::success('Supplier updated successfully', ['supplier_id' => $supId]);
        } catch (Exception $e) {
            error_log('Failed to update supplier: ' . $e->getMessage());
            Response::serverError('Failed to update supplier');
        }
    }

    /**
     * POST /api/inventory/delete-supplier
     */
    public function deleteSupplier(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $supId = (int)($data['id'] ?? $data['supplier_id'] ?? 0);

        if ($supId <= 0) {
            Response::error('Supplier ID is required', 422);
        }

        $supplierModel = new Supplier();
        if (!$supplierModel->findById($supId)) {
            Response::notFound('Supplier not found');
        }

        try {
            $supplierModel->delete($supId);
            Response::success('Supplier deleted successfully', ['supplier_id' => $supId]);
        } catch (Exception $e) {
            Response::error($e->getMessage(), 400);
        }
    }

    /**
     * POST /api/inventory/delete-purchase
     */
    public function deletePurchase(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $poId = (int)($data['id'] ?? $data['purchase_id'] ?? 0);

        if ($poId <= 0) {
            Response::error('Purchase ID is required', 422);
        }

        $purchaseModel = new Purchase();
        if (!$purchaseModel->getDetails($poId)) {
            Response::notFound('Purchase order not found');
        }

        try {
            $purchaseModel->delete($poId);
            Response::success('Purchase order deleted successfully', ['purchase_id' => $poId]);
        } catch (Exception $e) {
            error_log('Failed to delete purchase: ' . $e->getMessage());
            Response::serverError('Failed to delete purchase order');
        }
    }
}

