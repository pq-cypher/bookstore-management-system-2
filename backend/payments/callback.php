<?php
session_start();
require_once '../config.php';

header('Content-Type: text/html');

$reference = filter_var($_GET['reference'] ?? '', FILTER_SANITIZE_STRING);

if (empty($reference)) {
    header('Location: /user/checkout?error=' . urlencode('Invalid payment reference'));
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
    $stmt->close();
    $conn->close();
    header('Location: /user/checkout?error=' . urlencode('Payment not found or already processed'));
    exit;
}

$payment = $result->fetch_assoc();
if ($payment['user_id'] !== ($_SESSION['user']['id'] ?? 0)) {
    $stmt->close();
    $conn->close();
    header('Location: /user/checkout?error=' . urlencode('Unauthorized access'));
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
        $stmt->bind_param("ii", $payment['user_id'], $payment['order_id']);
        $stmt->execute();
        $stmt->close();

        $conn->commit();
        header('Location: /user/orders?showModal=true&orderId=' . $payment['order_id']);
    } else {
        $stmt = $conn->prepare("UPDATE payments SET status = 'failed' WHERE id = ?");
        $stmt->bind_param("i", $payment['id']);
        $stmt->execute();
        $stmt->close();
        $conn->commit();
        header('Location: /user/checkout?error=' . urlencode('Payment failed'));
    }
} catch (Exception $e) {
    $conn->rollback();
    $conn->close();
    header('Location: /user/checkout?error=' . urlencode('Payment verification failed: ' . $e->getMessage()));
}
$conn->close();
?>