<?php
session_start();
require_once '../../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['admin']['id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON input']);
    exit;
}

$user_id = filter_var($input['user_id'] ?? null, FILTER_VALIDATE_INT);
$full_name = filter_var($input['full_name'] ?? '', FILTER_SANITIZE_STRING);
$email = filter_var($input['email'] ?? '', FILTER_SANITIZE_EMAIL);

if (!$user_id || $user_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
    exit;
}

if (!$full_name) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Full name is required']);
    exit;
}

if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Valid email is required']);
    exit;
}

$conn = getDBConnection();
if (!$conn) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$conn->begin_transaction();

try {
    // Check for duplicate email, respecting unique_email index
    $stmt = $conn->prepare(
        "SELECT id FROM users WHERE email = ? AND id != ? AND (deleted_at IS NULL OR deleted_at > NOW())"
    );
    $stmt->bind_param('si', $email, $user_id);
    $stmt->execute();
    if ($stmt->get_result()->num_rows > 0) {
        $conn->rollback();
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email is already in use']);
        exit;
    }
    $stmt->close();

    $stmt = $conn->prepare(
        "UPDATE users SET full_name = ?, email = ? 
         WHERE id = ?"
    );
    $stmt->bind_param('ssi', $full_name, $email, $user_id);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {
        $conn->rollback();
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'User not found or no changes made']);
        exit;
    }

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'User updated successfully']);
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to update user']);
    error_log($e->getMessage());
}

$stmt->close();
$conn->close();
?>