<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user']["id"])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

if (!isset($_GET['order_id']) || !isset($_GET['book_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing order_id or book_id']);
    exit;
}

$order_id = intval($_GET['order_id']);
$book_id = intval($_GET['book_id']);
$user_id = $_SESSION['user']["id"];

// Database connection (adjust credentials)
$db = new mysqli('localhost', 'your_username', 'your_password', 'your_database');
if ($db->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

// Verify order exists, is paid, and belongs to user
$stmt = $db->prepare("
    SELECT o.id
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    WHERE o.id = ? AND o.user_id = ? AND o.status = 'paid' AND oi.book_id = ? AND oi.format = 'softcopy'
");
$stmt->bind_param('iii', $order_id, $user_id, $book_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Access denied or invalid order']);
    $stmt->close();
    $db->close();
    exit;
}

// Log download attempt (optional, if downloads table exists)
$stmt = $db->prepare("INSERT INTO downloads (user_id, order_id, book_id, created_at) VALUES (?, ?, ?, NOW())");
$stmt->bind_param('iii', $user_id, $order_id, $book_id);
$stmt->execute();
$stmt->close();

// Return success (client will handle download)
echo json_encode(['success' => true]);
$db->close();
?>