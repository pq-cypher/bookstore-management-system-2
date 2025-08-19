<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

if (!isset($_POST['book_id']) || !isset($_FILES['file'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing book_id or file']);
    exit;
}

$book_id = filter_var($_POST['book_id'], FILTER_VALIDATE_INT);
if (!$book_id || $book_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book ID']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

// Verify book exists
$stmt = $conn->prepare("SELECT id FROM books WHERE id = ? AND deleted_at IS NULL");
$stmt->bind_param("i", $book_id);
$stmt->execute();
if (!$stmt->get_result()->fetch_assoc()) {
    $stmt->close();
    $conn->close();
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Book not found']);
    exit;
}
$stmt->close();

$file = $_FILES['file'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    $conn->close();
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'File upload error']);
    exit;
}

$allowed_types = ['image/png'];
if (!in_array($file['type'], $allowed_types) || $file['size'] > 5 * 1024 * 1024) {
    $conn->close();
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid file type or size (PNG, max 5MB)']);
    exit;
}

$upload_dir = __DIR__ . '/../images/book-cover/';
if (!is_dir($upload_dir)) {
    mkdir($upload_dir, 0755, true);
}

$filename = $book_id . '.png';
$destination = $upload_dir . $filename;
if (!move_uploaded_file($file['tmp_name'], $destination)) {
    $conn->close();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to save file']);
    exit;
}

$conn->close();
echo json_encode(['success' => true, 'message' => 'Book cover uploaded successfully']);
?>