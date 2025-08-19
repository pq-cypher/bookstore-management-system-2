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
$otp = filter_var($data['otp'] ?? '', FILTER_SANITIZE_STRING);
$new_password = $data['new_password'] ?? '';

if (empty($email) || empty($otp) || empty($new_password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'All fields are required']);
    exit;
}

if (strlen($new_password) < 8) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters']);
    exit;
}

if (!isset($_SESSION['reset_email']) || !isset($_SESSION['reset_otp']) ||
    $_SESSION['reset_email'] !== $email || $_SESSION['reset_otp'] !== $otp) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid session data']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT user_id FROM password_resets WHERE otp = ? AND expires_at > NOW()");
$stmt->bind_param("s", $otp);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid or expired OTP']);
    $stmt->close();
    $conn->close();
    exit;
}

$user = $result->fetch_assoc();
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND id = ? AND deleted_at IS NULL");
$stmt->bind_param("si", $email, $user['user_id']);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email or user']);
    $stmt->close();
    $conn->close();
    exit;
}

$password_hash = password_hash($new_password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
$stmt->bind_param("si", $password_hash, $user['user_id']);
if ($stmt->execute()) {
    $stmt = $conn->prepare("DELETE FROM password_resets WHERE otp = ?");
    $stmt->bind_param("s", $otp);
    $stmt->execute();
    unset($_SESSION['reset_email'], $_SESSION['reset_otp']);
    echo json_encode(['success' => true, 'message' => 'Password reset successful']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Password reset failed']);
}
$stmt->close();
$conn->close();
?>