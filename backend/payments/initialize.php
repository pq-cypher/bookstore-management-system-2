<?php
session_start();
require_once '../config.php';

// Generate a unique reference
function generateUniqueReference() {
    return 'TRX_' . time() . '_' . bin2hex(random_bytes(8));
}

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
$order_id = filter_var($data['order_id'] ?? 0, FILTER_VALIDATE_INT);

if ($order_id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid order ID']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT total, status FROM orders WHERE id = ? AND user_id = ? AND deleted_at IS NULL");
$stmt->bind_param("ii", $order_id, $_SESSION['user']['id']);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Order not found']);
    $stmt->close();
    $conn->close();
    exit;
}

$order = $result->fetch_assoc();
if ($order['status'] !== 'pending') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Order cannot be paid']);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

// Dynamically generate callback URL based on current server
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'];
$callback_url = "$protocol://$host/api/payments/callback.php";

// Generate unique reference
$reference = generateUniqueReference();

try {
    $paystack = getPaystack();
    $trx = $paystack->transaction->initialize([
        'amount' => $order['total'] * 100, // Paystack expects amount in kobo
        'email' => $_SESSION['user']['email'],
        'callback_url' => $callback_url,
        'reference' => $reference,
        'metadata' => ['order_id' => $order_id]
    ]);

    $stmt = $conn->prepare("INSERT INTO payments (order_id, amount, payment_reference) VALUES (?, ?, ?)");
    $stmt->bind_param("ids", $order_id, $order['total'], $reference);
    $stmt->execute();
    $stmt->close();

    echo json_encode([
        'success' => true,
        'authorization_url' => $trx->data->authorization_url,
        'reference' => $reference
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Payment initialization failed: ' . $e->getMessage()]);
}
$conn->close();
?>