<?php
session_start();
require_once '../../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$download_id = filter_var($_GET['download_id'] ?? null, FILTER_VALIDATE_INT);

if (!$download_id || $download_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid download ID']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$stmt = $conn->prepare(
    "SELECT d.id, d.order_id, d.book_id, d.downloaded_at, 
            b.title as book_title, b.sku, u.full_name as customer_name, 
            o.total as order_total, o.status as order_status, o.created_at as order_date 
     FROM downloads d 
     JOIN orders o ON d.order_id = o.id 
     JOIN users u ON o.user_id = u.id 
     JOIN books b ON d.book_id = b.id 
     WHERE d.id = ? AND o.deleted_at IS NULL AND b.deleted_at IS NULL"
);
$stmt->bind_param('i', $download_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Download not found']);
    exit;
}

$download = $result->fetch_assoc();
$stmt->close();

echo json_encode(['success' => true, 'download' => $download]);

$conn->close();
?>