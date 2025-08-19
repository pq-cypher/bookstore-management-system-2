<?php
session_start();
require_once '../../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$page = max(1, filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT));
$limit = max(1, min(100, filter_var($_GET['limit'] ?? 10, FILTER_VALIDATE_INT)));
$offset = ($page - 1) * $limit;
$status = filter_var($_GET['status'] ?? '', FILTER_SANITIZE_STRING);
$start_date = filter_var($_GET['start_date'] ?? '', FILTER_SANITIZE_STRING);
$end_date = filter_var($_GET['end_date'] ?? '', FILTER_SANITIZE_STRING);
$search = filter_var($_GET['search'] ?? '', FILTER_SANITIZE_STRING);
$sort = filter_var($_GET['sort'] ?? 'pickup_date', FILTER_SANITIZE_STRING);
$order = strtoupper(filter_var($_GET['order'] ?? 'DESC', FILTER_SANITIZE_STRING));

// Validate sort field
$validSortFields = ['id', 'order_id', 'pickup_date', 'picked_up'];
if (!in_array($sort, $validSortFields)) {
    $sort = 'pickup_date';
}

// Validate order
if (!in_array($order, ['ASC', 'DESC'])) {
    $order = 'DESC';
}

$orderBy = "$sort $order";

$where = "WHERE p.order_id = o.id AND o.user_id = u.id AND p.book_id = b.id AND p.picked_up IS NOT NULL";
$params = [];
$types = '';

if ($status && in_array($status, ['picked_up', 'not_picked_up'])) {
    $where .= " AND p.picked_up = ?";
    $params[] = $status === 'picked_up' ? 1 : 0;
    $types .= 'i';
}

if ($start_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $start_date)) {
    $where .= " AND DATE(p.picked_up_at) >= ?";
    $params[] = $start_date;
    $types .= 's';
}

if ($end_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $end_date)) {
    $where .= " AND DATE(p.picked_up_at) <= ?";
    $params[] = $end_date;
    $types .= 's';
}

if ($search) {
    $where .= " AND u.full_name LIKE ?";
    $params[] = "%$search%";
    $types .= 's';
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$stmt = $conn->prepare(
    "SELECT COUNT(*) as total 
     FROM pickups p 
     JOIN orders o ON p.order_id = o.id 
     JOIN users u ON o.user_id = u.id 
     JOIN books b ON p.book_id = b.id 
     $where"
);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$total = $stmt->get_result()->fetch_assoc()['total'];
$stmt->close();

$stmt = $conn->prepare(
    "SELECT p.id, p.order_id, p.book_id, p.picked_up, p.picked_up_at as pickup_date, 
            b.title as book_title, b.sku, u.full_name as customer_name 
     FROM pickups p 
     JOIN orders o ON p.order_id = o.id 
     JOIN users u ON o.user_id = u.id 
     JOIN books b ON p.book_id = b.id 
     $where 
     ORDER BY $orderBy 
     LIMIT ? OFFSET ?"
);
$params[] = $limit;
$params[] = $offset;
$types .= 'ii';
$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();
$pickups = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode([
    'success' => true,
    'pickups' => $pickups,
    'total' => $total,
    'page' => $page,
    'limit' => $limit
]);

$stmt->close();
$conn->close();
?>