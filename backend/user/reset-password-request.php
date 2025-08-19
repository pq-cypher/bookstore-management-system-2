<?php
session_start();
require_once '../config.php';
require_once '../vendor/autoload.php';
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = filter_var($data['email'] ?? '', FILTER_SANITIZE_EMAIL);

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit;
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND deleted_at IS NULL");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    // Return success to prevent email enumeration
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'OTP sent to your email']);
    $stmt->close();
    $conn->close();
    exit;
}

$user = $result->fetch_assoc();
$otp = sprintf('%06d', mt_rand(100000, 999999));
$expires_at = date('Y-m-d H:i:s', strtotime('+5 minutes'));

$stmt = $conn->prepare("INSERT INTO password_resets (user_id, otp, expires_at) VALUES (?, ?, ?)");
$stmt->bind_param("iss", $user['id'], $otp, $expires_at);
if ($stmt->execute()) {
    try {
        $mailer = new PHPMailer(true);
        $mailer->isSMTP();
        $mailer->Host = SMTP_HOST;
        $mailer->SMTPAuth = true;
        $mailer->Username = SMTP_USER;
        $mailer->Password = SMTP_PASS;
        $mailer->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mailer->Port = SMTP_PORT;
        
        $mailer->setFrom(FROM_EMAIL, 'Assurance Bookshop');
        $mailer->addAddress($email);
        $mailer->isHTML(true);
        $mailer->Subject = 'Password Reset OTP';
        $mailer->Body = "Your OTP for password reset is: <strong>$otp</strong><br>This OTP expires in 5 minutes.";
        $mailer->AltBody = "Your OTP for password reset is: $otp\nThis OTP expires in 5 minutes.";

        $mailer->send();
        echo json_encode(['success' => true, 'message' => 'OTP sent to your email']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to send OTP']);
    }
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to generate OTP']);
}
$stmt->close();
$conn->close();
?>