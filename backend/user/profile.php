<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user']['id'])) {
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

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $conn->prepare("SELECT full_name, email, created_at FROM users WHERE id = ? AND deleted_at IS NULL");
    if (!$stmt) {
        error_log("Prepare failed: " . $conn->error);
        echo json_encode(['success' => false, 'message' => 'Database error']);
        $conn->close();
        exit;
    }
    $stmt->bind_param("i", $_SESSION['user']['id']);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();
    $stmt->close();

    if ($user) {
        echo json_encode(['success' => true, 'user' => $user]);
    } else {
        echo json_encode(['success' => false, 'message' => 'User not found']);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (isset($input['full_name'], $input['email'])) {
        // Update profile
        $stmt = $conn->prepare("UPDATE users SET full_name = ?, email = ? WHERE id = ? AND deleted_at IS NULL");
        if (!$stmt) {
            error_log("Prepare failed: " . $conn->error);
            echo json_encode(['success' => false, 'message' => 'Database error']);
            $conn->close();
            exit;
        }
        $stmt->bind_param("ssi", $input['full_name'], $input['email'], $_SESSION['user']['id']);
        $success = $stmt->execute();
        $stmt->close();

        if ($success) {
            $_SESSION['user']['full_name'] = $input['full_name'];
            $_SESSION['user']['email'] = $input['email'];
            echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to update profile']);
        }
    } elseif (isset($input['current_password'], $input['new_password'])) {
        // Update password
        $stmt = $conn->prepare("SELECT password_hash FROM users WHERE id = ? AND deleted_at IS NULL");
        if (!$stmt) {
            error_log("Prepare failed: " . $conn->error);
            echo json_encode(['success' => false, 'message' => 'Database error']);
            $conn->close();
            exit;
        }
        $stmt->bind_param("i", $_SESSION['user']['id']);
        $stmt->execute();
        $result = $stmt->get_result();
        $user = $result->fetch_assoc();
        $stmt->close();

        if ($user && password_verify($input['current_password'], $user['password_hash'])) {
            $new_password_hash = password_hash($input['new_password'], PASSWORD_DEFAULT);
            $stmt = $conn->prepare("UPDATE users SET password_hash = ? WHERE id = ? AND deleted_at IS NULL");
            if (!$stmt) {
                error_log("Prepare failed: " . $conn->error);
                echo json_encode(['success' => false, 'message' => 'Database error']);
                $conn->close();
                exit;
            }
            $stmt->bind_param("si", $new_password_hash, $_SESSION['user']['id']);
            $success = $stmt->execute();
            $stmt->close();

            if ($success) {
                echo json_encode(['success' => true, 'message' => 'Password updated successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to update password']);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'Current password is incorrect']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid input']);
    }
}

$conn->close();
?>