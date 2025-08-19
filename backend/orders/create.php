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
$items = $data['items'] ?? [];

if (empty($items)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'No items provided']);
    exit;
}

$conn = getDBConnection();
$conn->begin_transaction();

try {
    $total = 0;
    $valid_items = [];
    
    foreach ($items as $item) {
        $book_id = filter_var($item['book_id'] ?? 0, FILTER_VALIDATE_INT);
        $quantity = filter_var($item['quantity'] ?? 0, FILTER_VALIDATE_INT);
        $format = filter_var($item['format'] ?? '', FILTER_SANITIZE_STRING);

        if ($book_id <= 0 || $quantity <= 0 || !in_array($format, ['physical', 'softcopy'])) {
            throw new Exception('Invalid item data');
        }

        $stmt = $conn->prepare("SELECT physical_price, softcopy_price, stock, type FROM books WHERE id = ? AND deleted_at IS NULL");
        $stmt->bind_param("i", $book_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            throw new Exception('Book not found');
        }

        $book = $result->fetch_assoc();
        if ($format === 'physical' && $book['type'] === 'softcopy') {
            throw new Exception('Physical format not available for this book');
        }
        if ($format === 'softcopy' && $book['type'] === 'physical') {
            throw new Exception('Softcopy format not available for this book');
        }
        if ($format === 'physical' && $quantity > $book['stock']) {
            throw new Exception('Insufficient stock for book');
        }
        if ($format === 'physical' && $book['physical_price'] === null) {
            throw new Exception('Physical price not set for this book');
        }
        if ($format === 'softcopy' && $book['softcopy_price'] === null) {
            throw new Exception('Softcopy price not set for this book');
        }

        $price = $format === 'physical' ? $book['physical_price'] : $book['softcopy_price'];
        $valid_items[] = [
            'book_id' => $book_id,
            'quantity' => $quantity,
            'price' => $price,
            'format' => $format
        ];
        $total += $price * $quantity;
        $stmt->close();
    }

    $stmt = $conn->prepare("INSERT INTO orders (user_id, total) VALUES (?, ?)");
    $stmt->bind_param("id", $_SESSION['user']['id'], $total);
    $stmt->execute();
    $order_id = $stmt->insert_id;
    $stmt->close();

    foreach ($valid_items as $item) {
        $stmt = $conn->prepare("INSERT INTO order_items (order_id, book_id, quantity, price, format) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("iiids", $order_id, $item['book_id'], $item['quantity'], $item['price'], $item['format']);
        $stmt->execute();
        $stmt->close();

        if ($item['format'] === 'physical') {
            $stmt = $conn->prepare("UPDATE books SET stock = stock - ? WHERE id = ?");
            $stmt->bind_param("ii", $item['quantity'], $item['book_id']);
            $stmt->execute();
            $stmt->close();
        }
    }

    $stmt = $conn->prepare("DELETE FROM cart WHERE user_id = ?");
    $stmt->bind_param("i", $_SESSION['user']['id']);
    $stmt->execute();
    $stmt->close();

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Order created successfully', 'order_id' => $order_id]);
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
$conn->close();
?>