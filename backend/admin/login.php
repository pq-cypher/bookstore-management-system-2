<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = filter_var($data['email'] ?? '', FILTER_SANITIZE_EMAIL);
$password = $data['password'] ?? '';

if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'All fields are required']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT id, full_name, email, password_hash FROM admins WHERE email = ? AND deleted_at IS NULL");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
    $stmt->close();
    $conn->close();
    exit;
}

$admin = $result->fetch_assoc();
if (password_verify($password, $admin['password_hash'])) {
    $_SESSION['admin'] = [
        'id' => $admin['id'],
        'full_name' => $admin['full_name'],
        'email' => $admin['email']
    ];
    unset($admin['password_hash']);
    echo json_encode(['success' => true, 'message' => 'Login successful', 'admin' => $admin]);
} else {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
}
$stmt->close();
$conn->close();
?>