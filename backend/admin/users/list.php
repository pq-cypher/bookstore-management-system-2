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
$sort = filter_var($_GET['sort'] ?? 'created_at', FILTER_SANITIZE_STRING);
$order = strtoupper(filter_var($_GET['order'] ?? 'DESC', FILTER_SANITIZE_STRING));

// Validate sort field
$validSortFields = ['id', 'full_name', 'email', 'created_at'];
if (!in_array($sort, $validSortFields)) {
    $sort = 'created_at';
}

// Validate order
if (!in_array($order, ['ASC', 'DESC'])) {
    $order = 'DESC';
}

$orderBy = "$sort $order";

$where = "WHERE 1=1";
$params = [];
$types = '';

if ($status && in_array($status, ['active', 'deleted'])) {
    $where .= $status === 'active' ? " AND deleted_at IS NULL" : " AND deleted_at IS NOT NULL";
}

if ($start_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $start_date)) {
    $where .= " AND DATE(created_at) >= ?";
    $params[] = $start_date;
    $types .= 's';
}

if ($end_date && preg_match('/^\d{4}-\d{2}-\d{2}$/', $end_date)) {
    $where .= " AND DATE(created_at) <= ?";
    $params[] = $end_date;
    $types .= 's';
}

if ($search) {
    $where .= " AND (full_name LIKE ? OR email LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $types .= 'ss';
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$stmt = $conn->prepare(
    "SELECT COUNT(*) as total 
     FROM users 
     $where"
);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$total = $stmt->get_result()->fetch_assoc()['total'];
$stmt->close();

$stmt = $conn->prepare(
    "SELECT id, full_name, email, created_at, deleted_at 
     FROM users 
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
$users = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode([
    'success' => true,
    'users' => $users,
    'total' => $total,
    'page' => $page,
    'limit' => $limit
]);

$stmt->close();
$conn->close();
?>