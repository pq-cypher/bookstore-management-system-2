<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

// Check admin authentication
if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$admin_id = $_SESSION['admin']['id'];

// Read JSON input
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON input']);
    exit;
}

// Validate inputs
$book_id = filter_var($input['book_id'] ?? null, FILTER_VALIDATE_INT);
$quantity = filter_var($input['quantity'] ?? null, FILTER_VALIDATE_INT);
$change_type = filter_var($input['change_type'] ?? '', FILTER_SANITIZE_STRING);
$note = filter_var($input['note'] ?? '', FILTER_SANITIZE_STRING);

if (!$book_id || $book_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid book ID']);
    exit;
}

if (!$quantity || $quantity <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Quantity must be a positive number']);
    exit;
}

$valid_change_types = ['add', 'remove', 'update'];
if (!in_array($change_type, $valid_change_types)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid change type']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

// Start transaction
$conn->begin_transaction();

try {
    // Verify book exists and is not deleted
    $stmt = $conn->prepare("SELECT stock FROM books WHERE id = ? AND deleted_at IS NULL");
    $stmt->bind_param('i', $book_id);
    $stmt->execute();
    $result = $stmt->get_result();
    if ($result->num_rows === 0) {
        $conn->rollback();
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Book not found']);
        exit;
    }
    $book = $result->fetch_assoc();
    $current_stock = $book['stock'];
    $stmt->close();

    // Calculate new stock based on change_type
    $new_stock = $current_stock;
    if ($change_type === 'add') {
        $new_stock += $quantity;
    } elseif ($change_type === 'remove') {
        $new_stock -= $quantity;
        if ($new_stock < 0) {
            $conn->rollback();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Insufficient stock for removal']);
            exit;
        }
    } elseif ($change_type === 'update') {
        $new_stock = $quantity;
        if ($new_stock < 0) {
            $conn->rollback();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Stock cannot be negative']);
            exit;
        }
    }

    // Update books stock
    $stmt = $conn->prepare("UPDATE books SET stock = ? WHERE id = ?");
    $stmt->bind_param('ii', $new_stock, $book_id);
    if (!$stmt->execute()) {
        $conn->rollback();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to update stock']);
        exit;
    }
    $stmt->close();

    // Insert into inventory_logs
    $stmt = $conn->prepare(
        "INSERT INTO inventory_logs (book_id, admin_id, change_type, quantity_changed, note) 
         VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->bind_param('iisis', $book_id, $admin_id, $change_type, $quantity, $note);
    if (!$stmt->execute()) {
        $conn->rollback();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to log inventory change']);
        exit;
    }
    $stmt->close();

    // Commit transaction
    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Stock updated successfully']);
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'An error occurred: ' . $e->getMessage()]);
} finally {
    $conn->close();
}
?>