<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (isset($_SESSION['user'])) {
    echo json_encode([
        'success' => true,
        'isAuthenticated' => true,
        'user' => $_SESSION['user']
    ]);
} else {
    echo json_encode([
        'success' => true,
        'isAuthenticated' => false
    ]);
}
?>