<?php
session_start();
require_once '../../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON input']);
    exit;
}

$order_id = filter_var($input['order_id'] ?? null, FILTER_VALIDATE_INT);
$status = filter_var($input['status'] ?? '', FILTER_SANITIZE_STRING);

if (!$order_id || $order_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid order ID']);
    exit;
}

$valid_statuses = ['pending', 'paid', 'cancelled'];
if (!in_array($status, $valid_statuses)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid status']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$stmt = $conn->prepare("UPDATE orders SET status = ? WHERE id = ? AND deleted_at IS NULL");
$stmt->bind_param('si', $status, $order_id);
if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => 'Order status updated successfully']);
} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Order not found or status unchanged']);
}

$stmt->close();
$conn->close();
?>