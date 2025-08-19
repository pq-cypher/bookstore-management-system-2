<?php
session_start();
require_once '../../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$pickup_id = filter_var($_GET['pickup_id'] ?? null, FILTER_VALIDATE_INT);

if (!$pickup_id || $pickup_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid pickup ID']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$stmt = $conn->prepare(
    "SELECT p.id, p.order_id, p.book_id, p.picked_up, p.picked_up_at as pickup_date, 
            b.title as book_title, b.sku, u.full_name as customer_name, 
            o.total as order_total, o.status as order_status, o.created_at as order_date 
     FROM pickups p 
     JOIN orders o ON p.order_id = o.id 
     JOIN users u ON o.user_id = u.id 
     JOIN books b ON p.book_id = b.id 
     WHERE p.id = ? AND o.deleted_at IS NULL AND b.deleted_at IS NULL"
);
$stmt->bind_param('i', $pickup_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Pickup not found']);
    exit;
}

$pickup = $result->fetch_assoc();
$stmt->close();

echo json_encode(['success' => true, 'pickup' => $pickup]);

$conn->close();
?>