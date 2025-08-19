<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

$book_id = filter_var($_GET['id'] ?? 0, FILTER_VALIDATE_INT);

if ($book_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book ID']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT id, sku, title, author, genre, isbn, physical_price, softcopy_price, stock, type, description FROM books WHERE id = ? AND deleted_at IS NULL");
$stmt->bind_param("i", $book_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Book not found']);
    $stmt->close();
    $conn->close();
    exit;
}

$book = $result->fetch_assoc();
echo json_encode(['success' => true, 'book' => $book]);
$stmt->close();
$conn->close();
?>