<?php
session_start();
require_once '../../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$order_id = filter_var($_GET['order_id'] ?? null, FILTER_VALIDATE_INT);

if (!$order_id || $order_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid order ID']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$stmt = $conn->prepare(
    "SELECT o.id, o.user_id, o.created_at as order_date, o.total, o.status, u.full_name as customer_name 
     FROM orders o 
     JOIN users u ON o.user_id = u.id 
     WHERE o.id = ? AND o.deleted_at IS NULL"
);
$stmt->bind_param('i', $order_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Order not found']);
    exit;
}

$order = $result->fetch_assoc();
$stmt->close();

// Fetch order items
$stmt = $conn->prepare(
    "SELECT oi.id, oi.book_id, oi.format, oi.quantity, oi.price as unit_price, b.title, b.sku 
     FROM order_items oi 
     JOIN books b ON oi.book_id = b.id 
     WHERE oi.order_id = ? AND oi.deleted_at IS NULL AND b.deleted_at IS NULL"
);
$stmt->bind_param('i', $order_id);
$stmt->execute();
$result = $stmt->get_result();
$order['items'] = $result->fetch_all(MYSQLI_ASSOC);
$stmt->close();

// Fetch pickup details
$stmt = $conn->prepare(
    "SELECT p.id, p.book_id, p.picked_up, p.picked_up_at, b.title, b.sku 
     FROM pickups p 
     JOIN books b ON p.book_id = b.id 
     WHERE p.order_id = ? AND b.deleted_at IS NULL"
);
$stmt->bind_param('i', $order_id);
$stmt->execute();
$result = $stmt->get_result();
$order['pickups'] = $result->fetch_all(MYSQLI_ASSOC);
$stmt->close();

// Fetch download details
$stmt = $conn->prepare(
    "SELECT d.id, d.book_id, d.downloaded_at, b.title, b.sku 
     FROM downloads d 
     JOIN books b ON d.book_id = b.id 
     WHERE d.order_id = ? AND b.deleted_at IS NULL"
);
$stmt->bind_param('i', $order_id);
$stmt->execute();
$result = $stmt->get_result();
$order['downloads'] = $result->fetch_all(MYSQLI_ASSOC);
$stmt->close();

echo json_encode(['success' => true, 'order' => $order]);

$conn->close();
?>