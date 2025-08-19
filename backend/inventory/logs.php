<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$page = max(1, filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT));
$limit = max(1, min(100, filter_var($_GET['limit'] ?? 10, FILTER_VALIDATE_INT)));
$offset = ($page - 1) * $limit;
$book_id = filter_var($_GET['book_id'] ?? '', FILTER_VALIDATE_INT);
$change_type = filter_var($_GET['change_type'] ?? '', FILTER_SANITIZE_STRING);
$start_date = filter_var($_GET['start_date'] ?? '', FILTER_SANITIZE_STRING);
$end_date = filter_var($_GET['end_date'] ?? '', FILTER_SANITIZE_STRING);
$sort = filter_var($_GET['sort'] ?? 'changed_at', FILTER_SANITIZE_STRING);
$order = strtoupper(filter_var($_GET['order'] ?? 'DESC', FILTER_SANITIZE_STRING));

// Validate sort field
$validSortFields = ['changed_at', 'quantity_changed', 'change_type'];
if (!in_array($sort, $validSortFields)) {
    $sort = 'changed_at';
}

// Validate order
if (!in_array($order, ['ASC', 'DESC'])) {
    $order = 'DESC';
}

$orderBy = "$sort $order";

$where = "WHERE i.book_id = b.id AND b.deleted_at IS NULL";
$params = [];
$types = '';

if ($book_id) {
    $where .= " AND i.book_id = ?";
    $params[] = $book_id;
    $types .= 'i';
}

if ($change_type && in_array($change_type, ['add', 'remove', 'update'])) {
    $where .= " AND i.change_type = ?";
    $params[] = $change_type;
    $types .= 's';
}

if ($start_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $start_date)) {
    $where .= " AND DATE(i.changed_at) >= ?";
    $params[] = $start_date;
    $types .= 's';
}

if ($end_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $end_date)) {
    $where .= " AND DATE(i.changed_at) <= ?";
    $params[] = $end_date;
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
     FROM inventory_logs i 
     JOIN books b ON i.book_id = b.id 
     LEFT JOIN admins a ON i.admin_id = a.id 
     $where"
);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$total = $stmt->get_result()->fetch_assoc()['total'];
$stmt->close();

$stmt = $conn->prepare(
    "SELECT i.id, i.book_id, b.sku, b.title, a.full_name as admin_name, i.change_type, i.quantity_changed, i.note, i.changed_at 
     FROM inventory_logs i 
     JOIN books b ON i.book_id = b.id 
     LEFT JOIN admins a ON i.admin_id = a.id 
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
$logs = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode([
    'success' => true,
    'logs' => $logs,
    'total' => $total,
    'page' => $page,
    'limit' => $limit
]);

$stmt->close();
$conn->close();
?>