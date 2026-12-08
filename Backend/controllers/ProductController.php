<?php
/**
 * ProductController — Website products catalog CRUD & media upload
 */

require_once __DIR__ . '/../models/Product.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ProductController
{
    private const MAX_IMAGE_BYTES = 5242880;
    private const MAX_PDF_BYTES = 20971520;

    private Product $productModel;

    public function __construct()
    {
        $this->productModel = new Product();
    }

    /**
     * GET /api/products/list
     * active_only=1 is public; the full catalogue requires staff authorization.
     */
    public function list(): void
    {
        // Prevent stale caching on public catalogue fetches
        header('Cache-Control: no-cache, no-store, must-revalidate');
        header('Pragma: no-cache');
        header('Expires: 0');

        $activeOnly = isset($_GET['active_only']) && $_GET['active_only'] === '1';
        if (!$activeOnly) {
            AuthMiddleware::requireRole(['admin', 'office_staff']);
        }
        $products = $this->productModel->listAll($activeOnly);

        if (!empty($_GET['category']) && $_GET['category'] !== 'All') {
            $cat = strtolower(trim($_GET['category']));
            $products = array_values(array_filter($products, function ($p) use ($cat) {
                return strpos(strtolower($p['category']), $cat) !== false;
            }));
        }

        Response::success('Products retrieved successfully', $products);
    }

    /**
     * GET /api/products/detail?id=1
     */
    public function detail(): void
    {
        $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
        if ($id <= 0) {
            Response::error('Invalid product ID', 422);
        }

        $product = $this->productModel->findById($id);
        if (!$product || (int)$product['is_active'] !== 1) {
            Response::notFound('Product not found');
        }

        Response::success('Product details retrieved', $product);
    }

    /**
     * POST /api/products/upload-media
     * Upload an image or PDF file directly
     */
    public function uploadMedia(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
            Response::error('Please upload a valid file.', 422);
        }

        $file = $_FILES['file'];
        $type = $_POST['type'] ?? '';
        if (!in_array($type, ['image', 'pdf'], true)) {
            Response::error('Upload type must be image or pdf.', 422);
        }

        if ($file['error'] !== UPLOAD_ERR_OK) {
            if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
                Response::error('The uploaded file exceeds the allowed size.', 413);
            }
            Response::error('The file upload did not complete successfully.', 422);
        }

        $maxBytes = $type === 'pdf' ? self::MAX_PDF_BYTES : self::MAX_IMAGE_BYTES;
        if (!isset($file['size'], $file['tmp_name'], $file['name']) || $file['size'] <= 0) {
            Response::error('The uploaded file is empty or invalid.', 422);
        }
        if ($file['size'] > $maxBytes) {
            Response::error(
                $type === 'pdf' ? 'PDF files must be 20 MB or smaller.' : 'Images must be 5 MB or smaller.',
                413
            );
        }

        $originalName = pathinfo($file['name'], PATHINFO_FILENAME);
        $cleanName = preg_replace('/[^a-zA-Z0-9_-]/', '_', $originalName);
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowedExts = $type === 'pdf' ? ['pdf'] : ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        if (!in_array($ext, $allowedExts, true)) {
            Response::error('Invalid file extension for ' . $type . '. Allowed: ' . implode(', ', $allowedExts), 422);
        }

        if (!class_exists('finfo')) {
            Response::serverError('File MIME validation is unavailable on this server.');
        }
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file['tmp_name']);
        if (!is_string($mime)) {
            Response::error('The uploaded file type could not be verified.', 422);
        }
        $allowedMimes = $type === 'pdf'
            ? ['application/pdf']
            : ['jpg' => ['image/jpeg'], 'jpeg' => ['image/jpeg'], 'png' => ['image/png'], 'webp' => ['image/webp'], 'gif' => ['image/gif']][$ext];
        $mimeMatches = $type === 'pdf'
            ? $mime === 'application/pdf'
            : in_array($mime, $allowedMimes, true);
        if (!$mimeMatches) {
            Response::error('The file contents do not match the selected upload type.', 422);
        }

        if ($type === 'image') {
            $imageInfo = getimagesize($file['tmp_name']);
            if ($imageInfo === false || $imageInfo['mime'] !== $mime) {
                Response::error('The uploaded image is invalid or corrupted.', 422);
            }
        }

        $folder = $type === 'pdf' ? 'pdfs' : 'images';
        $targetDir = __DIR__ . '/../uploads/products/' . $folder . '/';
        if (!is_dir($targetDir) && !mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
            Response::serverError('Unable to create the product media folder.');
        }

        if (!is_writable($targetDir)) {
            Response::serverError('The product media folder is not writable by PHP.');
        }

        $filename = bin2hex(random_bytes(8)) . '_' . $cleanName . '.' . $ext;
        $destPath = $targetDir . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destPath)) {
            Response::serverError('Failed to save uploaded file.');
        }

        $relativeUrl = '/uploads/products/' . $folder . '/' . $filename;
        Response::success('File uploaded successfully', [
            'url' => $relativeUrl,
            'filename' => $filename,
            'type' => $type
        ]);
    }

    /**
     * POST /api/products/create
     * Product fields are validated before persistence.
     */
    public function create(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);
        $data = $this->normalizeProductData($this->readPayload());
        $id = $this->productModel->create($data);

        $newProduct = $this->productModel->findById($id);
        Response::success('Product added successfully', $newProduct, 201);
    }

    /**
     * POST /api/products/update
     */
    public function update(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);
        $data = $this->readPayload();

        $id = isset($data['id']) ? (int)$data['id'] : 0;
        if ($id <= 0) {
            Response::error('Product ID is required for update.', 422);
        }

        $existing = $this->productModel->findById($id);
        if (!$existing) {
            Response::notFound('Product not found.');
        }

        $this->productModel->update($id, $this->normalizeProductData($data, $existing));

        $updatedProduct = $this->productModel->findById($id);
        Response::success('Product updated successfully', $updatedProduct);
    }

    /**
     * POST /api/products/delete
     * Genuine product deletion with transactional dependency safety validation
     */
    public function delete(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = $this->readPayload();
        $id = isset($data['id']) ? (int)$data['id'] : 0;

        if ($id <= 0) {
            Response::error('Valid Product ID is required for deletion.', 422);
        }

        try {
            $result = $this->productModel->safeDelete($id);

            if ($result['status'] === 'not_found') {
                Response::notFound($result['message'] ?? 'Product not found or already deleted.');
            }

            if ($result['status'] === 'blocked') {
                $product = $result['product'];
                $deps = $result['dependencies'] ?? [];
                $blockers = [];

                if (!empty($deps['invoices'])) {
                    $count = (int)$deps['invoices'];
                    $blockers[] = "{$count} sales invoice" . ($count > 1 ? 's' : '');
                }
                if (!empty($deps['purchases'])) {
                    $count = (int)$deps['purchases'];
                    $blockers[] = "{$count} purchase order" . ($count > 1 ? 's' : '');
                }
                if (!empty($deps['inventory'])) {
                    $count = (int)$deps['inventory'];
                    $blockers[] = "{$count} inventory record" . ($count > 1 ? 's' : '');
                }

                $reason = implode(', ', $blockers);
                Response::error(
                    "Cannot delete '{$product['name']}' because it is referenced in historical business records ({$reason}). To protect historical transaction integrity, permanent deletion is blocked. Use the 'Hide' toggle instead to remove it from the public catalog.",
                    409,
                    [
                        'blocked'      => true,
                        'dependencies' => $deps,
                        'product_id'   => $id,
                        'product_name' => $product['name'],
                    ]
                );
            }

            if ($result['status'] === 'success') {
                $product = $result['product'];
                Response::success('Product "' . $product['name'] . '" was deleted successfully.', [
                    'id'      => $id,
                    'name'    => $product['name'],
                    'deleted' => true,
                ]);
            }

            Response::serverError($result['message'] ?? 'Failed to delete product from database.');
        } catch (Throwable $e) {
            error_log('Product delete error: ' . $e->getMessage());
            Response::serverError('An unexpected server error occurred while deleting the product.');
        }
    }

    private function readPayload(): array
    {
        if (!empty($_POST)) {
            return $_POST;
        }

        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            Response::error('Request body must contain a valid JSON object.', 422);
        }

        return $data;
    }

    private function normalizeProductData(array $data, ?array $existing = null): array
    {
        $values = array_merge([
            'product_code' => null,
            'name' => '',
            'category' => '',
            'badge' => null,
            'rating' => 4.90,
            'reviews_count' => 50,
            'image' => null,
            'pdf' => null,
            'price' => null,
            'mrp' => null,
            'discount' => null,
            'theme_bg' => 'theme-light-mint',
            'specs' => [],
            'features' => [],
            'description' => null,
            'is_active' => 1,
        ], $existing ?? [], $data);

        $limits = [
            'product_code' => 50,
            'name' => 255,
            'category' => 100,
            'badge' => 100,
            'discount' => 50,
            'theme_bg' => 100,
        ];
        foreach ($limits as $field => $maxLength) {
            if ($values[$field] === null || $values[$field] === '') {
                if (in_array($field, ['name', 'category'], true)) {
                    Response::error(ucfirst(str_replace('_', ' ', $field)) . ' is required.', 422);
                }
                $values[$field] = null;
                continue;
            }
            if (!is_string($values[$field]) || strlen(trim($values[$field])) > $maxLength) {
                Response::error(ucfirst(str_replace('_', ' ', $field)) . " must be at most {$maxLength} characters.", 422);
            }
            $values[$field] = Validator::clean($values[$field]);
            if (in_array($field, ['name', 'category'], true) && $values[$field] === '') {
                Response::error(ucfirst(str_replace('_', ' ', $field)) . ' is required.', 422);
            }
        }

        if (!in_array($values['theme_bg'], ['theme-light-mint', 'theme-deep-teal', 'theme-pure-white', 'theme-emerald-dark'], true)) {
            Response::error('Invalid product theme.', 422);
        }

        foreach (['rating' => 5, 'reviews_count' => 2147483647, 'price' => 9999999999.99, 'mrp' => 9999999999.99] as $field => $maximum) {
            $value = $values[$field];
            if ($value === null || $value === '') {
                if (in_array($field, ['rating', 'reviews_count'], true)) {
                    $values[$field] = $field === 'rating' ? 4.90 : 50;
                } else {
                    $values[$field] = null;
                }
                continue;
            }
            if (!is_numeric($value) || !is_finite((float)$value) || (float)$value < 0 || (float)$value > $maximum) {
                Response::error(ucfirst(str_replace('_', ' ', $field)) . ' must be a valid non-negative number.', 422);
            }
            if ($field === 'reviews_count' && (float)$value !== (float)(int)$value) {
                Response::error('Reviews count must be a whole number.', 422);
            }
            $values[$field] = $field === 'reviews_count' ? (int)$value : (float)$value;
        }
        if ($values['rating'] > 5) {
            Response::error('Rating must not exceed 5.', 422);
        }

        if (!in_array($values['is_active'], [0, 1, '0', '1', false, true], true)) {
            Response::error('Product status must be active (1) or inactive (0).', 422);
        }
        $values['is_active'] = (int)$values['is_active'];

        foreach (['image', 'pdf'] as $field) {
            $value = $values[$field];
            if ($value === null || $value === '') {
                $values[$field] = null;
                continue;
            }
            if (!is_string($value) || strlen($value) > 2048) {
                Response::error(ucfirst($field) . ' URL is invalid or too long.', 422);
            }
            $isWebUrl = filter_var($value, FILTER_VALIDATE_URL)
                && in_array(strtolower((string)parse_url($value, PHP_URL_SCHEME)), ['http', 'https'], true);
            $isUploadedAsset = preg_match('~^(/api)?/uploads/products/(images|pdfs)/[^/\\\\?#]+$~D', $value) === 1
                && strpos($value, '..') === false;
            if (!$isWebUrl && !$isUploadedAsset) {
                Response::error(ucfirst($field) . ' must be an HTTP(S) URL or a product upload path.', 422);
            }
            $values[$field] = $value;
        }

        if ($values['description'] !== null && $values['description'] !== '') {
            if (!is_string($values['description']) || strlen($values['description']) > 20000) {
                Response::error('Description must be at most 20000 characters.', 422);
            }
            $values['description'] = Validator::clean($values['description']);
        } else {
            $values['description'] = null;
        }

        if (!is_array($values['specs']) || count($values['specs']) > 50) {
            Response::error('Specifications must be an object with no more than 50 entries.', 422);
        }
        foreach ($values['specs'] as $key => $value) {
            if (!is_string($key) || strlen($key) > 100 || !is_scalar($value) || strlen((string)$value) > 1000) {
                Response::error('Each specification must have a key of at most 100 characters and a value of at most 1000 characters.', 422);
            }
            $values['specs'][$key] = Validator::clean((string)$value);
        }

        if (!is_array($values['features']) || count($values['features']) > 50) {
            Response::error('Features must be a list containing no more than 50 entries.', 422);
        }
        foreach ($values['features'] as $index => $feature) {
            if (!is_string($feature) || strlen($feature) > 500) {
                Response::error('Each feature must be text with at most 500 characters.', 422);
            }
            $values['features'][$index] = Validator::clean($feature);
        }

        return $values;
    }
}
