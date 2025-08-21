-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 21, 2025 at 04:51 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `bookstore-management-system-2`
--

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`id`, `full_name`, `email`, `password_hash`, `created_at`, `deleted_at`) VALUES
(1, 'Olumide Afolabi', 'admin1@unitybookshop.com', '$2y$10$.CMVCkj06bs1WLZQIfp8ZuMO.YCfvkFJfeS69FLkGz2NOQ6/le2C6', '2025-01-01 07:00:00', NULL),
(2, 'Fatima Lawal', 'admin2@unitybookshop.com', '$2y$10$.CMVCkj06bs1WLZQIfp8ZuMO.YCfvkFJfeS69FLkGz2NOQ6/le2C6', '2025-01-02 07:30:00', '2025-06-01 08:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `books`
--

CREATE TABLE `books` (
  `id` int(11) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `title` varchar(200) NOT NULL,
  `author` varchar(100) DEFAULT NULL,
  `genre` varchar(100) DEFAULT NULL,
  `isbn` varchar(50) DEFAULT NULL,
  `physical_price` decimal(10,2) DEFAULT NULL,
  `softcopy_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `type` enum('physical','softcopy','both') NOT NULL,
  `description` text DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `books`
--

INSERT INTO `books` (`id`, `sku`, `title`, `author`, `genre`, `isbn`, `physical_price`, `softcopy_price`, `stock`, `type`, `description`, `created_by`, `created_at`, `deleted_at`) VALUES
(1, 'B001', 'Things Fall Apart', 'Chinua Achebe', 'Fiction', '9780385474542', 5000.00, 3000.00, 45, 'both', 'Classic Nigerian novel about Igbo culture.', 1, '2025-01-01 09:00:00', NULL),
(2, 'B002', 'Half of a Yellow Sun', 'Chimamanda Ngozi Adichie', 'Historical Fiction', '9781400095209', 6000.00, 3500.00, 28, 'both', 'A story of the Biafran War.', 1, '2025-01-02 09:30:00', NULL),
(3, 'B003', 'Purple Hibiscus', 'Chimamanda Ngozi Adichie', 'Fiction', '9781616202415', 4500.00, NULL, 20, 'physical', 'A coming-of-age story in Nigeria.', 1, '2025-01-03 10:00:00', NULL),
(4, 'B004', 'The Joys of Motherhood', 'Buchi Emecheta', 'Fiction', '9780435909727', NULL, 2500.00, 0, 'softcopy', 'Explores motherhood in colonial Nigeria.', 1, '2025-01-04 10:30:00', NULL),
(5, 'B005', 'Arrow of God', 'Chinua Achebe', 'Fiction', '9780385014809', 5500.00, 3200.00, 16, 'both', 'Conflict between tradition and colonialism.', 1, '2025-01-05 11:00:00', NULL),
(6, 'B006', 'Efuru', 'Flora Nwapa', 'Fiction', '9780435900267', 4000.00, NULL, 6, 'physical', 'First novel by a Nigerian woman.', 1, '2025-01-06 11:30:00', NULL),
(7, 'B007', 'So Long a Letter', 'Mariama Bâ', 'Fiction', '9780435905552', NULL, 2000.00, 0, 'softcopy', 'A Senegalese novel on women’s rights.', 1, '2025-01-07 12:00:00', NULL),
(8, 'B008', 'The Fishermen', 'Chigozie Obioma', 'Fiction', '9780316387149', 4800.00, 2800.00, 25, 'both', 'A tale of brotherhood in Nigeria.', 1, '2025-01-08 12:30:00', NULL),
(9, 'B009', 'A Man of the People', 'Chinua Achebe', 'Fiction', '9780385086165', 5200.00, NULL, 0, 'physical', 'Political satire on corruption.', 1, '2025-01-09 13:00:00', '2025-06-01 11:00:00'),
(10, 'B010', 'Americanah', 'Chimamanda Ngozi Adichie', 'Fiction', '9780307455925', NULL, 3000.00, 0, 'softcopy', 'A story of love and identity.', 1, '2025-01-10 13:30:00', '2025-07-01 12:00:00'),
(11, 'B0011', 'Love in Lagos', 'Adaobi Nwafor', 'romantic', '9781234567890', 1500.00, 1000.00, 50, 'both', 'A heartfelt romance set in the bustling city of Lagos.', 1, '2025-07-01 13:00:00', NULL),
(12, 'B0012', 'The Abuja Conspiracy', 'Tunde Lawal', 'crime', '9780987654321', 2000.00, NULL, 30, 'physical', 'A thrilling crime novel unraveling a political conspiracy.', 1, '2025-07-02 15:00:00', NULL),
(13, 'B0013', 'Stars of Tomorrow', 'Ngozi Umeh', 'sci-fi', '9781122334455', NULL, 1800.00, 0, 'softcopy', 'A futuristic journey through a galaxy of possibilities.', 2, '2025-07-03 09:00:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `book_id` int(11) DEFAULT NULL,
  `quantity` int(11) DEFAULT 1,
  `format` enum('physical','softcopy') NOT NULL,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cart`
--

INSERT INTO `cart` (`id`, `user_id`, `book_id`, `quantity`, `format`, `added_at`) VALUES
(3, 2, 3, 3, 'physical', '2025-03-02 09:00:00'),
(4, 2, 4, 1, 'softcopy', '2025-03-02 09:05:00'),
(5, 3, 5, 2, 'physical', '2025-03-03 10:00:00'),
(6, 3, 7, 1, 'softcopy', '2025-03-03 10:05:00'),
(7, 4, 1, 1, 'softcopy', '2025-03-04 11:00:00'),
(8, 4, 8, 2, 'physical', '2025-03-04 11:05:00'),
(9, 5, 2, 1, 'softcopy', '2025-03-05 12:00:00'),
(10, 5, 6, 2, 'physical', '2025-03-05 12:05:00'),
(11, 6, 3, 1, 'physical', '2025-03-06 13:00:00'),
(12, 6, 4, 1, 'softcopy', '2025-03-06 13:05:00'),
(13, 7, 5, 2, 'physical', '2025-03-07 14:00:00'),
(14, 7, 7, 1, 'softcopy', '2025-03-07 14:05:00'),
(15, 8, 1, 1, 'physical', '2025-03-08 15:00:00'),
(16, 8, 8, 1, 'softcopy', '2025-03-08 15:05:00'),
(17, 9, 9, 1, 'physical', '2025-03-09 16:00:00'),
(18, 9, 10, 1, 'softcopy', '2025-03-09 16:05:00'),
(19, 10, 9, 1, 'physical', '2025-03-10 17:00:00'),
(20, 10, 10, 1, 'softcopy', '2025-03-10 17:05:00'),
(22, 2, 6, 2, 'physical', '2025-03-11 09:00:00'),
(23, 3, 8, 1, 'softcopy', '2025-03-12 10:00:00'),
(24, 4, 2, 2, 'physical', '2025-03-12 11:00:00'),
(25, 5, 3, 1, 'physical', '2025-03-13 12:00:00'),
(26, 6, 4, 1, 'softcopy', '2025-03-13 13:00:00'),
(27, 7, 1, 2, 'physical', '2025-03-14 14:00:00'),
(28, 8, 5, 1, 'softcopy', '2025-03-14 15:00:00'),
(29, 9, 7, 1, 'softcopy', '2025-03-15 16:00:00'),
(30, 10, 8, 1, 'physical', '2025-03-15 17:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `downloads`
--

CREATE TABLE `downloads` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `book_id` int(11) DEFAULT NULL,
  `order_id` int(11) DEFAULT NULL,
  `downloaded_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `downloads`
--

INSERT INTO `downloads` (`id`, `user_id`, `book_id`, `order_id`, `downloaded_at`, `deleted_at`) VALUES
(1, 1, 2, 1, '2025-04-01 08:00:00', NULL),
(2, 1, 8, 1, '2025-04-01 08:05:00', NULL),
(3, 3, 7, 3, '2025-04-03 09:35:00', NULL),
(4, 3, 2, 3, '2025-04-03 09:40:00', NULL),
(5, 5, 8, 5, '2025-04-05 11:35:00', NULL),
(6, 5, 8, 5, '2025-04-05 11:40:00', NULL),
(7, 7, 5, 7, '2025-04-07 13:35:00', NULL),
(8, 7, 4, 7, '2025-04-07 13:40:00', NULL),
(9, 9, 10, 9, '2025-04-09 15:35:00', '2025-06-01 09:00:00'),
(10, 1, 8, 11, '2025-04-11 07:35:00', NULL),
(11, 1, 2, 11, '2025-04-11 07:40:00', NULL),
(12, 3, 4, 13, '2025-04-13 09:35:00', NULL),
(13, 3, 8, 13, '2025-04-13 09:40:00', NULL),
(14, 5, 7, 15, '2025-04-15 11:35:00', NULL),
(15, 5, 1, 15, '2025-04-15 11:40:00', NULL),
(16, 7, 2, 17, '2025-04-17 13:35:00', NULL),
(17, 7, 5, 17, '2025-04-17 13:40:00', NULL),
(18, 9, 7, 19, '2025-04-19 15:35:00', NULL),
(19, 9, 5, 19, '2025-04-19 15:40:00', NULL),
(20, 1, 4, 1, '2025-04-01 08:10:00', NULL),
(21, 3, 8, 3, '2025-04-03 09:45:00', NULL),
(22, 5, 4, 5, '2025-04-05 11:45:00', NULL),
(23, 7, 8, 7, '2025-04-07 13:45:00', NULL),
(24, 9, 10, 9, '2025-04-09 15:40:00', '2025-06-01 09:00:00'),
(25, 1, 5, 11, '2025-04-11 07:45:00', NULL),
(26, 3, 7, 13, '2025-04-13 09:45:00', NULL),
(27, 5, 8, 15, '2025-04-15 11:45:00', NULL),
(28, 7, 4, 17, '2025-04-17 13:45:00', NULL),
(29, 9, 8, 19, '2025-04-19 15:45:00', NULL),
(30, 1, 7, 1, '2025-04-01 08:15:00', NULL),
(31, 1, 2, 21, '2025-08-08 13:13:40', NULL),
(32, 1, 5, 21, '2025-08-08 13:13:40', NULL),
(33, 1, 1, 28, '2025-08-21 14:17:35', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `inventory_logs`
--

CREATE TABLE `inventory_logs` (
  `id` int(11) NOT NULL,
  `book_id` int(11) DEFAULT NULL,
  `admin_id` int(11) DEFAULT NULL,
  `change_type` enum('add','remove','update') DEFAULT NULL,
  `quantity_changed` int(11) DEFAULT NULL,
  `note` text DEFAULT NULL,
  `changed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `inventory_logs`
--

INSERT INTO `inventory_logs` (`id`, `book_id`, `admin_id`, `change_type`, `quantity_changed`, `note`, `changed_at`) VALUES
(1, 1, 1, 'add', 50, 'Initial stock for Things Fall Apart', '2025-01-01 09:00:00'),
(2, 2, 1, 'add', 30, 'Initial stock for Half of a Yellow Sun', '2025-01-02 09:30:00'),
(3, 3, 1, 'add', 20, 'Initial stock for Purple Hibiscus', '2025-01-03 10:00:00'),
(4, 5, 1, 'add', 15, 'Initial stock for Arrow of God', '2025-01-05 11:00:00'),
(5, 6, 1, 'add', 10, 'Initial stock for Efuru', '2025-01-06 11:30:00'),
(6, 8, 1, 'add', 25, 'Initial stock for The Fishermen', '2025-01-08 12:30:00'),
(7, 1, 1, 'remove', -2, 'Order #1 fulfilled', '2025-04-01 07:30:00'),
(8, 3, 1, 'remove', -1, 'Order #2 fulfilled', '2025-04-02 08:30:00'),
(9, 5, 1, 'remove', -1, 'Order #3 fulfilled', '2025-04-03 09:30:00'),
(10, 6, 1, 'remove', -1, 'Order #4 fulfilled', '2025-04-04 10:30:00'),
(11, 8, 1, 'remove', -2, 'Order #5 fulfilled', '2025-04-05 11:30:00'),
(12, 1, 1, 'remove', -1, 'Order #11 fulfilled', '2025-04-11 07:30:00'),
(13, 5, 1, 'remove', -1, 'Order #13 fulfilled', '2025-04-13 09:30:00'),
(14, 6, 1, 'remove', -1, 'Order #14 fulfilled', '2025-04-14 10:30:00'),
(15, 3, 1, 'remove', -1, 'Order #15 fulfilled', '2025-04-15 11:30:00'),
(16, 1, 1, 'remove', -2, 'Order #17 fulfilled', '2025-04-17 13:30:00'),
(17, 6, 1, 'remove', -1, 'Order #18 fulfilled', '2025-04-18 14:30:00'),
(18, 3, 1, 'remove', -1, 'Order #20 fulfilled', '2025-04-20 16:30:00'),
(19, 1, 1, 'update', 10, 'Restocked Things Fall Apart', '2025-05-01 09:00:00'),
(20, 8, 1, 'update', 5, 'Restocked The Fishermen', '2025-05-02 09:30:00'),
(21, 5, 1, 'add', 5, '5 more books', '2025-08-08 13:30:25');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `total` decimal(10,2) DEFAULT NULL,
  `status` enum('pending','paid','cancelled') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `total`, `status`, `created_at`, `deleted_at`) VALUES
(1, 1, 13000.00, 'paid', '2025-04-01 07:00:00', NULL),
(2, 2, 4500.00, 'pending', '2025-04-02 08:00:00', NULL),
(3, 3, 9000.00, 'paid', '2025-04-03 09:00:00', NULL),
(4, 4, 7500.00, 'cancelled', '2025-04-04 10:00:00', NULL),
(5, 5, 11000.00, 'paid', '2025-04-05 11:00:00', NULL),
(6, 6, 3000.00, 'pending', '2025-04-06 12:00:00', NULL),
(7, 7, 8200.00, 'paid', '2025-04-07 13:00:00', NULL),
(8, 8, 6000.00, 'cancelled', '2025-04-08 14:00:00', NULL),
(9, 9, 5200.00, 'paid', '2025-04-09 15:00:00', '2025-06-01 09:00:00'),
(10, 10, 2800.00, 'pending', '2025-04-10 16:00:00', '2025-07-01 10:00:00'),
(11, 1, 10500.00, 'paid', '2025-04-11 07:00:00', NULL),
(12, 2, 3500.00, 'pending', '2025-04-12 08:00:00', NULL),
(13, 3, 9600.00, 'paid', '2025-04-13 09:00:00', NULL),
(14, 4, 4000.00, 'cancelled', '2025-04-14 10:00:00', NULL),
(15, 5, 6000.00, 'paid', '2025-04-15 11:00:00', NULL),
(16, 6, 2500.00, 'pending', '2025-04-16 12:00:00', NULL),
(17, 7, 11000.00, 'paid', '2025-04-17 13:00:00', NULL),
(18, 8, 5000.00, 'cancelled', '2025-04-18 14:00:00', NULL),
(19, 9, 3000.00, 'paid', '2025-04-19 15:00:00', NULL),
(20, 10, 4500.00, 'pending', '2025-04-20 16:00:00', NULL),
(21, 1, 16700.00, 'paid', '2025-08-08 13:12:54', NULL),
(22, 1, 11000.00, 'pending', '2025-08-08 13:25:54', NULL),
(23, 1, 11000.00, 'pending', '2025-08-08 13:25:58', NULL),
(24, 1, 9500.00, 'paid', '2025-08-08 13:26:14', NULL),
(25, 1, 9500.00, 'pending', '2025-08-08 14:03:47', NULL),
(26, 1, 5500.00, 'paid', '2025-08-10 13:55:19', NULL),
(27, 1, 10500.00, 'paid', '2025-08-15 00:47:54', NULL),
(28, 1, 6000.00, 'paid', '2025-08-21 14:16:41', NULL),
(29, 1, 4000.00, 'paid', '2025-08-21 14:27:34', NULL),
(30, 1, 4000.00, 'pending', '2025-08-21 14:39:22', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `book_id` int(11) DEFAULT NULL,
  `quantity` int(11) DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `format` enum('physical','softcopy') NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `book_id`, `quantity`, `price`, `format`, `deleted_at`) VALUES
(1, 1, 1, 2, 5000.00, 'physical', NULL),
(2, 1, 2, 1, 3500.00, 'softcopy', NULL),
(3, 2, 3, 1, 4500.00, 'physical', NULL),
(4, 3, 5, 1, 5500.00, 'physical', NULL),
(5, 3, 7, 1, 2000.00, 'softcopy', NULL),
(6, 4, 6, 1, 4000.00, 'physical', NULL),
(7, 4, 4, 1, 2500.00, 'softcopy', NULL),
(8, 5, 8, 2, 2800.00, 'softcopy', NULL),
(9, 5, 1, 1, 5000.00, 'physical', NULL),
(10, 6, 4, 1, 2500.00, 'softcopy', NULL),
(11, 7, 2, 1, 6000.00, 'physical', NULL),
(12, 7, 5, 1, 2200.00, 'softcopy', NULL),
(13, 8, 3, 1, 4500.00, 'physical', NULL),
(14, 8, 7, 1, 2000.00, 'softcopy', NULL),
(15, 9, 9, 1, 5200.00, 'physical', '2025-06-01 09:00:00'),
(16, 10, 10, 1, 2800.00, 'softcopy', '2025-07-01 10:00:00'),
(17, 11, 1, 1, 5000.00, 'physical', NULL),
(18, 11, 8, 1, 2800.00, 'softcopy', NULL),
(19, 12, 2, 1, 3500.00, 'softcopy', NULL),
(20, 13, 5, 1, 5500.00, 'physical', NULL),
(21, 13, 4, 1, 2500.00, 'softcopy', NULL),
(22, 14, 6, 1, 4000.00, 'physical', NULL),
(23, 15, 3, 1, 4500.00, 'physical', NULL),
(24, 15, 7, 1, 2000.00, 'softcopy', NULL),
(25, 16, 4, 1, 2500.00, 'softcopy', NULL),
(26, 17, 1, 2, 5000.00, 'physical', NULL),
(27, 17, 2, 1, 3500.00, 'softcopy', NULL),
(28, 18, 8, 1, 2800.00, 'softcopy', NULL),
(29, 18, 6, 1, 4000.00, 'physical', NULL),
(30, 19, 7, 1, 2000.00, 'softcopy', NULL),
(31, 19, 5, 1, 2200.00, 'softcopy', NULL),
(32, 20, 3, 1, 4500.00, 'physical', NULL),
(33, 1, 8, 1, 2800.00, 'softcopy', NULL),
(34, 3, 2, 1, 3500.00, 'softcopy', NULL),
(35, 5, 6, 1, 4000.00, 'physical', NULL),
(36, 7, 4, 1, 2500.00, 'softcopy', NULL),
(37, 11, 5, 1, 2200.00, 'softcopy', NULL),
(38, 13, 8, 1, 2800.00, 'softcopy', NULL),
(39, 15, 1, 1, 5000.00, 'physical', NULL),
(40, 17, 3, 1, 4500.00, 'physical', NULL),
(41, 21, 1, 2, 5000.00, 'physical', NULL),
(42, 21, 2, 1, 3500.00, 'softcopy', NULL),
(43, 21, 5, 1, 3200.00, 'softcopy', NULL),
(44, 22, 1, 1, 5000.00, 'physical', NULL),
(45, 22, 2, 1, 6000.00, 'physical', NULL),
(46, 23, 1, 1, 5000.00, 'physical', NULL),
(47, 23, 2, 1, 6000.00, 'physical', NULL),
(48, 24, 5, 1, 5500.00, 'physical', NULL),
(49, 24, 6, 1, 4000.00, 'physical', NULL),
(50, 25, 5, 1, 5500.00, 'physical', NULL),
(51, 25, 6, 1, 4000.00, 'physical', NULL),
(52, 26, 5, 1, 5500.00, 'physical', NULL),
(53, 27, 5, 1, 5500.00, 'physical', NULL),
(54, 27, 1, 1, 5000.00, 'physical', NULL),
(55, 28, 1, 2, 3000.00, 'softcopy', NULL),
(56, 29, 6, 1, 4000.00, 'physical', NULL),
(57, 30, 6, 1, 4000.00, 'physical', NULL);

--
-- Triggers `order_items`
--
DELIMITER $$
CREATE TRIGGER `before_order_item_insert` BEFORE INSERT ON `order_items` FOR EACH ROW BEGIN
    DECLARE available_stock INT;
    DECLARE book_type ENUM('physical', 'softcopy', 'both');
    
    SELECT stock, type INTO available_stock, book_type
    FROM books
    WHERE id = NEW.book_id
    AND deleted_at IS NULL;
    
    IF NEW.format = 'physical' AND (book_type = 'physical' OR book_type = 'both') AND NEW.quantity > available_stock THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Insufficient stock for this book';
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `password_resets`
--

CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `otp` varchar(6) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `password_resets`
--

INSERT INTO `password_resets` (`id`, `user_id`, `otp`, `expires_at`, `created_at`) VALUES
(1, 1, '123456', '2025-04-01 09:00:00', '2025-04-01 07:00:00'),
(2, 2, '654321', '2025-04-02 10:00:00', '2025-04-02 08:00:00'),
(3, 3, '789012', '2025-08-10 10:00:00', '2025-08-08 08:00:00'),
(4, 4, '345678', '2025-08-11 11:00:00', '2025-08-08 09:00:00'),
(5, 5, '901234', '2025-08-12 12:00:00', '2025-08-08 10:00:00'),
(7, 11, '913098', '2025-08-21 16:43:18', '2025-08-21 14:38:18');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `status` enum('pending','successful','failed') DEFAULT 'pending',
  `payment_reference` varchar(255) DEFAULT NULL,
  `paid_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`id`, `order_id`, `amount`, `status`, `payment_reference`, `paid_at`, `deleted_at`) VALUES
(1, 1, 13000.00, 'successful', 'PAY_REF_001', '2025-04-01 07:30:00', NULL),
(2, 2, 4500.00, 'pending', 'PAY_REF_002', NULL, NULL),
(3, 3, 9000.00, 'successful', 'PAY_REF_003', '2025-04-03 09:30:00', NULL),
(4, 4, 7500.00, 'failed', 'PAY_REF_004', NULL, NULL),
(5, 5, 11000.00, 'successful', 'PAY_REF_005', '2025-04-05 11:30:00', NULL),
(6, 6, 3000.00, 'pending', 'PAY_REF_006', NULL, NULL),
(7, 7, 8200.00, 'successful', 'PAY_REF_007', '2025-04-07 13:30:00', NULL),
(8, 8, 6000.00, 'failed', 'PAY_REF_008', NULL, NULL),
(9, 9, 5200.00, 'successful', 'PAY_REF_009', '2025-04-09 15:30:00', '2025-06-01 09:00:00'),
(10, 10, 2800.00, 'pending', 'PAY_REF_010', NULL, '2025-07-01 10:00:00'),
(11, 11, 10500.00, 'successful', 'PAY_REF_011', '2025-04-11 07:30:00', NULL),
(12, 12, 3500.00, 'pending', 'PAY_REF_012', NULL, NULL),
(13, 13, 9600.00, 'successful', 'PAY_REF_013', '2025-04-13 09:30:00', NULL),
(14, 14, 4000.00, 'failed', 'PAY_REF_014', NULL, NULL),
(15, 15, 6000.00, 'successful', 'PAY_REF_015', '2025-04-15 11:30:00', NULL),
(16, 16, 2500.00, 'pending', 'PAY_REF_016', NULL, NULL),
(17, 17, 11000.00, 'successful', 'PAY_REF_017', '2025-04-17 13:30:00', NULL),
(18, 18, 5000.00, 'failed', 'PAY_REF_018', NULL, NULL),
(19, 19, 3000.00, 'successful', 'PAY_REF_019', '2025-04-19 15:30:00', NULL),
(20, 20, 4500.00, 'pending', 'PAY_REF_020', NULL, NULL),
(21, 21, 16700.00, 'successful', 'TRX_1754658774_b3bd38ae351ae7f0', '2025-08-08 13:13:40', NULL),
(22, 25, 9500.00, 'pending', 'TRX_1754661827_556ec7f63b7c83ee', NULL, NULL),
(23, 26, 5500.00, 'successful', 'TRX_1754834119_f59791ad28fa8738', '2025-08-10 13:55:52', NULL),
(24, 27, 10500.00, 'successful', 'TRX_1755218875_25f605ecc59025ce', '2025-08-15 00:48:31', NULL),
(25, 28, 6000.00, 'successful', 'TRX_1755785801_ae60205e62810f16', '2025-08-21 14:17:35', NULL),
(26, 29, 4000.00, 'successful', 'TRX_1755786454_f6c62c1b815e47f7', '2025-08-21 14:27:50', NULL),
(27, 30, 4000.00, 'pending', 'TRX_1755787162_b0ab0c66a8b41720', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `pickups`
--

CREATE TABLE `pickups` (
  `id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `book_id` int(11) DEFAULT NULL,
  `picked_up` tinyint(1) DEFAULT 0,
  `picked_up_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pickups`
--

INSERT INTO `pickups` (`id`, `order_id`, `book_id`, `picked_up`, `picked_up_at`) VALUES
(1, 1, 1, 1, '2025-04-02 09:00:00'),
(2, 3, 5, 1, '2025-04-04 10:00:00'),
(3, 5, 1, 0, NULL),
(4, 7, 2, 1, '2025-04-08 14:00:00'),
(5, 11, 1, 1, '2025-04-12 08:00:00'),
(6, 13, 5, 0, NULL),
(7, 15, 3, 1, '2025-04-16 12:00:00'),
(8, 17, 1, 1, '2025-04-18 14:00:00'),
(9, 17, 3, 0, NULL),
(10, 18, 6, 0, NULL),
(11, 20, 3, 1, '2025-04-21 17:00:00'),
(12, 5, 6, 1, '2025-04-06 12:00:00'),
(13, 15, 1, 0, NULL),
(14, 1, 1, 1, '2025-04-02 09:05:00'),
(15, 3, 5, 1, '2025-04-04 10:05:00'),
(16, 7, 2, 0, NULL),
(17, 11, 1, 1, '2025-04-12 08:05:00'),
(18, 13, 5, 1, '2025-04-14 10:00:00'),
(19, 15, 3, 0, NULL),
(20, 17, 1, 1, '2025-04-18 14:05:00'),
(21, 21, 1, 0, NULL),
(22, 26, 5, 0, NULL),
(23, 27, 5, 0, NULL),
(24, 27, 1, 0, NULL),
(25, 29, 6, 1, '2025-08-21 14:30:00');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `created_at`, `deleted_at`) VALUES
(1, 'Chinwe Okeke', 'chinwe.okeke@gmail.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-01 08:00:00', NULL),
(2, 'Abdul Musa', 'abdul.musa@yahoo.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-02 09:00:00', NULL),
(3, 'Funmi Adebayo', 'funmi.adebayo@outlook.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-03 10:00:00', NULL),
(4, 'Emeka Nwosu', 'emeka.nwosu@gmail.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-04 11:00:00', NULL),
(5, 'Aisha Bello', 'aisha.bello@gmail.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-05 12:00:00', NULL),
(6, 'Tunde Ogunleye', 'tunde.ogunleye@yahoo.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-06 13:00:00', NULL),
(7, 'Ngozi Eze', 'ngozi.eze@outlook.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-07 14:00:00', NULL),
(8, 'Ifeanyi Okoro', 'ifeanyi.okoro@gmail.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-08 15:00:00', NULL),
(9, 'Zainab Ibrahim', 'zainab.ibrahim@yahoo.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-09 16:00:00', '2025-06-01 09:00:00'),
(10, 'Chukwudi Obi', 'chukwudi.obi@gmail.com', '$2y$10$jWnZcUhUzrNA3L/anRJg4OUAEWxoMWfGw1oINvJmrjgmo24W4yD4G', '2025-01-10 17:00:00', '2025-07-01 10:00:00'),
(11, 'dubem', 'dubem2003d@gmail.com', '$2y$10$YflJlJwanvmhurust2f8KeeXDAPecHJnUAj60T0QG5b8v7b6uGZ1S', '2025-08-21 14:31:42', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `wishlist`
--

CREATE TABLE `wishlist` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `book_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `wishlist`
--

INSERT INTO `wishlist` (`id`, `user_id`, `book_id`, `created_at`) VALUES
(1, 1, 1, '2025-02-01 08:00:00'),
(2, 1, 2, '2025-02-01 08:05:00'),
(3, 1, 5, '2025-02-01 08:10:00'),
(4, 2, 3, '2025-02-02 09:00:00'),
(5, 2, 4, '2025-02-02 09:05:00'),
(6, 2, 8, '2025-02-02 09:10:00'),
(7, 3, 1, '2025-02-03 10:00:00'),
(8, 3, 6, '2025-02-03 10:05:00'),
(9, 3, 7, '2025-02-03 10:10:00'),
(10, 4, 2, '2025-02-04 11:00:00'),
(11, 4, 5, '2025-02-04 11:05:00'),
(12, 4, 8, '2025-02-04 11:10:00'),
(13, 5, 3, '2025-02-05 12:00:00'),
(14, 5, 4, '2025-02-05 12:05:00'),
(15, 5, 6, '2025-02-05 12:10:00'),
(16, 6, 1, '2025-02-06 13:00:00'),
(17, 6, 7, '2025-02-06 13:05:00'),
(18, 6, 8, '2025-02-06 13:10:00'),
(19, 7, 2, '2025-02-07 14:00:00'),
(20, 7, 5, '2025-02-07 14:05:00'),
(21, 7, 6, '2025-02-07 14:10:00'),
(22, 8, 3, '2025-02-08 15:00:00'),
(23, 8, 4, '2025-02-08 15:05:00'),
(24, 8, 7, '2025-02-08 15:10:00'),
(25, 9, 9, '2025-02-09 16:00:00'),
(26, 9, 10, '2025-02-09 16:05:00'),
(27, 9, 1, '2025-02-09 16:10:00'),
(28, 10, 9, '2025-02-10 17:00:00'),
(29, 10, 10, '2025-02-10 17:05:00'),
(30, 10, 2, '2025-02-10 17:10:00'),
(31, 1, 11, '2025-08-08 13:25:27');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_email` (`email`,`deleted_at`);

--
-- Indexes for table `books`
--
ALTER TABLE `books`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_sku` (`sku`,`deleted_at`),
  ADD UNIQUE KEY `unique_isbn` (`isbn`,`deleted_at`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `book_id` (`book_id`);

--
-- Indexes for table `downloads`
--
ALTER TABLE `downloads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `book_id` (`book_id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `inventory_logs`
--
ALTER TABLE `inventory_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `book_id` (`book_id`),
  ADD KEY `admin_id` (`admin_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `book_id` (`book_id`);

--
-- Indexes for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_otp` (`otp`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_payment_reference` (`payment_reference`,`deleted_at`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `pickups`
--
ALTER TABLE `pickups`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `book_id` (`book_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_email` (`email`,`deleted_at`);

--
-- Indexes for table `wishlist`
--
ALTER TABLE `wishlist`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `book_id` (`book_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `books`
--
ALTER TABLE `books`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `cart`
--
ALTER TABLE `cart`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `downloads`
--
ALTER TABLE `downloads`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `inventory_logs`
--
ALTER TABLE `inventory_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT for table `password_resets`
--
ALTER TABLE `password_resets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `pickups`
--
ALTER TABLE `pickups`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `wishlist`
--
ALTER TABLE `wishlist`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `books`
--
ALTER TABLE `books`
  ADD CONSTRAINT `books_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `cart`
--
ALTER TABLE `cart`
  ADD CONSTRAINT `cart_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cart_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `downloads`
--
ALTER TABLE `downloads`
  ADD CONSTRAINT `downloads_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `downloads_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `downloads_ibfk_3` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `inventory_logs`
--
ALTER TABLE `inventory_logs`
  ADD CONSTRAINT `inventory_logs_ibfk_1` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `inventory_logs_ibfk_2` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD CONSTRAINT `password_resets_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pickups`
--
ALTER TABLE `pickups`
  ADD CONSTRAINT `pickups_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `pickups_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wishlist`
--
ALTER TABLE `wishlist`
  ADD CONSTRAINT `wishlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `wishlist_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
