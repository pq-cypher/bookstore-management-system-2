<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$order_id = filter_var($data['order_id'] ?? 0, FILTER_VALIDATE_INT);
$status = filter_var($data['status'] ?? '', FILTER_SANITIZE_STRING);

if ($order_id <= 0 || !in_array($status, ['pending', 'paid', 'cancelled'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid order ID or status']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("UPDATE orders SET status = ? WHERE id = ? AND deleted_at IS NULL");
$stmt->bind_param("si", $status, $order_id);
if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => 'Order status updated']);
} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Order not found']);
}
$stmt->close();
$conn->close();
?>