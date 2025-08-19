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
$stmt = $conn->prepare("SELECT c.book_id, c.quantity, c.format, b.sku, b.title, b.author, b.physical_price, b.softcopy_price, b.type, b.stock
                       FROM cart c 
                       JOIN books b ON c.book_id = b.id 
                       WHERE c.user_id = ? AND b.deleted_at IS NULL");
$stmt->bind_param("i", $_SESSION['user']['id']);
$stmt->execute();
$result = $stmt->get_result();
$items = $result->fetch_all(MYSQLI_ASSOC);

$total = 0;
foreach ($items as &$item) {
    $price = $item['format'] === 'physical' ? $item['physical_price'] : $item['softcopy_price'];
    $item['price'] = $price;
    $item['subtotal'] = $price * $item['quantity'];
    $total += $item['subtotal'];
}

echo json_encode([
    'success' => true,
    'items' => $items,
    'total' => $total
]);
$stmt->close();
$conn->close();
?>