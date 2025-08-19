<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

// Check if user or admin is authenticated
if (!isset($_SESSION['user']['id']) && !isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

// Determine user type and ID
$is_admin = isset($_SESSION['admin']['id']);
$user_id = $is_admin ? null : ($_SESSION['user']['id'] ?? null);

// Handle single order request
if (isset($_GET['order_id'])) {
    $order_id = filter_var($_GET['order_id'], FILTER_VALIDATE_INT);
    if (!$order_id || $order_id <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid order ID']);
        exit;
    }

    $query = "SELECT orders.id, orders.total, orders.status, orders.created_at,
                     GROUP_CONCAT(order_items.book_id) as book_ids,
                     GROUP_CONCAT(books.title) as titles,
                     GROUP_CONCAT(order_items.quantity) as quantities,
                     GROUP_CONCAT(order_items.format) as formats,
                     GROUP_CONCAT(IFNULL(pickups.picked_up, FALSE)) as picked_ups,
                     GROUP_CONCAT(pickups.picked_up_at) as picked_up_ats
              FROM orders
              JOIN order_items ON orders.id = order_items.order_id
              JOIN books ON order_items.book_id = books.id
              LEFT JOIN pickups ON order_items.order_id = pickups.order_id AND order_items.book_id = pickups.book_id
              WHERE orders.id = ? AND orders.deleted_at IS NULL";
    $params = [$order_id];
    $param_types = "i";

    if (!$is_admin) {
        $query .= " AND orders.user_id = ?";
        $params[] = $user_id;
        $param_types .= "i";
    }

    error_log("Single order query: $query, order_id: $order_id" . ($is_admin ? "" : ", user_id: $user_id"));
    
    $stmt = $conn->prepare($query);
    if (!$stmt) {
        error_log("Prepare failed for single order: " . $conn->error);
        echo json_encode(['success' => false, 'message' => 'Database error: Failed to prepare query']);
        $conn->close();
        exit;
    }
    
    $stmt->bind_param($param_types, ...$params);
    $stmt->execute();
    $result = $stmt->get_result();
    $order = $result->fetch_assoc();
    $stmt->close();

    if ($order) {
        $order['items'] = array_map(function($id, $title, $quantity, $format, $picked_up, $picked_up_at) {
            return [
                'book_id' => (int)$id,
                'title' => $title,
                'quantity' => (int)$quantity,
                'format' => $format,
                'picked_up' => $picked_up === '1' || $picked_up === true, // Convert to boolean
                'picked_up_at' => $picked_up_at
            ];
        }, explode(',', $order['book_ids'] ?? ''), 
           explode(',', $order['titles'] ?? ''), 
           explode(',', $order['quantities'] ?? ''), 
           explode(',', $order['formats'] ?? ''),
           explode(',', $order['picked_ups'] ?? ''),
           explode(',', $order['picked_up_ats'] ?? ''));
        unset($order['book_ids'], $order['titles'], $order['quantities'], $order['formats'], $order['picked_ups'], $order['picked_up_ats']);
        echo json_encode(['success' => true, 'order' => $order]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Order not found']);
    }
    $conn->close();
    exit;
}

// Handle paginated orders with optional status filter
$page = max(1, filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT));
$limit = max(1, min(100, filter_var($_GET['limit'] ?? 10, FILTER_VALIDATE_INT)));
$status = isset($_GET['status']) ? filter_var($_GET['status'], FILTER_SANITIZE_STRING) : null;
$offset = ($page - 1) * $limit;

// Validate status
$valid_statuses = ['pending', 'paid', 'cancelled'];
if ($status && !in_array($status, $valid_statuses)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid status filter']);
    exit;
}

// Build WHERE clause
$where_clause = "WHERE orders.deleted_at IS NULL";
$params = [];
$param_types = "";

if (!$is_admin) {
    $where_clause .= " AND orders.user_id = ?";
    $params[] = $user_id;
    $param_types .= "i";
}

if ($status) {
    $where_clause .= " AND orders.status = ?";
    $params[] = $status;
    $param_types .= "s";
}

// Get total count
$count_query = "SELECT COUNT(*) as total FROM orders $where_clause";
error_log("Count query: $count_query" . ($is_admin ? "" : ", user_id: $user_id") . ($status ? ", status: $status" : ""));
$stmt = $conn->prepare($count_query);
if (!$stmt) {
    error_log("Prepare failed for count query: " . $conn->error);
    echo json_encode(['success' => false, 'message' => 'Database error: Failed to prepare count query']);
    $conn->close();
    exit;
}
if ($params) {
    $stmt->bind_param($param_types, ...$params);
}
$stmt->execute();
$total = $stmt->get_result()->fetch_assoc()['total'];
$stmt->close();

// Fetch orders
$query = "SELECT orders.id, orders.total, orders.status, orders.created_at,
                 GROUP_CONCAT(order_items.book_id) as book_ids,
                 GROUP_CONCAT(books.title) as titles,
                 GROUP_CONCAT(order_items.quantity) as quantities,
                 GROUP_CONCAT(order_items.format) as formats
          FROM orders
          JOIN order_items ON orders.id = order_items.order_id
          JOIN books ON order_items.book_id = books.id
          $where_clause
          GROUP BY orders.id
          LIMIT ? OFFSET ?";
error_log("Main query: $query" . ($is_admin ? "" : ", user_id: $user_id") . ($status ? ", status: $status" : "") . ", limit: $limit, offset: $offset");
$stmt = $conn->prepare($query);
if (!$stmt) {
    error_log("Prepare failed for main query: " . $conn->error);
    echo json_encode(['success' => false, 'message' => 'Database error: Failed to prepare main query']);
    $conn->close();
    exit;
}
$params[] = $limit;
$params[] = $offset;
$param_types .= "ii";
$stmt->bind_param($param_types, ...$params);
$stmt->execute();
$result = $stmt->get_result();
$orders = $result->fetch_all(MYSQLI_ASSOC);
$stmt->close();

foreach ($orders as &$order) {
    $order['items'] = array_map(function($id, $title, $quantity, $format) {
        return [
            'book_id' => (int)$id,
            'title' => $title,
            'quantity' => (int)$quantity,
            'format' => $format
        ];
    }, explode(',', $order['book_ids'] ?? ''), 
       explode(',', $order['titles'] ?? ''), 
       explode(',', $order['quantities'] ?? ''), 
       explode(',', $order['formats'] ?? ''));
    unset($order['book_ids'], $order['titles'], $order['quantities'], $order['formats']);
}

echo json_encode([
    'success' => true,
    'orders' => $orders,
    'total' => $total,
    'page' => $page,
    'limit' => $limit
]);
$conn->close();
?>