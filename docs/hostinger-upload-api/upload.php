<?php
/**
 * STEP GNDEC - Secure Media & Document Upload Endpoint for Hostinger Shared Hosting
 *
 * Place this file at: public_html/api/upload.php (or uploads/upload.php)
 * Accessible via: https://yourdomain.com/api/upload.php
 */

header('Content-Type: application/json; charset=utf-8');

// 1. SECURITY CONFIGURATION
// Change this to a strong random 32+ character string!
define('UPLOAD_SECRET_KEY', 'step_gndce_sec_key_9f83a2c4e1b7d5e6f0a3');

// Allowed target folders under the STEP GNDEC namespace
$ALLOWED_FOLDERS = ['faculty', 'startups', 'brochures', 'projects', 'general'];

// Allowed file extensions and corresponding MIME types
$ALLOWED_TYPES = [
    'jpg'  => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'png'  => 'image/png',
    'webp' => 'image/webp',
    'svg'  => 'image/svg+xml',
    'pdf'  => 'application/pdf',
];

$MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 Megabytes

// 2. AUTHENTICATION CHECK
// Check Bearer token from Authorization header or X-API-KEY header
$authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
$apiKeyHeader = $_SERVER['HTTP_X_API_KEY'] ?? '';

$providedKey = '';
if (!empty($apiKeyHeader)) {
    $providedKey = $apiKeyHeader;
} elseif (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $providedKey = $matches[1];
}

if (!hash_equals(UPLOAD_SECRET_KEY, $providedKey)) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized: Invalid or missing API key']);
    exit;
}

// 3. REQUEST VALIDATION
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed. Use POST.']);
    exit;
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    $errorCode = $_FILES['file']['error'] ?? 'No file provided';
    echo json_encode(['success' => false, 'error' => 'File upload error code: ' . $errorCode]);
    exit;
}

$file = $_FILES['file'];

// Check file size
if ($file['size'] > $MAX_FILE_SIZE) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'File exceeds maximum size limit (15MB)']);
    exit;
}

// 4. SANITIZE & VALIDATE FILE EXTENSION & MIME
$origName = basename($file['name']);
$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));

if (!array_key_exists($ext, $ALLOWED_TYPES)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid file extension. Allowed: ' . implode(', ', array_keys($ALLOWED_TYPES))]);
    exit;
}

// Check real MIME type using finfo
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file['tmp_name']);

if ($mimeType !== $ALLOWED_TYPES[$ext] && !($ext === 'svg' && strpos($mimeType, 'xml') !== false)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => "MIME type mismatch ($mimeType vs {$ALLOWED_TYPES[$ext]})"]);
    exit;
}

// 5. DETERMINE ISOLATED SUBFOLDER
// Files will be stored in: /public_html/uploads/step-gndec/{folder}/
$subfolder = strtolower(trim($_POST['folder'] ?? 'general'));
if (!in_array($subfolder, $ALLOWED_FOLDERS, true)) {
    $subfolder = 'general';
}

$baseUploadDir = dirname(__DIR__) . '/uploads/step-gndec/' . $subfolder . '/';
if (!is_dir($baseUploadDir)) {
    mkdir($baseUploadDir, 0755, true);
}

// Generate secure random filename: e.g. faculty_6f3a8b9c1d2e.webp
$prefix = preg_replace('/[^a-zA-Z0-9_-]/', '', pathinfo($origName, PATHINFO_FILENAME));
$prefix = substr($prefix, 0, 20);
$safeFilename = ($prefix ? $prefix . '_' : '') . bin2hex(random_bytes(6)) . '.' . $ext;
$targetPath = $baseUploadDir . $safeFilename;

// 6. MOVE UPLOADED FILE
if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Failed to save file to server destination']);
    exit;
}

// 7. BUILD PUBLIC URL
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
$host = $_SERVER['HTTP_HOST'];
$publicUrl = $protocol . $host . '/uploads/step-gndec/' . $subfolder . '/' . $safeFilename;

http_response_code(200);
echo json_encode([
    'success'   => true,
    'url'       => $publicUrl,
    'filename'  => $safeFilename,
    'folder'    => $subfolder,
    'size'      => $file['size'],
    'mime'      => $mimeType,
]);
