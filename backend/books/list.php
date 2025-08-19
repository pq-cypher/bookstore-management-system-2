<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

$page = max(1, filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT));
$limit = max(1, min(100, filter_var($_GET['limit'] ?? 10, FILTER_VALIDATE_INT)));
$offset = ($page - 1) * $limit;
$genre = filter_var($_GET['genre'] ?? '', FILTER_SANITIZE_STRING);
$type = filter_var($_GET['type'] ?? '', FILTER_SANITIZE_STRING);
$search = filter_var($_GET['search'] ?? '', FILTER_SANITIZE_STRING);
$sort = filter_var($_GET['sort'] ?? 'title', FILTER_SANITIZE_STRING);
$order = strtoupper(filter_var($_GET['order'] ?? 'ASC', FILTER_SANITIZE_STRING));

// Validate sort field
$validSortFields = ['sku', 'title', 'author', 'genre', 'isbn', 'physical_price', 'softcopy_price', 'stock', 'type', 'created_at'];
if (!in_array($sort, $validSortFields)) {
    $sort = 'title';
}

// Validate order
if (!in_array($order, ['ASC', 'DESC'])) {
    $order = 'ASC';
}

$orderBy = "$sort $order";

$where = "WHERE deleted_at IS NULL";
$params = [];
$types = '';

if (!empty($genre)) {
    $where .= " AND genre = ?";
    $params[] = $genre;
    $types .= 's';
}

if (!empty($type)) {
    if (in_array($type, ['physical', 'softcopy', 'both'])) {
        $where .= " AND type = ?";
        $params[] = $type;
        $types .= 's';
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid book type']);
        exit;
    }
}

if (!empty($search)) {
    $where .= " AND (title LIKE ? OR author LIKE ?)";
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

$stmt = $conn->prepare("SELECT COUNT(*) as total FROM books $where");
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$total = $stmt->get_result()->fetch_assoc()['total'];
$stmt->close();

$stmt = $conn->prepare("SELECT id, sku, title, author, genre, isbn, physical_price, softcopy_price, stock, type, description FROM books $where ORDER BY $orderBy LIMIT ? OFFSET ?");
$params[] = $limit;
$params[] = $offset;
$types .= 'ii';
$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();
$books = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode([
    'success' => true,
    'books' => $books,
    'total' => $total,
    'page' => $page,
    'limit' => $limit
]);

$stmt->close();
$conn->close();
?>