<?php
/**
 * Product Model — website product catalog and CMS
 */

require_once __DIR__ . '/../config/db.php';

class Product
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function listAll(bool $activeOnly = false): array
    {
        $sql = 'SELECT * FROM products';
        if ($activeOnly) {
            $sql .= ' WHERE is_active = 1';
        }
        $sql .= ' ORDER BY id ASC';

        $stmt = $this->db->query($sql);
        $products = $stmt->fetchAll();

        return array_map([$this, 'formatProduct'], $products);
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM products WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $product = $stmt->fetch();
        return $product ? $this->formatProduct($product) : null;
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO products 
                (product_code, name, category, badge, rating, reviews_count, image, pdf, price, mrp, discount, theme_bg, specs, features, description, is_active)
             VALUES 
                (:product_code, :name, :category, :badge, :rating, :reviews_count, :image, :pdf, :price, :mrp, :discount, :theme_bg, :specs, :features, :description, :is_active)'
        );

        $specs = isset($data['specs']) && is_array($data['specs']) ? json_encode($data['specs']) : ($data['specs'] ?? null);
        $features = isset($data['features']) && is_array($data['features']) ? json_encode($data['features']) : ($data['features'] ?? null);

        $stmt->execute([
            'product_code'  => !empty($data['product_code']) ? trim($data['product_code']) : null,
            'name'          => $data['name'] ?? 'New AC Product',
            'category'      => !empty($data['category']) ? trim($data['category']) : 'VRF Systems',
            'badge'         => !empty($data['badge']) ? trim($data['badge']) : null,
            'rating'        => isset($data['rating']) ? (float)$data['rating'] : 4.90,
            'reviews_count' => isset($data['reviews_count']) ? (int)$data['reviews_count'] : 50,
            'image'         => !empty($data['image']) ? $data['image'] : null,
            'pdf'           => !empty($data['pdf']) ? $data['pdf'] : null,
            'price'         => isset($data['price']) && $data['price'] !== '' ? (float)$data['price'] : null,
            'mrp'           => isset($data['mrp']) && $data['mrp'] !== '' ? (float)$data['mrp'] : null,
            'discount'      => !empty($data['discount']) ? trim($data['discount']) : null,
            'theme_bg'      => !empty($data['theme_bg']) ? trim($data['theme_bg']) : 'theme-light-mint',
            'specs'         => $specs,
            'features'      => $features,
            'description'   => !empty($data['description']) ? trim($data['description']) : null,
            'is_active'     => isset($data['is_active']) ? (int)$data['is_active'] : 1,
        ]);

        return (int)$this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $specs = isset($data['specs']) && is_array($data['specs']) ? json_encode($data['specs']) : ($data['specs'] ?? null);
        $features = isset($data['features']) && is_array($data['features']) ? json_encode($data['features']) : ($data['features'] ?? null);

        $stmt = $this->db->prepare(
            'UPDATE products SET
                product_code = :product_code,
                name = :name,
                category = :category,
                badge = :badge,
                rating = :rating,
                reviews_count = :reviews_count,
                image = :image,
                pdf = :pdf,
                price = :price,
                mrp = :mrp,
                discount = :discount,
                theme_bg = :theme_bg,
                specs = :specs,
                features = :features,
                description = :description,
                is_active = :is_active
             WHERE id = :id'
        );

        return $stmt->execute([
            'id'            => $id,
            'product_code'  => !empty($data['product_code']) ? trim($data['product_code']) : null,
            'name'          => $data['name'] ?? 'AC Product',
            'category'      => !empty($data['category']) ? trim($data['category']) : 'VRF Systems',
            'badge'         => !empty($data['badge']) ? trim($data['badge']) : null,
            'rating'        => isset($data['rating']) ? (float)$data['rating'] : 4.90,
            'reviews_count' => isset($data['reviews_count']) ? (int)$data['reviews_count'] : 50,
            'image'         => !empty($data['image']) ? $data['image'] : null,
            'pdf'           => !empty($data['pdf']) ? $data['pdf'] : null,
            'price'         => isset($data['price']) && $data['price'] !== '' ? (float)$data['price'] : null,
            'mrp'           => isset($data['mrp']) && $data['mrp'] !== '' ? (float)$data['mrp'] : null,
            'discount'      => !empty($data['discount']) ? trim($data['discount']) : null,
            'theme_bg'      => !empty($data['theme_bg']) ? trim($data['theme_bg']) : 'theme-light-mint',
            'specs'         => $specs,
            'features'      => $features,
            'description'   => !empty($data['description']) ? trim($data['description']) : null,
            'is_active'     => isset($data['is_active']) ? (int)$data['is_active'] : 1,
        ]);
    }

    public function deactivate(int $id): bool
    {
        $stmt = $this->db->prepare('UPDATE products SET is_active = 0 WHERE id = :id AND is_active = 1');
        return $stmt->execute(['id' => $id]) && $stmt->rowCount() === 1;
    }

    /**
     * Inspect dependent historical and operational records referencing this product
     * (invoices, purchase orders, inventory).
     *
     * Adheres to requirement 5:
     * Authoritative matching uses product_code.
     * Avoids unsafe matching by description alone; exact name matching is only permitted
     * as a fallback when the product has NO product_code, the name has length >= 3,
     * and the foreign record also has no differing product_code.
     */
    public function getDependencies(int $id, array $product): array
    {
        $deps = [
            'invoices'   => 0,
            'purchases'  => 0,
            'inventory'  => 0,
        ];

        $productCode = !empty($product['product_code']) ? trim((string)$product['product_code']) : null;
        $name = !empty($product['name']) ? trim((string)$product['name']) : '';

        // 1. Check sales invoices (invoice_items)
        try {
            if ($productCode !== null && $productCode !== '') {
                $stmt = $this->db->prepare(
                    'SELECT COUNT(DISTINCT invoice_id) AS inv_count 
                     FROM invoice_items 
                     WHERE TRIM(product_code) = :pcode'
                );
                $stmt->execute(['pcode' => $productCode]);
            } elseif ($name !== '' && mb_strlen($name) >= 3) {
                $stmt = $this->db->prepare(
                    'SELECT COUNT(DISTINCT invoice_id) AS inv_count 
                     FROM invoice_items 
                     WHERE (product_code IS NULL OR TRIM(product_code) = \'\')
                       AND LOWER(TRIM(item_description)) = LOWER(:name)'
                );
                $stmt->execute(['name' => $name]);
            } else {
                $stmt = null;
            }

            if ($stmt) {
                $row = $stmt->fetch();
                $deps['invoices'] = (int)($row['inv_count'] ?? 0);
            }
        } catch (PDOException $e) {
            // invoice_items table might not exist
        }

        // 2. Check purchase orders (purchase_items)
        try {
            if ($productCode !== null && $productCode !== '') {
                $stmt = $this->db->prepare(
                    'SELECT COUNT(DISTINCT purchase_id) AS pur_count 
                     FROM purchase_items 
                     WHERE TRIM(product_code) = :pcode'
                );
                $stmt->execute(['pcode' => $productCode]);
            } elseif ($name !== '' && mb_strlen($name) >= 3) {
                $stmt = $this->db->prepare(
                    'SELECT COUNT(DISTINCT purchase_id) AS pur_count 
                     FROM purchase_items 
                     WHERE (product_code IS NULL OR TRIM(product_code) = \'\')
                       AND LOWER(TRIM(item_name)) = LOWER(:name)'
                );
                $stmt->execute(['name' => $name]);
            } else {
                $stmt = null;
            }

            if ($stmt) {
                $row = $stmt->fetch();
                $deps['purchases'] = (int)($row['pur_count'] ?? 0);
            }
        } catch (PDOException $e) {
            // purchase_items table might not exist
        }

        // 3. Check inventory records (inventory_items)
        try {
            if ($productCode !== null && $productCode !== '') {
                $stmt = $this->db->prepare(
                    'SELECT COUNT(*) AS inv_count 
                     FROM inventory_items 
                     WHERE TRIM(product_code) = :pcode'
                );
                $stmt->execute(['pcode' => $productCode]);
            } elseif ($name !== '' && mb_strlen($name) >= 3) {
                $stmt = $this->db->prepare(
                    'SELECT COUNT(*) AS inv_count 
                     FROM inventory_items 
                     WHERE (product_code IS NULL OR TRIM(product_code) = \'\')
                       AND LOWER(TRIM(item_name)) = LOWER(:name)'
                );
                $stmt->execute(['name' => $name]);
            } else {
                $stmt = null;
            }

            if ($stmt) {
                $row = $stmt->fetch();
                $deps['inventory'] = (int)($row['inv_count'] ?? 0);
            }
        } catch (PDOException $e) {
            // inventory_items table might not exist
        }

        return $deps;
    }

    /**
     * Safely delete product within a database transaction.
     * Prevents race conditions with FOR UPDATE row lock.
     * Checks dependencies inside the transaction.
     * If dependencies exist, rolls back and returns status 'blocked'.
     * If safe, deletes the product, commits transaction, and only then triggers media cleanup.
     *
     * @param int $id
     * @return array [
     *     'status' => 'success' | 'blocked' | 'not_found' | 'error',
     *     'product' => array|null,
     *     'dependencies' => array|null,
     *     'message' => string|null
     * ]
     */
    public function safeDelete(int $id): array
    {
        $this->db->beginTransaction();
        try {
            // Lock product row for update to prevent concurrent race conditions
            $stmt = $this->db->prepare('SELECT * FROM products WHERE id = :id FOR UPDATE');
            $stmt->execute(['id' => $id]);
            $rawProduct = $stmt->fetch();

            if (!$rawProduct) {
                $this->db->rollBack();
                return [
                    'status' => 'not_found',
                    'message' => 'Product not found or already deleted.'
                ];
            }

            $product = $this->formatProduct($rawProduct);

            // Dependency check inside transaction
            $deps = $this->getDependencies($id, $rawProduct);
            $hasDependencies = (!empty($deps['invoices']) || !empty($deps['purchases']) || !empty($deps['inventory']));

            if ($hasDependencies) {
                $this->db->rollBack();
                return [
                    'status' => 'blocked',
                    'product' => $product,
                    'dependencies' => $deps
                ];
            }

            // Safe to permanently delete
            $delStmt = $this->db->prepare('DELETE FROM products WHERE id = :id');
            $delStmt->execute(['id' => $id]);

            if ($delStmt->rowCount() === 0) {
                $this->db->rollBack();
                return [
                    'status' => 'error',
                    'message' => 'Failed to delete product from database.'
                ];
            }

            $this->db->commit();

            // Clean up unreferenced media only after successful commit
            $this->cleanupMediaIfUnused($rawProduct, $id);

            return [
                'status' => 'success',
                'product' => $product
            ];
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }

    /**
     * Backward-compatible delete method delegating to safeDelete.
     */
    public function delete(int $id, ?array $product = null): bool
    {
        $res = $this->safeDelete($id);
        return ($res['status'] === 'success');
    }

    /**
     * Clean up uploaded images or PDFs only if not referenced by another product
     * and strictly located inside the products upload directory.
     */
    private function cleanupMediaIfUnused(array $product, int $deletedId): void
    {
        $baseDir = realpath(__DIR__ . '/../uploads/products');
        if (!$baseDir) {
            return;
        }

        $mediaFields = [
            'image' => '/uploads/products/images/',
            'pdf'   => '/uploads/products/pdfs/'
        ];

        foreach ($mediaFields as $field => $prefix) {
            $path = $product[$field] ?? null;
            if (empty($path) || !is_string($path) || !str_starts_with($path, $prefix)) {
                continue;
            }

            // Verify no other product references this exact media file
            try {
                $checkStmt = $this->db->prepare(
                    "SELECT COUNT(*) as cnt FROM products WHERE {$field} = :val AND id != :id"
                );
                $checkStmt->execute(['val' => $path, 'id' => $deletedId]);
                $count = (int)$checkStmt->fetch()['cnt'];
                if ($count > 0) {
                    continue; // Still referenced by another product
                }
            } catch (PDOException $e) {
                continue;
            }

            // Safely unlink file if inside products uploads folder
            $fullPath = realpath(__DIR__ . '/..' . $path);
            if ($fullPath && str_starts_with($fullPath, $baseDir) && file_exists($fullPath) && is_file($fullPath)) {
                @unlink($fullPath);
            }
        }
    }

    private function formatProduct(array $p): array
    {
        // Decode specs JSON if present
        if (!empty($p['specs'])) {
            $decoded = json_decode($p['specs'], true);
            $p['specs'] = is_array($decoded) ? $decoded : [];
        } else {
            $p['specs'] = [];
        }

        // Decode features JSON if present
        if (!empty($p['features'])) {
            $decoded = json_decode($p['features'], true);
            $p['features'] = is_array($decoded) ? $decoded : [];
        } else {
            $p['features'] = [];
        }

        $p['id'] = (int)$p['id'];
        $p['rating'] = isset($p['rating']) ? (float)$p['rating'] : 4.90;
        $p['reviews_count'] = isset($p['reviews_count']) ? (int)$p['reviews_count'] : 50;
        $p['price'] = isset($p['price']) ? (float)$p['price'] : null;
        $p['mrp'] = isset($p['mrp']) ? (float)$p['mrp'] : null;
        $p['is_active'] = (int)$p['is_active'];

        return $p;
    }
}
