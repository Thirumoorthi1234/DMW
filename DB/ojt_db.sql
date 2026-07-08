-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 18, 2026 at 12:52 PM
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
-- Database: `ojt_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `model_type` varchar(100) DEFAULT NULL,
  `model_id` bigint(20) UNSIGNED DEFAULT NULL,
  `description` text DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `model_type`, `model_id`, `description`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 1, 'created', 'User', 2, 'Created manager account for Maria Santos', '127.0.0.1', NULL, '2026-05-19 03:57:05'),
(2, 2, 'approved', 'Program', 1, 'Approved program: Web Development Fundamentals OJT', '127.0.0.1', NULL, '2026-05-19 03:57:05'),
(3, 2, 'login', NULL, NULL, 'User Maria Santos logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(4, 3, 'login', NULL, NULL, 'User Juan dela Cruz logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(5, 2, 'login', NULL, NULL, 'User Maria Santos logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(6, 2, 'login', NULL, NULL, 'User Maria Santos logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(7, 3, 'login', NULL, NULL, 'User Juan dela Cruz logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(8, 5, 'login', NULL, NULL, 'User Pedro Reyes logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(9, 3, 'login', NULL, NULL, 'User Juan dela Cruz logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(10, 1, 'login', NULL, NULL, 'User System Administrator logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(11, 1, 'created', 'User', 10, 'Admin created user: Thirumoorthi', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(12, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(13, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(14, 10, 'created', 'User', 11, 'Admin created user: Mani', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(15, 11, 'login', NULL, NULL, 'User Mani logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(16, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(17, 1, 'login', NULL, NULL, 'User System Administrator logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(18, 1, 'updated', 'User', 10, 'Admin updated user: Thirumoorthi', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(19, 1, 'updated', 'User', 11, 'Admin updated user: Mani', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(20, 1, 'updated', 'User', 10, 'Admin updated user: Thirumoorthi', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(21, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(22, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(23, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Linux; Android 8.0.0; SM-G955U Build/R16NW) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36', NULL),
(24, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(25, 3, 'login', NULL, NULL, 'User Juan dela Cruz logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(26, 5, 'login', NULL, NULL, 'User Pedro Reyes logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(27, 2, 'login', NULL, NULL, 'User Maria Santos logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', NULL),
(28, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Linux; Android 8.0.0; SM-G955U Build/R16NW) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36', NULL),
(29, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(30, 10, 'updated', 'User', 11, 'Admin updated user: Mani', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(31, 10, 'updated', 'User', 2, 'Admin updated user: Maria Santos', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(32, 10, 'updated', 'User', 5, 'Admin updated user: Pedro Reyes', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(33, 11, 'login', NULL, NULL, 'User Mani logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(34, 2, 'login', NULL, NULL, 'User Maria Santos logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(35, 5, 'login', NULL, NULL, 'User Pedro Reyes logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(36, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(37, 11, 'login', NULL, NULL, 'User Mani logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(38, 11, 'create_program', 'Program', 3, 'Created program: PCB DESIGN', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(39, 11, 'submit_program', 'Program', 3, 'Submitted for approval', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(40, 2, 'login', NULL, NULL, 'User Maria Santos logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(41, 2, 'approved', 'Program', 3, 'Approved program: PCB DESIGN', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(42, 5, 'login', NULL, NULL, 'User Pedro Reyes logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(43, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(44, 5, 'login', NULL, NULL, 'User Pedro Reyes logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(45, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', NULL),
(46, 10, 'login', NULL, NULL, 'User Thirumoorthi logged in.', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.124.2 Chrome/148.0.7778.97 Electron/42.2.0 Safari/537.36', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `assessments`
--

CREATE TABLE `assessments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `module_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(200) NOT NULL,
  `instructions` text DEFAULT NULL,
  `max_score` int(11) NOT NULL DEFAULT 100,
  `pass_score` int(11) NOT NULL DEFAULT 75,
  `time_limit` int(11) DEFAULT NULL COMMENT 'minutes, null = no limit',
  `is_active` tinyint(4) NOT NULL DEFAULT 1,
  `created_by` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `assessments`
--

INSERT INTO `assessments` (`id`, `module_id`, `title`, `instructions`, `max_score`, `pass_score`, `time_limit`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 1, 'HTML5 Fundamentals Quiz', 'Answer all questions. Choose the best answer for multiple choice items.', 100, 75, 30, 1, 3, '2026-05-19 03:57:05', '2026-05-19 03:57:05');

-- --------------------------------------------------------

--
-- Table structure for table `assessment_questions`
--

CREATE TABLE `assessment_questions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `assessment_id` bigint(20) UNSIGNED NOT NULL,
  `question_text` text NOT NULL,
  `question_type` enum('multiple_choice','true_false','short_answer') NOT NULL DEFAULT 'multiple_choice',
  `options` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Array of choices for MCQ' CHECK (json_valid(`options`)),
  `correct_answer` text NOT NULL,
  `points` int(11) NOT NULL DEFAULT 1,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `assessment_questions`
--

INSERT INTO `assessment_questions` (`id`, `assessment_id`, `question_text`, `question_type`, `options`, `correct_answer`, `points`, `order_no`, `created_at`, `updated_at`) VALUES
(1, 1, 'What does HTML stand for?', 'multiple_choice', '[\"HyperText Markup Language\",\"HighText Machine Language\",\"HyperText Machine Language\",\"HyperTool Markup Language\"]', 'HyperText Markup Language', 25, 1, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 1, 'The <br> tag creates a line break in HTML.', 'true_false', NULL, 'true', 25, 2, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(3, 1, 'What HTML tag is used to define an unordered list?', 'multiple_choice', '[\"<ol>\",\"<ul>\",\"<li>\",\"<list>\"]', '<ul>', 25, 3, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(4, 1, 'Briefly explain the difference between block-level and inline elements in HTML.', 'short_answer', NULL, 'Block-level elements start on a new line and take full width; inline elements flow within text.', 25, 4, '2026-05-19 03:57:05', '2026-05-19 03:57:05');

-- --------------------------------------------------------

--
-- Table structure for table `assessment_results`
--

CREATE TABLE `assessment_results` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `assessment_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `answers` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL COMMENT 'User answers per question' CHECK (json_valid(`answers`)),
  `score` int(11) NOT NULL DEFAULT 0,
  `is_passed` tinyint(4) NOT NULL DEFAULT 0,
  `taken_at` datetime NOT NULL,
  `graded_by` bigint(20) UNSIGNED DEFAULT NULL,
  `feedback` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `attendance`
--

CREATE TABLE `attendance` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `session_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `status` enum('present','absent','late','excused') NOT NULL DEFAULT 'absent',
  `marked_by` bigint(20) UNSIGNED NOT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `attendance`
--

INSERT INTO `attendance` (`id`, `session_id`, `user_id`, `status`, `marked_by`, `remarks`, `created_at`, `updated_at`) VALUES
(1, 1, 5, 'present', 3, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 2, 5, 'present', 3, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(3, 1, 6, 'present', 3, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(4, 2, 6, 'present', 3, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05');

-- --------------------------------------------------------

--
-- Table structure for table `certificates`
--

CREATE TABLE `certificates` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `program_id` bigint(20) UNSIGNED NOT NULL,
  `issued_date` date NOT NULL,
  `cert_number` varchar(50) NOT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `issued_by` bigint(20) UNSIGNED NOT NULL,
  `signed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `status` enum('issued','revoked') NOT NULL DEFAULT 'issued',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `manager_id` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `name`, `code`, `manager_id`, `created_at`, `updated_at`) VALUES
(1, 'Information Technology', 'IT', 2, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 'Human Resources', 'HR', 2, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(3, 'Operations', 'OPS', NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05');

-- --------------------------------------------------------

--
-- Table structure for table `documents`
--

CREATE TABLE `documents` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `program_id` bigint(20) UNSIGNED DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `file_type` varchar(50) NOT NULL,
  `file_size` int(11) NOT NULL,
  `doc_type` enum('training_material','trainee_submission','certificate','other') NOT NULL DEFAULT 'other',
  `uploaded_by` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `program_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `enrolled_at` datetime NOT NULL,
  `status` enum('enrolled','in_progress','completed','dropped') NOT NULL DEFAULT 'enrolled',
  `completion_pct` decimal(5,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `enrollments`
--

INSERT INTO `enrollments` (`id`, `program_id`, `user_id`, `enrolled_at`, `status`, `completion_pct`, `created_at`, `updated_at`) VALUES
(1, 1, 5, '2026-04-21 09:27:08', 'in_progress', 61.00, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 1, 6, '2026-04-21 09:27:08', 'in_progress', 47.00, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(3, 2, 7, '2026-05-06 09:27:08', 'in_progress', 39.00, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(4, 2, 8, '2026-05-06 09:27:08', 'in_progress', 11.00, '2026-05-19 03:57:05', '2026-05-19 03:57:05');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(35, '2019_12_14_000001_create_personal_access_tokens_table', 1),
(36, '2024_01_01_000001_create_departments_table', 1),
(37, '2024_01_01_000002_create_users_table', 1),
(38, '2024_01_01_000003_add_fk_departments_manager', 1),
(39, '2024_01_01_000004_create_programs_table', 1),
(40, '2024_01_01_000005_create_enrollments_table', 1),
(41, '2024_01_01_000006_create_modules_table', 1),
(42, '2024_01_01_000007_create_training_sessions_table', 1),
(43, '2024_01_01_000008_create_attendance_table', 1),
(44, '2024_01_01_000009_create_ojt_logs_table', 1),
(45, '2024_01_01_000010_create_assessments_table', 1),
(46, '2024_01_01_000011_create_assessment_questions_table', 1),
(47, '2024_01_01_000012_create_assessment_results_table', 1),
(48, '2024_01_01_000013_create_documents_table', 1),
(49, '2024_01_01_000014_create_certificates_table', 1),
(50, '2024_01_01_000015_create_notifications_table', 1),
(51, '2024_01_01_000016_create_activity_logs_table', 1),
(52, '2024_01_01_000017_add_performance_indexes', 2),
(53, '2024_01_01_000018_create_skill_matrices_table', 3),
(54, '2024_01_01_000019_create_skill_matrix_items_table', 3),
(55, '2024_01_01_000020_create_reskill_trainings_table', 3),
(56, '2024_01_01_000021_add_skill_matrix_to_programs_table', 3);

-- --------------------------------------------------------

--
-- Table structure for table `modules`
--

CREATE TABLE `modules` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `program_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `objectives` text DEFAULT NULL,
  `duration_hrs` decimal(5,2) NOT NULL DEFAULT 0.00,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `material_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `modules`
--

INSERT INTO `modules` (`id`, `program_id`, `title`, `description`, `objectives`, `duration_hrs`, `order_no`, `material_url`, `created_at`, `updated_at`) VALUES
(1, 1, 'Introduction to Web Technologies', 'Covers HTML5, CSS3, and responsive design principles.', 'Build a responsive static webpage by end of module.', 40.00, 1, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 1, 'JavaScript & Frontend Development', 'Covers DOM manipulation, ES6+, and AJAX.', 'Implement interactive UI components using vanilla JS.', 60.00, 2, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(3, 2, 'Recruitment & Selection Process', 'Understanding end-to-end recruitment workflows.', 'Conduct a mock recruitment cycle.', 30.00, 1, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(4, 3, 'LAYERING', 'LAYER', NULL, 0.00, 1, NULL, '2026-06-15 05:07:02', '2026-06-15 05:07:02');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `type` enum('info','success','warning','error') NOT NULL DEFAULT 'info',
  `is_read` tinyint(4) NOT NULL DEFAULT 0,
  `link` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `is_read`, `link`, `created_at`, `updated_at`) VALUES
(1, 3, 'New Log Submitted', 'Pedro Reyes has submitted a daily log for review.', 'info', 1, '/trainer/logs', '2026-05-19 03:57:05', '2026-05-19 04:50:56'),
(2, 5, 'Log Approved', 'Your daily log for 2026-05-14 has been approved.', 'success', 1, '/user/logs', '2026-05-19 03:57:05', '2026-05-26 02:23:51'),
(3, 2, 'Program Pending Approval', 'Mani submitted \"PCB DESIGN\" for approval.', 'info', 1, '/manager/approvals', '2026-06-15 05:07:14', '2026-06-15 05:08:53'),
(4, 11, 'Program Approved', 'Your program \'PCB DESIGN\' has been approved.', 'success', 0, '/trainer/programs', '2026-06-15 05:08:01', '2026-06-15 05:08:01');

-- --------------------------------------------------------

--
-- Table structure for table `ojt_logs`
--

CREATE TABLE `ojt_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `program_id` bigint(20) UNSIGNED NOT NULL,
  `log_date` date NOT NULL,
  `log_type` enum('daily','weekly') NOT NULL DEFAULT 'daily',
  `activities` text NOT NULL,
  `learnings` text DEFAULT NULL,
  `hours_rendered` decimal(4,2) NOT NULL DEFAULT 0.00,
  `status` enum('draft','submitted','approved','rejected') NOT NULL DEFAULT 'draft',
  `reviewed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `review_remarks` text DEFAULT NULL,
  `submitted_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ojt_logs`
--

INSERT INTO `ojt_logs` (`id`, `user_id`, `program_id`, `log_date`, `log_type`, `activities`, `learnings`, `hours_rendered`, `status`, `reviewed_by`, `reviewed_at`, `review_remarks`, `submitted_at`, `created_at`, `updated_at`) VALUES
(1, 5, 1, '2026-05-14', 'daily', 'Completed HTML structure for the assigned project page. Attended team stand-up.', 'Learned semantic HTML5 elements and their importance for SEO.', 8.00, 'approved', 3, '2026-05-15 09:27:08', 'Great work! Keep it up.', '2026-05-14 09:27:08', '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 5, 1, '2026-05-17', 'daily', 'Worked on CSS styling and responsive layout using Flexbox.', 'Understood media queries for responsive design.', 8.00, 'submitted', NULL, NULL, NULL, '2026-05-17 09:27:08', '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(3, 6, 1, '2026-05-16', 'daily', 'Built a registration form with HTML5 validation.', 'Learned form elements, input types, and native browser validation.', 7.50, 'submitted', NULL, NULL, NULL, '2026-05-16 09:27:08', '2026-05-19 03:57:05', '2026-05-19 03:57:05');

-- --------------------------------------------------------

--
-- Table structure for table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `programs`
--

CREATE TABLE `programs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `department_id` bigint(20) UNSIGNED NOT NULL,
  `trainer_id` bigint(20) UNSIGNED NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `total_hours` decimal(6,2) NOT NULL DEFAULT 0.00,
  `is_reskill` tinyint(1) NOT NULL DEFAULT 0,
  `skill_matrix_id` bigint(20) UNSIGNED DEFAULT NULL,
  `status` enum('draft','pending_approval','active','completed','archived') NOT NULL DEFAULT 'draft',
  `approved_by` bigint(20) UNSIGNED DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `created_by` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `programs`
--

INSERT INTO `programs` (`id`, `title`, `description`, `department_id`, `trainer_id`, `start_date`, `end_date`, `total_hours`, `is_reskill`, `skill_matrix_id`, `status`, `approved_by`, `approved_at`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Web Development Fundamentals OJT', 'A comprehensive OJT program covering HTML, CSS, JavaScript, and PHP basics.', 1, 3, '2026-04-19', '2026-07-18', 240.00, 0, NULL, 'active', 2, '2026-04-20 09:27:08', 3, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 'HR Operations & Employee Relations OJT', 'OJT program focusing on HR processes, recruitment, and employee management.', 2, 4, '2026-05-04', '2026-08-02', 180.00, 0, NULL, 'active', 2, '2026-05-05 09:27:08', 4, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(3, 'PCB DESIGN', 'TEST', 1, 11, '2026-06-15', '2026-07-11', 0.00, 0, NULL, 'active', 2, '2026-06-15 10:38:01', 11, '2026-06-15 05:07:02', '2026-06-15 05:08:01');

-- --------------------------------------------------------

--
-- Table structure for table `reskill_trainings`
--

CREATE TABLE `reskill_trainings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `skill_matrix_id` bigint(20) UNSIGNED NOT NULL,
  `skill_matrix_item_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `program_id` bigint(20) UNSIGNED DEFAULT NULL,
  `status` enum('scheduled','in_progress','completed','assessed') NOT NULL DEFAULT 'scheduled',
  `assessment_score` decimal(5,2) DEFAULT NULL,
  `assessment_passed` tinyint(1) NOT NULL DEFAULT 0,
  `scheduled_at` datetime DEFAULT NULL,
  `launched_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `skill_matrices`
--

CREATE TABLE `skill_matrices` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `department_id` bigint(20) UNSIGNED NOT NULL,
  `trainer_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('draft','submitted','consolidated','under_review','sent_to_manager','manager_reviewed','sent_to_admin','admin_approved','framework_set','circulated','sample_verified','completed') NOT NULL DEFAULT 'draft',
  `current_reviewer_role` enum('trainer','manager','admin') NOT NULL DEFAULT 'trainer',
  `manager_id` bigint(20) UNSIGNED DEFAULT NULL,
  `admin_id` bigint(20) UNSIGNED DEFAULT NULL,
  `manager_remarks` text DEFAULT NULL,
  `admin_remarks` text DEFAULT NULL,
  `framework_notes` text DEFAULT NULL,
  `gap_analysis_completed_at` datetime DEFAULT NULL,
  `training_scheduled_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `skill_matrices`
--

INSERT INTO `skill_matrices` (`id`, `department_id`, `trainer_id`, `title`, `description`, `status`, `current_reviewer_role`, `manager_id`, `admin_id`, `manager_remarks`, `admin_remarks`, `framework_notes`, `gap_analysis_completed_at`, `training_scheduled_at`, `completed_at`, `created_at`, `updated_at`) VALUES
(1, 1, 3, 'My Skill Matrix - 2026', NULL, 'submitted', 'trainer', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-06-15 04:52:55', '2026-06-15 04:52:55');

-- --------------------------------------------------------

--
-- Table structure for table `skill_matrix_items`
--

CREATE TABLE `skill_matrix_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `skill_matrix_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `skill_category` varchar(100) DEFAULT NULL,
  `skill_name` varchar(200) NOT NULL,
  `self_rating` tinyint(4) NOT NULL DEFAULT 0,
  `trainer_rating` tinyint(4) NOT NULL DEFAULT 0,
  `required_rating` tinyint(4) NOT NULL DEFAULT 3,
  `is_gap_flagged` tinyint(1) NOT NULL DEFAULT 0,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `skill_matrix_items`
--

INSERT INTO `skill_matrix_items` (`id`, `skill_matrix_id`, `user_id`, `skill_category`, `skill_name`, `self_rating`, `trainer_rating`, `required_rating`, `is_gap_flagged`, `remarks`, `created_at`, `updated_at`) VALUES
(1, 1, 5, 'Technical', 'PLC Programming', 4, 0, 3, 0, NULL, '2026-06-15 04:52:55', '2026-06-15 04:52:55'),
(2, 1, 5, 'Safety', 'PCB Design', 4, 0, 3, 0, NULL, '2026-06-15 04:52:55', '2026-06-15 04:52:55');

-- --------------------------------------------------------

--
-- Table structure for table `training_sessions`
--

CREATE TABLE `training_sessions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `module_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(200) NOT NULL,
  `session_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `venue` varchar(200) DEFAULT NULL,
  `meeting_url` varchar(255) DEFAULT NULL,
  `status` enum('scheduled','ongoing','completed','cancelled') NOT NULL DEFAULT 'scheduled',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `training_sessions`
--

INSERT INTO `training_sessions` (`id`, `module_id`, `title`, `session_date`, `start_time`, `end_time`, `venue`, `meeting_url`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'HTML5 Fundamentals', '2026-04-24', '09:00:00', '12:00:00', 'Training Room A', NULL, 'completed', '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(2, 1, 'CSS3 & Flexbox', '2026-04-29', '09:00:00', '12:00:00', 'Training Room A', NULL, 'completed', '2026-05-19 03:57:05', '2026-05-19 03:57:05');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `employee_id` varchar(50) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','manager','trainer','user') NOT NULL DEFAULT 'user',
  `department_id` bigint(20) UNSIGNED DEFAULT NULL,
  `profile_photo` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `is_active` tinyint(4) NOT NULL DEFAULT 1,
  `last_login` datetime DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `employee_id`, `name`, `email`, `password`, `role`, `department_id`, `profile_photo`, `phone`, `is_active`, `last_login`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'EMP-ADM-001', 'System Administrator', 'admin@ojt.com', '$2y$12$1dARVixuNuciko/JZENEGutsKz3mZW5Y6GEc8uKzutr9vq05AXHWW', 'admin', 1, NULL, NULL, 1, '2026-05-25 07:15:09', NULL, '2026-05-19 03:57:05', '2026-05-25 01:45:09'),
(2, 'EMP-MGR-001', 'Maria Santos', 'manager@ojt.com', '$2y$12$KOoilpZDtjVTAkB5B2yya.bx/wtf0bWKWWyzTyEE9DLtpZE4jHrfa', 'manager', 1, NULL, NULL, 1, '2026-06-15 10:37:50', NULL, '2026-05-19 03:57:05', '2026-06-15 05:07:50'),
(3, 'EMP-TRN-001', 'Juan dela Cruz', 'trainer1@ojt.com', '$2y$12$PWXjLjiDe7p8/u0D.ecj0ecAoxtEckBYyGhPTRXIlyLbZ93Zv8Am.', 'trainer', 1, NULL, '09171234567', 1, '2026-05-26 07:49:30', NULL, '2026-05-19 03:57:05', '2026-05-26 02:19:30'),
(4, 'EMP-TRN-002', 'Ana Reyes', 'trainer2@ojt.com', '$2y$12$jwuma3WhJp60wMNsIM4bR.06iJJEegJdkSaK.LYzYAItT6R0Rjrfu', 'trainer', 2, NULL, '09281234567', 1, NULL, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(5, 'EMP-OJT-001', 'Pedro Reyes', 'trainee1@ojt.com', '$2y$12$OaPZHmI1rp84i8jFTIKRo.XmEBsa0iYgr30wy7lpn5eOiKYfpem4C', 'user', 1, NULL, NULL, 1, '2026-06-15 11:17:37', NULL, '2026-05-19 03:57:05', '2026-06-15 05:47:37'),
(6, 'EMP-OJT-002', 'Luisa Garcia', 'trainee2@ojt.com', '$2y$12$U1PeqzhfesbK0EjdUHbZ9OxWAN9CuVFcrFEloWxw1fghl6K1ZoJsC', 'user', 1, NULL, NULL, 1, NULL, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(7, 'EMP-OJT-003', 'Marco Bautista', 'trainee3@ojt.com', '$2y$12$32/Pn501WtMbQ0dXY6DG3eUYzLqbirDHUuqs738fUreRDiZ6ikcFu', 'user', 2, NULL, NULL, 1, NULL, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(8, 'EMP-OJT-004', 'Sofia Mendoza', 'trainee4@ojt.com', '$2y$12$nIT/o37sMMSSEkNpByaJmOPZCdgYnANVvsKZXrJyVnQNjBRAd2Tl6', 'user', 2, NULL, NULL, 1, NULL, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(9, 'EMP-OJT-005', 'Carlos Aquino', 'trainee5@ojt.com', '$2y$12$Jm8u9.WblWKo4/.Ck1zrpOOLvr3znkPdd24Gpngwd4GxHyRRyDRRa', 'user', 3, NULL, NULL, 1, NULL, NULL, '2026-05-19 03:57:05', '2026-05-19 03:57:05'),
(10, 'EMP-ADM-002', 'Thirumoorthi', 'thirugst7@gmail.com', '$2y$12$txaV9o/hDXPvV3wM/0VGS.3nguHUK6nOISuorCqiMQPDZE1athsR.', 'admin', 3, NULL, '9965022420', 1, '2026-06-18 10:51:09', NULL, '2026-05-19 05:13:18', '2026-06-18 05:21:09'),
(11, 'EMP-TRN-003', 'Mani', 'mani@gmail.com', '$2y$12$a2s4zii8tWzdF/Ec0LrUE.vjn1s1l75jkKRLv8E9Gr4mOE4IWCY66', 'trainer', 1, NULL, '9987689099', 1, '2026-06-15 10:25:47', NULL, '2026-05-19 06:31:52', '2026-06-15 04:55:47');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `activity_logs_user_id_foreign` (`user_id`);

--
-- Indexes for table `assessments`
--
ALTER TABLE `assessments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `assessments_module_id_foreign` (`module_id`),
  ADD KEY `assessments_created_by_foreign` (`created_by`);

--
-- Indexes for table `assessment_questions`
--
ALTER TABLE `assessment_questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `assessment_questions_assessment_id_foreign` (`assessment_id`);

--
-- Indexes for table `assessment_results`
--
ALTER TABLE `assessment_results`
  ADD PRIMARY KEY (`id`),
  ADD KEY `assessment_results_assessment_id_foreign` (`assessment_id`),
  ADD KEY `assessment_results_user_id_foreign` (`user_id`),
  ADD KEY `assessment_results_graded_by_foreign` (`graded_by`);

--
-- Indexes for table `attendance`
--
ALTER TABLE `attendance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_attendance` (`session_id`,`user_id`),
  ADD KEY `attendance_user_id_foreign` (`user_id`),
  ADD KEY `attendance_marked_by_foreign` (`marked_by`);

--
-- Indexes for table `certificates`
--
ALTER TABLE `certificates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `certificates_cert_number_unique` (`cert_number`),
  ADD KEY `certificates_user_id_foreign` (`user_id`),
  ADD KEY `certificates_program_id_foreign` (`program_id`),
  ADD KEY `certificates_issued_by_foreign` (`issued_by`),
  ADD KEY `certificates_signed_by_foreign` (`signed_by`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `departments_code_unique` (`code`),
  ADD KEY `departments_manager_id_foreign` (`manager_id`);

--
-- Indexes for table `documents`
--
ALTER TABLE `documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `documents_user_id_foreign` (`user_id`),
  ADD KEY `documents_program_id_foreign` (`program_id`),
  ADD KEY `documents_uploaded_by_foreign` (`uploaded_by`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_enrollment` (`program_id`,`user_id`),
  ADD KEY `enrollments_user_id_foreign` (`user_id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `modules`
--
ALTER TABLE `modules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `modules_program_id_foreign` (`program_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_user_id_foreign` (`user_id`);

--
-- Indexes for table `ojt_logs`
--
ALTER TABLE `ojt_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ojt_logs_user_id_foreign` (`user_id`),
  ADD KEY `ojt_logs_program_id_foreign` (`program_id`),
  ADD KEY `ojt_logs_reviewed_by_foreign` (`reviewed_by`),
  ADD KEY `ojt_logs_status_log_date_index` (`status`,`log_date`);

--
-- Indexes for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Indexes for table `programs`
--
ALTER TABLE `programs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `programs_department_id_foreign` (`department_id`),
  ADD KEY `programs_trainer_id_foreign` (`trainer_id`),
  ADD KEY `programs_approved_by_foreign` (`approved_by`),
  ADD KEY `programs_created_by_foreign` (`created_by`),
  ADD KEY `programs_status_index` (`status`),
  ADD KEY `programs_skill_matrix_id_foreign` (`skill_matrix_id`);

--
-- Indexes for table `reskill_trainings`
--
ALTER TABLE `reskill_trainings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reskill_trainings_skill_matrix_id_foreign` (`skill_matrix_id`),
  ADD KEY `reskill_trainings_skill_matrix_item_id_foreign` (`skill_matrix_item_id`),
  ADD KEY `reskill_trainings_user_id_foreign` (`user_id`),
  ADD KEY `reskill_trainings_program_id_foreign` (`program_id`);

--
-- Indexes for table `skill_matrices`
--
ALTER TABLE `skill_matrices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `skill_matrices_department_id_foreign` (`department_id`),
  ADD KEY `skill_matrices_trainer_id_foreign` (`trainer_id`),
  ADD KEY `skill_matrices_manager_id_foreign` (`manager_id`),
  ADD KEY `skill_matrices_admin_id_foreign` (`admin_id`);

--
-- Indexes for table `skill_matrix_items`
--
ALTER TABLE `skill_matrix_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `skill_matrix_items_skill_matrix_id_foreign` (`skill_matrix_id`),
  ADD KEY `skill_matrix_items_user_id_foreign` (`user_id`);

--
-- Indexes for table `training_sessions`
--
ALTER TABLE `training_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `training_sessions_module_id_foreign` (`module_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD UNIQUE KEY `users_employee_id_unique` (`employee_id`),
  ADD KEY `users_department_id_foreign` (`department_id`),
  ADD KEY `users_role_is_active_index` (`role`,`is_active`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT for table `assessments`
--
ALTER TABLE `assessments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `assessment_questions`
--
ALTER TABLE `assessment_questions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `assessment_results`
--
ALTER TABLE `assessment_results`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `attendance`
--
ALTER TABLE `attendance`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `certificates`
--
ALTER TABLE `certificates`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `documents`
--
ALTER TABLE `documents`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT for table `modules`
--
ALTER TABLE `modules`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `ojt_logs`
--
ALTER TABLE `ojt_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `programs`
--
ALTER TABLE `programs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `reskill_trainings`
--
ALTER TABLE `reskill_trainings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `skill_matrices`
--
ALTER TABLE `skill_matrices`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `skill_matrix_items`
--
ALTER TABLE `skill_matrix_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `training_sessions`
--
ALTER TABLE `training_sessions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `assessments`
--
ALTER TABLE `assessments`
  ADD CONSTRAINT `assessments_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `assessments_module_id_foreign` FOREIGN KEY (`module_id`) REFERENCES `modules` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `assessment_questions`
--
ALTER TABLE `assessment_questions`
  ADD CONSTRAINT `assessment_questions_assessment_id_foreign` FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `assessment_results`
--
ALTER TABLE `assessment_results`
  ADD CONSTRAINT `assessment_results_assessment_id_foreign` FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`id`),
  ADD CONSTRAINT `assessment_results_graded_by_foreign` FOREIGN KEY (`graded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `assessment_results_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `attendance_marked_by_foreign` FOREIGN KEY (`marked_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `attendance_session_id_foreign` FOREIGN KEY (`session_id`) REFERENCES `training_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `attendance_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `certificates`
--
ALTER TABLE `certificates`
  ADD CONSTRAINT `certificates_issued_by_foreign` FOREIGN KEY (`issued_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `certificates_program_id_foreign` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`),
  ADD CONSTRAINT `certificates_signed_by_foreign` FOREIGN KEY (`signed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `certificates_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `departments`
--
ALTER TABLE `departments`
  ADD CONSTRAINT `departments_manager_id_foreign` FOREIGN KEY (`manager_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `documents`
--
ALTER TABLE `documents`
  ADD CONSTRAINT `documents_program_id_foreign` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `documents_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `documents_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD CONSTRAINT `enrollments_program_id_foreign` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `enrollments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `modules`
--
ALTER TABLE `modules`
  ADD CONSTRAINT `modules_program_id_foreign` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `ojt_logs`
--
ALTER TABLE `ojt_logs`
  ADD CONSTRAINT `ojt_logs_program_id_foreign` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`),
  ADD CONSTRAINT `ojt_logs_reviewed_by_foreign` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `ojt_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `programs`
--
ALTER TABLE `programs`
  ADD CONSTRAINT `programs_approved_by_foreign` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `programs_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `programs_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `programs_skill_matrix_id_foreign` FOREIGN KEY (`skill_matrix_id`) REFERENCES `skill_matrices` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `programs_trainer_id_foreign` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `reskill_trainings`
--
ALTER TABLE `reskill_trainings`
  ADD CONSTRAINT `reskill_trainings_program_id_foreign` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `reskill_trainings_skill_matrix_id_foreign` FOREIGN KEY (`skill_matrix_id`) REFERENCES `skill_matrices` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reskill_trainings_skill_matrix_item_id_foreign` FOREIGN KEY (`skill_matrix_item_id`) REFERENCES `skill_matrix_items` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reskill_trainings_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `skill_matrices`
--
ALTER TABLE `skill_matrices`
  ADD CONSTRAINT `skill_matrices_admin_id_foreign` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `skill_matrices_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `skill_matrices_manager_id_foreign` FOREIGN KEY (`manager_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `skill_matrices_trainer_id_foreign` FOREIGN KEY (`trainer_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `skill_matrix_items`
--
ALTER TABLE `skill_matrix_items`
  ADD CONSTRAINT `skill_matrix_items_skill_matrix_id_foreign` FOREIGN KEY (`skill_matrix_id`) REFERENCES `skill_matrices` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `skill_matrix_items_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `training_sessions`
--
ALTER TABLE `training_sessions`
  ADD CONSTRAINT `training_sessions_module_id_foreign` FOREIGN KEY (`module_id`) REFERENCES `modules` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
