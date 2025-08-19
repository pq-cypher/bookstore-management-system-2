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

try {
    // Total books
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM books WHERE deleted_at IS NULL");
    $stmt->execute();
    $totalBooks = $stmt->get_result()->fetch_assoc()['total'];
    $stmt->close();

    // Total orders
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM orders WHERE deleted_at IS NULL");
    $stmt->execute();
    $totalOrders = $stmt->get_result()->fetch_assoc()['total'];
    $stmt->close();

    // Low stock books (stock < 5)
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM books WHERE stock < 5 AND deleted_at IS NULL");
    $stmt->execute();
    $lowStockBooks = $stmt->get_result()->fetch_assoc()['total'];
    $stmt->close();

    // Total users
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM users WHERE deleted_at IS NULL");
    $stmt->execute();
    $totalUsers = $stmt->get_result()->fetch_assoc()['total'];
    $stmt->close();

    // Total revenue (from paid orders)
    $stmt = $conn->prepare("SELECT SUM(total) as total FROM orders WHERE status = 'paid' AND deleted_at IS NULL");
    $stmt->execute();
    $totalRevenue = $stmt->get_result()->fetch_assoc()['total'] ?? 0;
    $stmt->close();

    echo json_encode([
        'success' => true,
        'metrics' => [
            'totalBooks' => $totalBooks,
            'totalOrders' => $totalOrders,
            'lowStockBooks' => $lowStockBooks,
            'totalUsers' => $totalUsers,
            'totalRevenue' => $totalRevenue,
        ],
    ]);
} catch (Exception $e) {
    error_log("Error in dashboard: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Failed to load dashboard data']);
}

$conn->close();
?>