<?php

require 'vendor/autoload.php';
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/..');
$dotenv->load();

// Database configuration
define('DB_HOST', $_ENV['DB_HOST']);
define('DB_USER', $_ENV['DB_USER']);
define('DB_PASS', $_ENV['DB_PASS']);
define('DB_NAME', $_ENV['DB_NAME']);

// Paystack configuration
define('PAYSTACK_SECRET_KEY', $_ENV['PAYSTACK_SECRET_KEY']);
define('PAYSTACK_PUBLIC_KEY', $_ENV['VITE_PAYSTACK_PUBLIC_KEY']);

// Email configuration for password reset
define('SMTP_HOST', $_ENV['SMTP_HOST']);
define('SMTP_PORT', $_ENV['SMTP_PORT']);
define('SMTP_USER', $_ENV['SMTP_USER']);
define('SMTP_PASS', $_ENV['SMTP_PASS']);
define('FROM_EMAIL', $_ENV['FROM_EMAIL']);

// Initialize database connection
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    return $conn;
}

// Paystack initialization
require_once 'vendor/autoload.php'; // Assumes Paystack PHP SDK is installed via Composer
use Yabacon\Paystack;

function getPaystack() {
    return new Paystack(PAYSTACK_SECRET_KEY);
}
?>