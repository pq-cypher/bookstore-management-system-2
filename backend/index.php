<?php
/**
 * Assurance Bookshop API
 * 
 * This file serves as the entry point and documentation for all API endpoints.
 * All endpoints are located in the /api directory and use POST or GET methods.
 * Authentication is handled via PHP sessions for both users and admins.
 * 
 * Base URL: /api/{endpoint}.php
 * 
 * ENDPOINTS OVERVIEW:
 * 
 * 1. USER AUTHENTICATION
 * - /api/user/register.php (POST)
 *   Input: full_name, email, password
 *   Output: { success: boolean, message: string, user_id?: int }
 *   Process: Registers a new user with hashed password
 * 
 * - /api/user/login.php (POST)
 *   Input: email, password
 *   Output: { success: boolean, message: string, user: { id, full_name, email } }
 *   Process: Authenticates user and starts session
 * 
 * - /api/user/logout.php (POST)
 *   Input: None
 *   Output: { success: boolean, message: string }
 *   Process: Destroys user session
 * 
 * - /api/user/reset-password-request.php (POST)
 *   Input: email
 *   Output: { success: boolean, message: string }
 *   Process: Generates and send password reset OTP to the users email 
 * 
 * - /api/user/reset-password.php (POST)
 *   Input: email. otp, new_password
 *   Output: { success: boolean, message: string }
 *   Process: Checks if the OTP is valid and not expired and then proceeds to reset the password
 * 
 * - /api/user/verify-otp.php (POST)
 *   Input: email, otp 
 *   Output: { success: boolean, message: string }
 *   Process: Checks if the OTP is valid and not expired
 * 
 * - /api/user/check-auth.php (GET)
 *   Input: None (uses session)
 *   Output: { isAuthenticated: boolean, user?: { id, full_name, email } }
 *   Process: Checks if user is logged in
 * 
 * 2. ADMIN AUTHENTICATION
 * - /api/admin/login.php (POST)
 *   Input: email, password
 *   Output: { success: boolean, message: string, admin: { id, full_name, email } }
 *   Process: Authenticates admin and starts session
 * 
 * - /api/admin/logout.php (POST)
 *   Input: None
 *   Output: { success: boolean, message: string }
 *   Process: Destroys admin session
 * 
 * - /api/admin/check-auth.php (GET)
 *   Input: None (uses session)
 *   Output: { isAuthenticated: boolean, admin?: { id, full_name, email } }
 *   Process: Checks if admin is logged in
 * 
 * 3. BOOK MANAGEMENT
 * - /api/books/list.php (GET)
 *   Input: page?, limit?, genre?, search?
 *   Output: { success: boolean, books: array, total: int, page: int, limit: int }
 *   Process: Retrieves paginated list of books with optional filters
 * 
 * - /api/books/get.php (GET)
 *   Input: id
 *   Output: { success: boolean, book: object }
 *   Process: Retrieves single book details
 * 
 * - /api/books/create.php (POST, Admin)
 *   Input: sku, title, author, genre, isbn, price, stock, type, description, image_url, file_url
 *   Output: { success: boolean, message: string, book_id: int }
 *   Process: Creates new book (admin only)
 * 
 * - /api/books/update.php (POST, Admin)
 *   Input: id, sku, title, author, genre, isbn, price, stock, type, description, image_url, file_url
 *   Output: { success: boolean, message: string }
 *   Process: Updates existing book (admin only)
 * 
 * - /api/books/delete.php (POST, Admin)
 *   Input: id
 *   Output: { success: boolean, message: string }
 *   Process: Soft deletes book (admin only)
 * 
 * 4. WISHLIST MANAGEMENT
 * - /api/wishlist/add.php (POST, User)
 *   Input: book_id
 *   Output: { success: boolean, message: string }
 *   Process: Adds book to user's wishlist
 * 
 * - /api/wishlist/remove.php (POST, User)
 *   Input: book_id
 *   Output: { success: boolean, message: string }
 *   Process: Removes book from user's wishlist
 * 
 * - /api/wishlist/list.php (GET, User)
 *   Input: None
 *   Output: { success: boolean, books: array }
 *   Process: Retrieves user's wishlist
 * 
 * 5. CART MANAGEMENT
 * - /api/cart/add.php (POST, User)
 *   Input: book_id, quantity
 *   Output: { success: boolean, message: string }
 *   Process: Adds book to user's cart
 * 
 * - /api/cart/update.php (POST, User)
 *   Input: book_id, quantity
 *   Output: { success: boolean, message: string }
 *   Process: Updates quantity of book in cart
 * 
 * - /api/cart/remove.php (POST, User)
 *   Input: book_id
 *   Output: { success: boolean, message: string }
 *   Process: Removes book from user's cart
 * 
 * - /api/cart/list.php (GET, User)
 *   Input: None
 *   Output: { success: boolean, items: array, total: decimal }
 *   Process: Retrieves user's cart contents
 * 
 * 6. ORDER MANAGEMENT
 * - /api/orders/create.php (POST, User)
 *   Input: items: [{ book_id, quantity, format }]
 *   Output: { success: boolean, message: string, order_id: int }
 *   Process: Creates new order from cart
 * 
 * - /api/orders/list.php (GET, User)
 *   Input: page?, limit?, order_id? status - (pending, paid, cancelled)?
 *   Output:
 *   If order_id is provided: { success: boolean, order: object, message?: string }
 *   If order_id is not provided: { success: boolean, orders: array, total: int, page: int, limit: int, message?: string }
 *   Process: Retrieves user's orders. If order_id is specified, returns details for that specific order, including its items. Otherwise, returns a paginated list of all orders with their items.
 * 
 * - /api/orders/admin-list.php (GET, Admin)
 *   Input: page?, limit?, status?
 *   Output: { success: boolean, orders: array, total: int }
 *   Process: Retrieves all orders for admin
 * 
 * - /api/orders/update-status.php (POST, Admin)
 *   Input: order_id, status
 *   Output: { success: boolean, message: string }
 *   Process: Updates order status (admin only)
 * 
 * 7. PAYMENT MANAGEMENT
 * - /api/payments/initialize.php (POST, User)
 *   Input: order_id
 *   Output: { success: boolean, authorization_url: string, reference: string }
 *   Process: Initializes Paystack payment
 * 
 * - /api/payments/verify.php (POST, User)
 *   Input: reference
 *   Output: { success: boolean, message: string }
 *   Process: Verifies Paystack payment
 * 
 * 8. INVENTORY MANAGEMENT
 * - /api/inventory/update.php (POST, Admin)
 *   Input: book_id, quantity, change_type, note
 *   Output: { success: boolean, message: string }
 *   Process: Updates book inventory and logs change
 * 
 * - /api/inventory/logs.php (GET, Admin)
 *   Input: page?, limit?
 *   Output: { success: boolean, logs: array, total: int }
 *   Process: Retrieves inventory logs
 * 
 * 9. DOWNLOAD MANAGEMENT
 * - /api/downloads/get.php (GET, User)
 *   Input: order_id, book_id
 *   Output: File download or { success: boolean, message: string }
 *   Process: Serves softcopy book file
 * 
 * 10. PICKUP MANAGEMENT
 * - /api/pickups/mark.php (POST, Admin)
 *   Input: order_id, book_id
 *   Output: { success: boolean, message: string }
 *   Process: Marks physical book as picked up
 * 
 * 11. USER MANAGEMENT (ADMIN)
 * - /api/users/list.php (GET, Admin)
 *   Input: page?, limit?
 *   Output: { success: boolean, users: array, total: int }
 *   Process: Retrieves all users
 * 
 * - /api/users/delete.php (POST, Admin)
 *   Input: user_id
 *   Output: { success: boolean, message: string }
 *   Process: Soft deletes user
 * 
 * ERROR HANDLING:
 * - All endpoints return JSON with { success: boolean, message: string }
 * - HTTP status codes: 200 (success), 400 (bad request), 401 (unauthorized), 500 (server error)
 * 
 * SECURITY:
 * - All inputs are sanitized and validated
 * - Passwords are hashed using password_hash()
 * - Paystack payments use secure HTTPS and secret key
 * - SQL injection prevented using prepared statements
 * 
 * DEPENDENCIES:
 * - MySQLi
 * - Paystack PHP SDK
 * - PHP 7.4+
 */
header('Content-Type: application/json');
http_response_code(404);
echo json_encode(['success' => false, 'message' => 'Invalid API endpoint']);
?>