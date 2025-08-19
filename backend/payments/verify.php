<?php
session_start();
require_once '../config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$reference = filter_var($data['reference'] ?? '', FILTER_SANITIZE_STRING);

if (empty($reference)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid reference']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT p.id, p.order_id, p.amount, o.user_id 
                       FROM payments p 
                       JOIN orders o ON p.order_id = o.id 
                       WHERE p.payment_reference = ? AND p.status = 'pending' AND p.deleted_at IS NULL");
$stmt->bind_param("s", $reference);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Payment not found or already processed']);
    $stmt->close();
    $conn->close();
    exit;
}

$payment = $result->fetch_assoc();
if ($payment['user_id'] !== $_SESSION['user']['id']) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

try {
    $paystack = getPaystack();
    $trx = $paystack->transaction->verify(['reference' => $reference]);

    if ($trx->data->status === 'success' && $trx->data->amount >= $payment['amount'] * 100) {
        $conn->begin_transaction();
        
        $stmt = $conn->prepare("UPDATE payments SET status = 'successful', paid_at = NOW() WHERE id = ?");
        $stmt->bind_param("i", $payment['id']);
        $stmt->execute();
        $stmt->close();

        $stmt = $conn->prepare("UPDATE orders SET status = 'paid' WHERE id = ?");
        $stmt->bind_param("i", $payment['order_id']);
        $stmt->execute();
        $stmt->close();

        $stmt = $conn->prepare("INSERT INTO pickups (order_id, book_id) 
                               SELECT order_id, book_id FROM order_items 
                               WHERE order_id = ? AND format = 'physical'");
        $stmt->bind_param("i", $payment['order_id']);
        $stmt->execute();
        $stmt->close();

        $stmt = $conn->prepare("INSERT INTO downloads (user_id, book_id, order_id) 
                               SELECT ?, book_id, order_id FROM order_items 
                               WHERE order_id = ? AND format = 'softcopy'");
        $stmt->bind_param("ii", $_SESSION['user']['id'], $payment['order_id']);
        $stmt->execute();
        $stmt->close();

        $conn->commit();
        echo json_encode(['success' => true, 'message' => 'Payment verified successfully']);
    } else {
        $stmt = $conn->prepare("UPDATE payments SET status = 'failed' WHERE id = ?");
        $stmt->bind_param("i", $payment['id']);
        $stmt->execute();
        $stmt->close();
        $conn->commit();
        echo json_encode(['success' => false, 'message' => 'Payment failed']);
    }
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Payment verification failed: ' . $e->getMessage()]);
}
$conn->close();
?>