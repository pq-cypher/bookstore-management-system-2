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
$quantity = filter_var($data['quantity'] ?? 1, FILTER_VALIDATE_INT);
$format = filter_var($data['format'] ?? '', FILTER_SANITIZE_STRING);

if ($book_id <= 0 || $quantity <= 0 || !in_array($format, ['physical', 'softcopy'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book ID, quantity, or format']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT id, stock, type, physical_price, softcopy_price FROM books WHERE id = ? AND deleted_at IS NULL");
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
if ($format === 'physical' && $book['type'] === 'softcopy') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Physical format not available for this book']);
    $stmt->close();
    $conn->close();
    exit;
}
if ($format === 'softcopy' && $book['type'] === 'physical') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Softcopy format not available for this book']);
    $stmt->close();
    $conn->close();
    exit;
}
if ($format === 'physical' && $quantity > $book['stock']) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Insufficient stock']);
    $stmt->close();
    $conn->close();
    exit;
}
if ($format === 'physical' && $book['physical_price'] === null) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Physical price not set for this book']);
    $stmt->close();
    $conn->close();
    exit;
}
if ($format === 'softcopy' && $book['softcopy_price'] === null) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Softcopy price not set for this book']);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

$stmt = $conn->prepare("SELECT id, quantity FROM cart WHERE user_id = ? AND book_id = ? AND format = ?");
$stmt->bind_param("iis", $_SESSION['user']['id'], $book_id, $format);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $cart_item = $result->fetch_assoc();
    $new_quantity = $cart_item['quantity'] + $quantity;
    if ($format === 'physical' && $new_quantity > $book['stock']) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Insufficient stock']);
        $stmt->close();
        $conn->close();
        exit;
    }
    $stmt = $conn->prepare("UPDATE cart SET quantity = ? WHERE id = ?");
    $stmt->bind_param("ii", $new_quantity, $cart_item['id']);
} else {
    $stmt = $conn->prepare("INSERT INTO cart (user_id, book_id, quantity, format) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("iiis", $_SESSION['user']['id'], $book_id, $quantity, $format);
}

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Book added to cart']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to add to cart']);
}
$stmt->close();
$conn->close();
?>