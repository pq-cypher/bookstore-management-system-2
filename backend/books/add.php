<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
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

$input = json_decode(file_get_contents('php://input'), true);
$required = ['sku', 'title', 'type'];
foreach ($required as $field) {
    if (empty($input[$field])) {
        echo json_encode(['success' => false, 'message' => "Missing required field: $field"]);
        $conn->close();
        exit;
    }
}

try {
    $stmt = $conn->prepare(
        "INSERT INTO books (sku, title, author, genre, isbn, physical_price, softcopy_price, stock, type, description, created_by) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    if (!$stmt) {
        error_log("Prepare failed: " . $conn->error);
        echo json_encode(['success' => false, 'message' => 'Database error']);
        $conn->close();
        exit;
    }
    $stmt->bind_param(
        "sssssddissi",
        $input['sku'],
        $input['title'],
        $input['author'],
        $input['genre'],
        $input['isbn'],
        $input['physical_price'],
        $input['softcopy_price'],
        $input['stock'],
        $input['type'],
        $input['description'],
        $_SESSION['admin']['id']
    );
    $success = $stmt->execute();
    $stmt->close();

    if ($success) {
        echo json_encode(['success' => true, 'message' => 'Book added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add book']);
    }
} catch (Exception $e) {
    error_log("Error adding book: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Failed to add book']);
}

$conn->close();
?>