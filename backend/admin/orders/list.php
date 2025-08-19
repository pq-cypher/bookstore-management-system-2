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
$sort = filter_var($_GET['sort'] ?? 'order_date', FILTER_SANITIZE_STRING);
$order = strtoupper(filter_var($_GET['order'] ?? 'DESC', FILTER_SANITIZE_STRING));

// Validate sort field
$validSortFields = ['id', 'order_date', 'total', 'status'];
if (!in_array($sort, $validSortFields)) {
    $sort = 'order_date';
}

// Validate order
if (!in_array($order, ['ASC', 'DESC'])) {
    $order = 'DESC';
}

$orderBy = "$sort $order";

$where = "WHERE o.user_id = u.id AND o.deleted_at IS NULL";
$params = [];
$types = '';

if ($status && in_array($status, ['pending', 'paid', 'cancelled'])) {
    $where .= " AND o.status = ?";
    $params[] = $status;
    $types .= 's';
}

if ($start_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $start_date)) {
    $where .= " AND DATE(o.created_at) >= ?";
    $params[] = $start_date;
    $types .= 's';
}

if ($end_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $end_date)) {
    $where .= " AND DATE(o.created_at) <= ?";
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
     FROM orders o 
     JOIN users u ON o.user_id = u.id 
     $where"
);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$total = $stmt->get_result()->fetch_assoc()['total'];
$stmt->close();

$stmt = $conn->prepare(
    "SELECT o.id, o.created_at as order_date, o.total, o.status, u.full_name as customer_name 
     FROM orders o 
     JOIN users u ON o.user_id = u.id 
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
$orders = $result->fetch_all(MYSQLI_ASSOC);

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