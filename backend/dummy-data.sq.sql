-- Insert Users (10 users, 2 soft-deleted)
INSERT INTO users (full_name, email, password_hash, created_at, deleted_at) VALUES
('Chinwe Okeke', 'chinwe.okeke@gmail.com', '$2y$10$abc123...', '2025-01-01 08:00:00', NULL),
('Abdul Musa', 'abdul.musa@yahoo.com', '$2y$10$def456...', '2025-01-02 09:00:00', NULL),
('Funmi Adebayo', 'funmi.adebayo@outlook.com', '$2y$10$ghi789...', '2025-01-03 10:00:00', NULL),
('Emeka Nwosu', 'emeka.nwosu@gmail.com', '$2y$10$jkl012...', '2025-01-04 11:00:00', NULL),
('Aisha Bello', 'aisha.bello@gmail.com', '$2y$10$mno345...', '2025-01-05 12:00:00', NULL),
('Tunde Ogunleye', 'tunde.ogunleye@yahoo.com', '$2y$10$pqr678...', '2025-01-06 13:00:00', NULL),
('Ngozi Eze', 'ngozi.eze@outlook.com', '$2y$10$stu901...', '2025-01-07 14:00:00', NULL),
('Ifeanyi Okoro', 'ifeanyi.okoro@gmail.com', '$2y$10$vwx234...', '2025-01-08 15:00:00', NULL),
('Zainab Ibrahim', 'zainab.ibrahim@yahoo.com', '$2y$10$yza567...', '2025-01-09 16:00:00', '2025-06-01 10:00:00'),
('Chukwudi Obi', 'chukwudi.obi@gmail.com', '$2y$10$bcd890...', '2025-01-10 17:00:00', '2025-07-01 11:00:00');

-- Insert Admins (2 admins, 1 soft-deleted)
INSERT INTO admins (full_name, email, password_hash, created_at, deleted_at) VALUES
('Olumide Afolabi', 'olumide.afolabi@bookstore.ng', '$2y$10$admin123...', '2025-01-01 07:00:00', NULL),
('Fatima Lawal', 'fatima.lawal@bookstore.ng', '$2y$10$admin456...', '2025-01-02 07:30:00', '2025-06-01 09:00:00');

-- Insert Books (10 books, 3 physical, 3 softcopy, 4 both, 2 soft-deleted)
INSERT INTO books (sku, title, author, genre, isbn, physical_price, softcopy_price, stock, type, description, created_by, created_at, deleted_at) VALUES
('B001', 'Things Fall Apart', 'Chinua Achebe', 'Fiction', '9780385474542', 5000.00, 3000.00, 50, 'both', 'Classic Nigerian novel about Igbo culture.', 1, '2025-01-01 09:00:00', NULL),
('B002', 'Half of a Yellow Sun', 'Chimamanda Ngozi Adichie', 'Historical Fiction', '9781400095209', 6000.00, 3500.00, 30, 'both', 'A story of the Biafran War.', 1, '2025-01-02 09:30:00', NULL),
('B003', 'Purple Hibiscus', 'Chimamanda Ngozi Adichie', 'Fiction', '9781616202415', 4500.00, NULL, 20, 'physical', 'A coming-of-age story in Nigeria.', 1, '2025-01-03 10:00:00', NULL),
('B004', 'The Joys of Motherhood', 'Buchi Emecheta', 'Fiction', '9780435909727', NULL, 2500.00, 0, 'softcopy', 'Explores motherhood in colonial Nigeria.', 1, '2025-01-04 10:30:00', NULL),
('B005', 'Arrow of God', 'Chinua Achebe', 'Fiction', '9780385014809', 5500.00, 3200.00, 15, 'both', 'Conflict between tradition and colonialism.', 1, '2025-01-05 11:00:00', NULL),
('B006', 'Efuru', 'Flora Nwapa', 'Fiction', '9780435900267', 4000.00, NULL, 10, 'physical', 'First novel by a Nigerian woman.', 1, '2025-01-06 11:30:00', NULL),
('B007', 'So Long a Letter', 'Mariama Bâ', 'Fiction', '9780435905552', NULL, 2000.00, 0, 'softcopy', 'A Senegalese novel on women’s rights.', 1, '2025-01-07 12:00:00', NULL),
('B008', 'The Fishermen', 'Chigozie Obioma', 'Fiction', '9780316387149', 4800.00, 2800.00, 25, 'both', 'A tale of brotherhood in Nigeria.', 1, '2025-01-08 12:30:00', NULL),
('B009', 'A Man of the People', 'Chinua Achebe', 'Fiction', '9780385086165', 5200.00, NULL, 0, 'physical', 'Political satire on corruption.', 1, '2025-01-09 13:00:00', '2025-06-01 12:00:00'),
('B010', 'Americanah', 'Chimamanda Ngozi Adichie', 'Fiction', '9780307455925', NULL, 3000.00, 0, 'softcopy', 'A story of love and identity.', 1, '2025-01-10 13:30:00', '2025-07-01 13:00:00'),
('B0011', 'Love in Lagos', 'Adaobi Nwafor', 'romantic', '9781234567890', 1500.00, 1000.00, 50, 'both', 'A heartfelt romance set in the bustling city of Lagos.', 1, '2025-07-01 14:00:00'),
('B0012', 'The Abuja Conspiracy', 'Tunde Lawal', 'crime', '9780987654321', 2000.00, NULL, 30, 'physical', 'A thrilling crime novel unraveling a political conspiracy.', 1, '2025-07-02 16:00:00'),
('B0013', 'Stars of Tomorrow', 'Ngozi Umeh', 'sci-fi', '9781122334455', NULL, 1800.00, 0, 'softcopy', 'A futuristic journey through a galaxy of possibilities.', 2, '2025-07-03 10:00:00');

-- Insert Wishlist (30 entries, including deleted users/books)
INSERT INTO wishlist (user_id, book_id, created_at) VALUES
(1, 1, '2025-02-01 08:00:00'), (1, 2, '2025-02-01 08:05:00'), (1, 5, '2025-02-01 08:10:00'),
(2, 3, '2025-02-02 09:00:00'), (2, 4, '2025-02-02 09:05:00'), (2, 8, '2025-02-02 09:10:00'),
(3, 1, '2025-02-03 10:00:00'), (3, 6, '2025-02-03 10:05:00'), (3, 7, '2025-02-03 10:10:00'),
(4, 2, '2025-02-04 11:00:00'), (4, 5, '2025-02-04 11:05:00'), (4, 8, '2025-02-04 11:10:00'),
(5, 3, '2025-02-05 12:00:00'), (5, 4, '2025-02-05 12:05:00'), (5, 6, '2025-02-05 12:10:00'),
(6, 1, '2025-02-06 13:00:00'), (6, 7, '2025-02-06 13:05:00'), (6, 8, '2025-02-06 13:10:00'),
(7, 2, '2025-02-07 14:00:00'), (7, 5, '2025-02-07 14:05:00'), (7, 6, '2025-02-07 14:10:00'),
(8, 3, '2025-02-08 15:00:00'), (8, 4, '2025-02-08 15:05:00'), (8, 7, '2025-02-08 15:10:00'),
(9, 9, '2025-02-09 16:00:00'), (9, 10, '2025-02-09 16:05:00'), (9, 1, '2025-02-09 16:10:00'),
(10, 9, '2025-02-10 17:00:00'), (10, 10, '2025-02-10 17:05:00'), (10, 2, '2025-02-10 17:10:00');

-- Insert Cart (30 entries, physical/softcopy, including deleted users/books)
INSERT INTO cart (user_id, book_id, quantity, format, added_at) VALUES
(1, 1, 2, 'physical', '2025-03-01 08:00:00'), (1, 2, 1, 'softcopy', '2025-03-01 08:05:00'),
(2, 3, 3, 'physical', '2025-03-02 09:00:00'), (2, 4, 1, 'softcopy', '2025-03-02 09:05:00'),
(3, 5, 2, 'physical', '2025-03-03 10:00:00'), (3, 7, 1, 'softcopy', '2025-03-03 10:05:00'),
(4, 1, 1, 'softcopy', '2025-03-04 11:00:00'), (4, 8, 2, 'physical', '2025-03-04 11:05:00'),
(5, 2, 1, 'softcopy', '2025-03-05 12:00:00'), (5, 6, 2, 'physical', '2025-03-05 12:05:00'),
(6, 3, 1, 'physical', '2025-03-06 13:00:00'), (6, 4, 1, 'softcopy', '2025-03-06 13:05:00'),
(7, 5, 2, 'physical', '2025-03-07 14:00:00'), (7, 7, 1, 'softcopy', '2025-03-07 14:05:00'),
(8, 1, 1, 'physical', '2025-03-08 15:00:00'), (8, 8, 1, 'softcopy', '2025-03-08 15:05:00'),
(9, 9, 1, 'physical', '2025-03-09 16:00:00'), (9, 10, 1, 'softcopy', '2025-03-09 16:05:00'),
(10, 9, 1, 'physical', '2025-03-10 17:00:00'), (10, 10, 1, 'softcopy', '2025-03-10 17:05:00'),
(1, 5, 1, 'softcopy', '2025-03-11 08:00:00'), (2, 6, 2, 'physical', '2025-03-11 09:00:00'),
(3, 8, 1, 'softcopy', '2025-03-12 10:00:00'), (4, 2, 2, 'physical', '2025-03-12 11:00:00'),
(5, 3, 1, 'physical', '2025-03-13 12:00:00'), (6, 4, 1, 'softcopy', '2025-03-13 13:00:00'),
(7, 1, 2, 'physical', '2025-03-14 14:00:00'), (8, 5, 1, 'softcopy', '2025-03-14 15:00:00'),
(9, 7, 1, 'softcopy', '2025-03-15 16:00:00'), (10, 8, 1, 'physical', '2025-03-15 17:00:00');

-- Insert Orders (20 orders, covering pending, paid, cancelled, 2 soft-deleted)
INSERT INTO orders (user_id, total, status, created_at, deleted_at) VALUES
(1, 13000.00, 'paid', '2025-04-01 08:00:00', NULL),
(2, 4500.00, 'pending', '2025-04-02 09:00:00', NULL),
(3, 9000.00, 'paid', '2025-04-03 10:00:00', NULL),
(4, 7500.00, 'cancelled', '2025-04-04 11:00:00', NULL),
(5, 11000.00, 'paid', '2025-04-05 12:00:00', NULL),
(6, 3000.00, 'pending', '2025-04-06 13:00:00', NULL),
(7, 8200.00, 'paid', '2025-04-07 14:00:00', NULL),
(8, 6000.00, 'cancelled', '2025-04-08 15:00:00', NULL),
(9, 5200.00, 'paid', '2025-04-09 16:00:00', '2025-06-01 10:00:00'),
(10, 2800.00, 'pending', '2025-04-10 17:00:00', '2025-07-01 11:00:00'),
(1, 10500.00, 'paid', '2025-04-11 08:00:00', NULL),
(2, 3500.00, 'pending', '2025-04-12 09:00:00', NULL),
(3, 9600.00, 'paid', '2025-04-13 10:00:00', NULL),
(4, 4000.00, 'cancelled', '2025-04-14 11:00:00', NULL),
(5, 6000.00, 'paid', '2025-04-15 12:00:00', NULL),
(6, 2500.00, 'pending', '2025-04-16 13:00:00', NULL),
(7, 11000.00, 'paid', '2025-04-17 14:00:00', NULL),
(8, 5000.00, 'cancelled', '2025-04-18 15:00:00', NULL),
(9, 3000.00, 'paid', '2025-04-19 16:00:00', NULL),
(10, 4500.00, 'pending', '2025-04-20 17:00:00', NULL);

-- Insert Order Items (40 items, tied to orders, physical/softcopy, respecting stock)
INSERT INTO order_items (order_id, book_id, quantity, price, format, deleted_at) VALUES
(1, 1, 2, 5000.00, 'physical', NULL), (1, 2, 1, 3500.00, 'softcopy', NULL),
(2, 3, 1, 4500.00, 'physical', NULL),
(3, 5, 1, 5500.00, 'physical', NULL), (3, 7, 1, 2000.00, 'softcopy', NULL),
(4, 6, 1, 4000.00, 'physical', NULL), (4, 4, 1, 2500.00, 'softcopy', NULL),
(5, 8, 2, 2800.00, 'softcopy', NULL), (5, 1, 1, 5000.00, 'physical', NULL),
(6, 4, 1, 2500.00, 'softcopy', NULL),
(7, 2, 1, 6000.00, 'physical', NULL), (7, 5, 1, 2200.00, 'softcopy', NULL),
(8, 3, 1, 4500.00, 'physical', NULL), (8, 7, 1, 2000.00, 'softcopy', NULL),
(9, 9, 1, 5200.00, 'physical', '2025-06-01 10:00:00'),
(10, 10, 1, 2800.00, 'softcopy', '2025-07-01 11:00:00'),
(11, 1, 1, 5000.00, 'physical', NULL), (11, 8, 1, 2800.00, 'softcopy', NULL),
(12, 2, 1, 3500.00, 'softcopy', NULL),
(13, 5, 1, 5500.00, 'physical', NULL), (13, 4, 1, 2500.00, 'softcopy', NULL),
(14, 6, 1, 4000.00, 'physical', NULL),
(15, 3, 1, 4500.00, 'physical', NULL), (15, 7, 1, 2000.00, 'softcopy', NULL),
(16, 4, 1, 2500.00, 'softcopy', NULL),
(17, 1, 2, 5000.00, 'physical', NULL), (17, 2, 1, 3500.00, 'softcopy', NULL),
(18, 8, 1, 2800.00, 'softcopy', NULL), (18, 6, 1, 4000.00, 'physical', NULL),
(19, 7, 1, 2000.00, 'softcopy', NULL), (19, 5, 1, 2200.00, 'softcopy', NULL),
(20, 3, 1, 4500.00, 'physical', NULL),
(1, 8, 1, 2800.00, 'softcopy', NULL), (3, 2, 1, 3500.00, 'softcopy', NULL),
(5, 6, 1, 4000.00, 'physical', NULL), (7, 4, 1, 2500.00, 'softcopy', NULL),
(11, 5, 1, 2200.00, 'softcopy', NULL), (13, 8, 1, 2800.00, 'softcopy', NULL),
(15, 1, 1, 5000.00, 'physical', NULL), (17, 3, 1, 4500.00, 'physical', NULL);

-- Insert Payments (20 payments, covering pending, successful, failed, 2 soft-deleted)
INSERT INTO payments (order_id, amount, status, payment_reference, paid_at, deleted_at) VALUES
(1, 13000.00, 'successful', 'PAY_REF_001', '2025-04-01 08:30:00', NULL),
(2, 4500.00, 'pending', 'PAY_REF_002', NULL, NULL),
(3, 9000.00, 'successful', 'PAY_REF_003', '2025-04-03 10:30:00', NULL),
(4, 7500.00, 'failed', 'PAY_REF_004', NULL, NULL),
(5, 11000.00, 'successful', 'PAY_REF_005', '2025-04-05 12:30:00', NULL),
(6, 3000.00, 'pending', 'PAY_REF_006', NULL, NULL),
(7, 8200.00, 'successful', 'PAY_REF_007', '2025-04-07 14:30:00', NULL),
(8, 6000.00, 'failed', 'PAY_REF_008', NULL, NULL),
(9, 5200.00, 'successful', 'PAY_REF_009', '2025-04-09 16:30:00', '2025-06-01 10:00:00'),
(10, 2800.00, 'pending', 'PAY_REF_010', NULL, '2025-07-01 11:00:00'),
(11, 10500.00, 'successful', 'PAY_REF_011', '2025-04-11 08:30:00', NULL),
(12, 3500.00, 'pending', 'PAY_REF_012', NULL, NULL),
(13, 9600.00, 'successful', 'PAY_REF_013', '2025-04-13 10:30:00', NULL),
(14, 4000.00, 'failed', 'PAY_REF_014', NULL, NULL),
(15, 6000.00, 'successful', 'PAY_REF_015', '2025-04-15 12:30:00', NULL),
(16, 2500.00, 'pending', 'PAY_REF_016', NULL, NULL),
(17, 11000.00, 'successful', 'PAY_REF_017', '2025-04-17 14:30:00', NULL),
(18, 5000.00, 'failed', 'PAY_REF_018', NULL, NULL),
(19, 3000.00, 'successful', 'PAY_REF_019', '2025-04-19 16:30:00', NULL),
(20, 4500.00, 'pending', 'PAY_REF_020', NULL, NULL);

-- Insert Inventory Logs (20 logs, covering add, remove, update)
INSERT INTO inventory_logs (book_id, admin_id, change_type, quantity_changed, note, changed_at) VALUES
(1, 1, 'add', 50, 'Initial stock for Things Fall Apart', '2025-01-01 09:00:00'),
(2, 1, 'add', 30, 'Initial stock for Half of a Yellow Sun', '2025-01-02 09:30:00'),
(3, 1, 'add', 20, 'Initial stock for Purple Hibiscus', '2025-01-03 10:00:00'),
(5, 1, 'add', 15, 'Initial stock for Arrow of God', '2025-01-05 11:00:00'),
(6, 1, 'add', 10, 'Initial stock for Efuru', '2025-01-06 11:30:00'),
(8, 1, 'add', 25, 'Initial stock for The Fishermen', '2025-01-08 12:30:00'),
(1, 1, 'remove', -2, 'Order #1 fulfilled', '2025-04-01 08:30:00'),
(3, 1, 'remove', -1, 'Order #2 fulfilled', '2025-04-02 09:30:00'),
(5, 1, 'remove', -1, 'Order #3 fulfilled', '2025-04-03 10:30:00'),
(6, 1, 'remove', -1, 'Order #4 fulfilled', '2025-04-04 11:30:00'),
(8, 1, 'remove', -2, 'Order #5 fulfilled', '2025-04-05 12:30:00'),
(1, 1, 'remove', -1, 'Order #11 fulfilled', '2025-04-11 08:30:00'),
(5, 1, 'remove', -1, 'Order #13 fulfilled', '2025-04-13 10:30:00'),
(6, 1, 'remove', -1, 'Order #14 fulfilled', '2025-04-14 11:30:00'),
(3, 1, 'remove', -1, 'Order #15 fulfilled', '2025-04-15 12:30:00'),
(1, 1, 'remove', -2, 'Order #17 fulfilled', '2025-04-17 14:30:00'),
(6, 1, 'remove', -1, 'Order #18 fulfilled', '2025-04-18 15:30:00'),
(3, 1, 'remove', -1, 'Order #20 fulfilled', '2025-04-20 17:30:00'),
(1, 1, 'update', 10, 'Restocked Things Fall Apart', '2025-05-01 10:00:00'),
(8, 1, 'update', 5, 'Restocked The Fishermen', '2025-05-02 10:30:00');

-- Insert Downloads (30 downloads, for paid softcopy orders, 2 soft-deleted)
INSERT INTO downloads (user_id, book_id, order_id, downloaded_at, deleted_at) VALUES
(1, 2, 1, '2025-04-01 09:00:00', NULL), (1, 8, 1, '2025-04-01 09:05:00', NULL),
(3, 7, 3, '2025-04-03 10:35:00', NULL), (3, 2, 3, '2025-04-03 10:40:00', NULL),
(5, 8, 5, '2025-04-05 12:35:00', NULL), (5, 8, 5, '2025-04-05 12:40:00', NULL),
(7, 5, 7, '2025-04-07 14:35:00', NULL), (7, 4, 7, '2025-04-07 14:40:00', NULL),
(9, 10, 9, '2025-04-09 16:35:00', '2025-06-01 10:00:00'),
(1, 8, 11, '2025-04-11 08:35:00', NULL), (1, 2, 11, '2025-04-11 08:40:00', NULL),
(3, 4, 13, '2025-04-13 10:35:00', NULL), (3, 8, 13, '2025-04-13 10:40:00', NULL),
(5, 7, 15, '2025-04-15 12:35:00', NULL), (5, 1, 15, '2025-04-15 12:40:00', NULL),
(7, 2, 17, '2025-04-17 14:35:00', NULL), (7, 5, 17, '2025-04-17 14:40:00', NULL),
(9, 7, 19, '2025-04-19 16:35:00', NULL), (9, 5, 19, '2025-04-19 16:40:00', NULL),
(1, 4, 1, '2025-04-01 09:10:00', NULL), (3, 8, 3, '2025-04-03 10:45:00', NULL),
(5, 4, 5, '2025-04-05 12:45:00', NULL), (7, 8, 7, '2025-04-07 14:45:00', NULL),
(9, 10, 9, '2025-04-09 16:40:00', '2025-06-01 10:00:00'),
(1, 5, 11, '2025-04-11 08:45:00', NULL), (3, 7, 13, '2025-04-13 10:45:00', NULL),
(5, 8, 15, '2025-04-15 12:45:00', NULL), (7, 4, 17, '2025-04-17 14:45:00', NULL),
(9, 8, 19, '2025-04-19 16:45:00', NULL), (1, 7, 1, '2025-04-01 09:15:00', NULL);

-- Insert Pickups (20 pickups, for physical items in paid orders, some unpicked)
INSERT INTO pickups (order_id, book_id, picked_up, picked_up_at) VALUES
(1, 1, TRUE, '2025-04-02 10:00:00'), (3, 5, TRUE, '2025-04-04 11:00:00'),
(5, 1, FALSE, NULL), (7, 2, TRUE, '2025-04-08 15:00:00'),
(11, 1, TRUE, '2025-04-12 09:00:00'), (13, 5, FALSE, NULL),
(15, 3, TRUE, '2025-04-16 13:00:00'), (17, 1, TRUE, '2025-04-18 15:00:00'),
(17, 3, FALSE, NULL), (18, 6, FALSE, NULL),
(20, 3, TRUE, '2025-04-21 18:00:00'), (5, 6, TRUE, '2025-04-06 13:00:00'),
(15, 1, FALSE, NULL), (1, 1, TRUE, '2025-04-02 10:05:00'),
(3, 5, TRUE, '2025-04-04 11:05:00'), (7, 2, FALSE, NULL),
(11, 1, TRUE, '2025-04-12 09:05:00'), (13, 5, TRUE, '2025-04-14 11:00:00'),
(15, 3, FALSE, NULL), (17, 1, TRUE, '2025-04-18 15:05:00');

-- Insert Password Resets (5 entries, 2 expired, 3 active)
INSERT INTO password_resets (user_id, otp, expires_at, created_at) VALUES
(1, '123456', '2025-04-01 09:00:00', '2025-04-01 08:00:00'), -- Expired
(2, '654321', '2025-04-02 10:00:00', '2025-04-02 09:00:00'), -- Expired
(3, '789012', '2025-08-10 10:00:00', '2025-08-08 09:00:00'), -- Active
(4, '345678', '2025-08-11 11:00:00', '2025-08-08 10:00:00'), -- Active
(5, '901234', '2025-08-12 12:00:00', '2025-08-08 11:00:00'); -- Active