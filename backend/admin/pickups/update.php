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

$pickup_id = filter_var($input['pickup_id'] ?? null, FILTER_VALIDATE_INT);
$picked_up = filter_var($input['picked_up'] ?? null, FILTER_VALIDATE_BOOLEAN);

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

$conn->begin_transaction();

try {
    $picked_up_at = $picked_up ? 'NOW()' : 'NULL';
    $stmt = $conn->prepare(
        "UPDATE pickups SET picked_up = ?, picked_up_at = $picked_up_at 
         WHERE id = ? AND EXISTS (
             SELECT 1 FROM orders o 
             JOIN books b ON b.id = pickups.book_id 
             WHERE o.id = pickups.order_id AND o.deleted_at IS NULL AND b.deleted_at IS NULL
         )"
    );
    $stmt->bind_param('ii', $picked_up, $pickup_id);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {
        $conn->rollback();
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Pickup not found or no changes made']);
        exit;
    }

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Pickup status updated successfully']);
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to update pickup status']);
    error_log($e->getMessage());
}

$stmt->close();
$conn->close();
?>