<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$required_fields = ['id', 'sku', 'title', 'type'];

foreach ($required_fields as $field) {
    if (!isset($input[$field]) || empty(trim($input[$field]))) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => ucfirst($field) . ' is required']);
        exit;
    }
}

$book_id = filter_var($input['id'], FILTER_VALIDATE_INT);
if (!$book_id || $book_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book ID']);
    exit;
}

$allowed_types = ['physical', 'softcopy', 'both'];
if (!in_array($input['type'], $allowed_types)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book type']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

// Verify book exists
$stmt = $conn->prepare("SELECT id FROM books WHERE id = ? AND deleted_at IS NULL");
$stmt->bind_param("i", $book_id);
$stmt->execute();
if (!$stmt->get_result()->fetch_assoc()) {
    $stmt->close();
    $conn->close();
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Book not found']);
    exit;
}
$stmt->close();

// Validate SKU and ISBN uniqueness
$stmt = $conn->prepare("SELECT id FROM books WHERE sku = ? AND id != ? AND deleted_at IS NULL");
$stmt->bind_param("si", $input['sku'], $book_id);
$stmt->execute();
if ($stmt->get_result()->fetch_assoc()) {
    $stmt->close();
    $conn->close();
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'SKU already exists']);
    exit;
}
$stmt->close();

if (!empty($input['isbn'])) {
    $stmt = $conn->prepare("SELECT id FROM books WHERE isbn = ? AND id != ? AND deleted_at IS NULL");
    $stmt->bind_param("si", $input['isbn'], $book_id);
    $stmt->execute();
    if ($stmt->get_result()->fetch_assoc()) {
        $stmt->close();
        $conn->close();
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'ISBN already exists']);
        exit;
    }
    $stmt->close();
}

$physical_price = isset($input['physical_price']) && is_numeric($input['physical_price']) ? $input['physical_price'] : null;
$softcopy_price = isset($input['softcopy_price']) && is_numeric($input['softcopy_price']) ? $input['softcopy_price'] : null;
$stock = isset($input['stock']) && is_numeric($input['stock']) ? (int)$input['stock'] : 0;

if ($input['type'] === 'physical' && $physical_price === null) {
    $conn->close();
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Physical price is required for physical books']);
    exit;
}
if ($input['type'] === 'softcopy' && $softcopy_price === null) {
    $conn->close();
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Softcopy price is required for softcopy books']);
    exit;
}
if ($input['type'] === 'both' && ($physical_price === null || $softcopy_price === null)) {
    $conn->close();
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Both physical and softcopy prices are required']);
    exit;
}

$stmt = $conn->prepare(
    "UPDATE books SET sku = ?, title = ?, author = ?, genre = ?, isbn = ?, physical_price = ?, softcopy_price = ?, stock = ?, type = ?, description = ? 
     WHERE id = ? AND deleted_at IS NULL"
);
$stmt->bind_param(
    "sssssddissi",
    $input['sku'],
    $input['title'],
    $input['author'],
    $input['genre'],
    $input['isbn'],
    $physical_price,
    $softcopy_price,
    $stock,
    $input['type'],
    $input['description'],
    $book_id
);

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => true, 'message' => 'Book updated successfully']);
} else {
    $stmt->close();
    $conn->close();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to update book']);
}
?>