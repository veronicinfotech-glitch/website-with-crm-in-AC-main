<?php
/**
 * Prince AC Backend — Single Entry Point
 * All requests to /api/* are routed through here.
 */

// ---- CORS ----
$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header("Access-Control-Allow-Origin: " . $origin);
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/utils/Response.php';
require_once __DIR__ . '/routes/api.php';

// ---- Parse request path ----
$requestUri = $_SERVER['REQUEST_URI'];
$path = parse_url($requestUri, PHP_URL_PATH);

// Strip base path if the app isn't served from web root
// e.g. if running via `php -S localhost:8000` from inside /backend, this is usually already clean.
$path = preg_replace('#^/backend#', '', $path);

// Serve static uploaded files (supports both /api/uploads/... and /uploads/...)
$isUploadRoute = false;
$relativeUploadPath = null;

if (strpos($path, '/api/uploads/') === 0) {
    $relativeUploadPath = substr($path, 13); // strlen('/api/uploads/')
    $isUploadRoute = true;
} elseif (strpos($path, '/uploads/') === 0) {
    $relativeUploadPath = substr($path, 9); // strlen('/uploads/')
    $isUploadRoute = true;
}

if ($isUploadRoute) {
    $decodedPath = urldecode($relativeUploadPath);

    // Reject directory traversal attempts and dangerous characters
    if (strpos($decodedPath, '..') !== false || strpos($decodedPath, '\\') !== false || strpos($decodedPath, "\0") !== false) {
        http_response_code(400);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode(['success' => false, 'message' => 'Invalid file path']);
        exit();
    }

    $uploadsBaseDir = realpath(__DIR__ . '/uploads');
    if (!$uploadsBaseDir) {
        http_response_code(404);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode(['success' => false, 'message' => 'Uploads directory not found']);
        exit();
    }

    $uploadsPrefix = rtrim($uploadsBaseDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
    $candidatePath = $uploadsPrefix . ltrim($decodedPath, "/\\");
    $resolvedPath = realpath($candidatePath);

    // Ensure the resolved target exists, is a regular file, and resides strictly inside the uploads boundary
    if ($resolvedPath && is_file($resolvedPath) && strpos($resolvedPath, $uploadsPrefix) === 0) {
        $ext = strtolower(pathinfo($resolvedPath, PATHINFO_EXTENSION));
        $mimes = [
            'jpg'  => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png'  => 'image/png',
            'webp' => 'image/webp',
            'gif'  => 'image/gif',
            'pdf'  => 'application/pdf',
            'svg'  => 'image/svg+xml',
            'avif' => 'image/avif'
        ];
        $contentType = $mimes[$ext] ?? 'application/octet-stream';
        header("Content-Type: $contentType");
        header("Content-Length: " . filesize($resolvedPath));
        header("Cache-Control: public, max-age=86400");
        readfile($resolvedPath);
        exit();
    } else {
        http_response_code(404);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode(['success' => false, 'message' => 'File not found']);
        exit();
    }
}

// Strip the /api prefix
if (strpos($path, '/api') === 0) {
    $path = substr($path, 4); // remove "/api"
} else {
    Response::notFound('Invalid API path. All routes must start with /api');
}

// Normalize trailing slash
$path = rtrim($path, '/');
if ($path === '') {
    $path = '/';
}

$method = $_SERVER['REQUEST_METHOD'];
error_log("--> API REQUEST: $method $path");

try {
    routeApiRequest($method, $path);
} catch (Throwable $e) {
    error_log("--> Unhandled API Exception: " . $e->getMessage() . "\n" . $e->getTraceAsString());
    Response::serverError('An unexpected server error occurred. Please try again later.');
}

