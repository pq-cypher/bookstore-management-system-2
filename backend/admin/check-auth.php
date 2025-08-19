<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (isset($_SESSION['admin'])) {
    echo json_encode([
        'success' => true,
        'isAuthenticated' => true,
        'admin' => $_SESSION['admin']
    ]);
} else {
    echo json_encode([
        'success' => true,
        'isAuthenticated' => false
    ]);
}
?>