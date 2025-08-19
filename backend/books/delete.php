<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin'])) {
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
$book_id = filter_var($data['id'] ?? 0, FILTER_VALIDATE_INT);

if ($book_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book ID']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("UPDATE books SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL");
$stmt->bind_param("i", $book_id);
if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => 'Book deleted successfully']);
} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Book not found']);
}
$stmt->close();
$conn->close();
?>