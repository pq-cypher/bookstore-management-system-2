<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$book_id = filter_var($data['book_id'] ?? 0, FILTER_VALIDATE_INT);

if ($book_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book ID']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT id FROM books WHERE id = ? AND deleted_at IS NULL");
$stmt->bind_param("i", $book_id);
$stmt->execute();
if ($stmt->get_result()->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Book not found']);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

$stmt = $conn->prepare("SELECT id FROM wishlist WHERE user_id = ? AND book_id = ?");
$stmt->bind_param("ii", $_SESSION['user']['id'], $book_id);
$stmt->execute();
if ($stmt->get_result()->num_rows > 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Book already in wishlist']);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

$stmt = $conn->prepare("INSERT INTO wishlist (user_id, book_id) VALUES (?, ?)");
$stmt->bind_param("ii", $_SESSION['user']['id'], $book_id);
if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Book added to wishlist']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to add to wishlist']);
}
$stmt->close();
$conn->close();
?>