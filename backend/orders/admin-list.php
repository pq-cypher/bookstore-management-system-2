<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$page = max(1, filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT));
$limit = max(1, min(100, filter_var($_GET['limit'] ?? 10, FILTER_VALIDATE_INT)));
$offset = ($page - 1) * $limit;
$status = filter_var($_GET['status'] ?? '', FILTER_SANITIZE_STRING);

$where = "WHERE o.deleted_at IS NULL";
$params = [];
$types = '';

if (!empty($status)) {
    $where .= " AND o.status = ?";
    $params[] = $status;
    $types .= 's';
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT COUNT(*) as total FROM orders o $where");
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$total = $stmt->get_result()->fetch_assoc()['total'];
$stmt->close();

$query = "SELECT o.id, o.user_id, u.full_name, o.total, o.status, o.created_at,
          GROUP_CONCAT(oi.book_id) as book_ids,
          GROUP_CONCAT(b.title) as titles,
          GROUP_CONCAT(oi.quantity) as quantities,
          GROUP_CONCAT(oi.format) as formats
          FROM orders o
          JOIN users u ON o.user_id = u.id
          JOIN order_items oi ON o.id = oi.order_id
          JOIN books b ON oi.book_id = b.id
          $where
          GROUP BY o.id
          LIMIT ? OFFSET ?";
$params[] = $limit;
$params[] = $offset;
$types .= 'ii';

$stmt = $conn->prepare($query);
$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();
$orders = $result->fetch_all(MYSQLI_ASSOC);

foreach ($orders as &$order) {
    $order['items'] = array_map(function($id, $title, $quantity, $format) {
        return [
            'book_id' => $id,
            'title' => $title,
            'quantity' => $quantity,
            'format' => $format
        ];
    }, explode(',', $order['book_ids']), explode(',', $order['titles']), explode(',', $order['quantities']), explode(',', $order['formats']));
    unset($order['book_ids'], $order['titles'], $order['quantities'], $order['formats']);
}

echo json_encode([
    'success' => true,
    'orders' => $orders,
    'total' => $total,
    'page' => $page,
    'limit' => $limit
]);
$stmt->close();
$conn->close();
?>