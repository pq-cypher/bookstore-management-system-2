<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT b.id, b.sku, b.title, b.author, b.genre, b.isbn, b.physical_price, b.softcopy_price, b.stock, b.type
                       FROM wishlist w 
                       JOIN books b ON w.book_id = b.id 
                       WHERE w.user_id = ? AND b.deleted_at IS NULL");
$stmt->bind_param("i", $_SESSION['user']['id']);
$stmt->execute();
$result = $stmt->get_result();
$books = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode(['success' => true, 'books' => $books]);
$stmt->close();
$conn->close();
?>