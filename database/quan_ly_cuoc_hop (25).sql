-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 02, 2026 at 12:08 PM
-- Server version: 8.4.7
-- PHP Version: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `quan_ly_cuoc_hop`
--

-- --------------------------------------------------------

--
-- Table structure for table `bien_ban_cuoc_hop`
--

DROP TABLE IF EXISTS `bien_ban_cuoc_hop`;
CREATE TABLE IF NOT EXISTS `bien_ban_cuoc_hop` (
  `bien_ban_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `nguoi_soan_id` int NOT NULL,
  `nguoi_duyet_id` int DEFAULT NULL,
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `noi_dung_goc` longtext COLLATE utf8mb4_unicode_ci,
  `noi_dung_chinh_thuc` longtext COLLATE utf8mb4_unicode_ci,
  `duong_dan_file_word` varchar(700) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duong_dan_file_pdf` varchar(700) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trang_thai` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NHAP',
  `y_kien_phan_hoi` text COLLATE utf8mb4_unicode_ci,
  `ngay_soan` datetime DEFAULT NULL,
  `ngay_trinh_duyet` datetime DEFAULT NULL,
  `ngay_duyet` datetime DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `ngay_phat_hanh` datetime DEFAULT NULL,
  PRIMARY KEY (`bien_ban_id`),
  UNIQUE KEY `uk_bien_ban_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_bien_ban_nguoi_soan` (`nguoi_soan_id`),
  KEY `idx_bien_ban_nguoi_duyet` (`nguoi_duyet_id`),
  KEY `idx_bien_ban_trang_thai` (`trang_thai`)
) ENGINE=InnoDB AUTO_INCREMENT=420 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `bien_ban_cuoc_hop`
--

INSERT INTO `bien_ban_cuoc_hop` (`bien_ban_id`, `cuoc_hop_id`, `nguoi_soan_id`, `nguoi_duyet_id`, `tieu_de`, `noi_dung_goc`, `noi_dung_chinh_thuc`, `duong_dan_file_word`, `duong_dan_file_pdf`, `trang_thai`, `y_kien_phan_hoi`, `ngay_soan`, `ngay_trinh_duyet`, `ngay_duyet`, `ngay_tao`, `ngay_cap_nhat`, `ngay_phat_hanh`) VALUES
(401, 107, 6, 5, 'Biên bản tổng kết Văn phòng', NULL, 'Thống nhất lập bảng theo dõi hồ sơ.', NULL, NULL, 'DA_PHE_DUYET', NULL, '2026-11-11 17:45:26', '2026-11-11 18:45:26', '2026-11-11 19:45:26', '2026-11-12 15:45:26', NULL, NULL),
(402, 103, 6, 5, 'Biên bản cuộc họp: Họp nội bộ chờ trưởng phòng duyệt', 'aaaaaa', 'câcssaaaa', NULL, NULL, 'DA_PHE_DUYET', 'oke', '2026-11-12 17:07:14', '2026-11-12 17:10:16', '2026-11-12 17:14:42', '2026-11-12 17:07:14', '2026-11-12 17:14:42', NULL),
(403, 110, 10, 11, 'Biên bản cuộc họp: Họp triển khai kế hoạch laafn 2', 'a', 'a', NULL, NULL, 'DA_PHAT_HANH', NULL, '2026-11-14 00:06:05', '2026-11-14 00:08:56', '2026-11-14 00:09:02', '2026-11-14 00:06:04', '2026-11-18 15:35:51', NULL),
(404, 111, 10, 11, 'Biên bản cuộc họp: Họp nội bộ chuẩn bị kế hoạch tuần lần 3', 'đc này đc kia', 'này này này này kia', NULL, NULL, 'DA_PHE_DUYET', 'oke', '2026-11-14 00:40:10', '2026-11-14 00:41:15', '2026-11-14 00:41:22', '2026-11-14 00:40:10', '2026-11-14 00:41:21', NULL),
(405, 105, 6, 4, 'Biên bản cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'hhhhhhh', 'hhhh', NULL, NULL, 'DA_PHAT_HANH', 'oke', '2026-11-14 15:27:02', '2026-11-14 15:27:18', '2026-11-18 00:00:04', '2026-11-14 15:27:01', '2026-11-18 15:30:45', NULL),
(406, 115, 10, 11, 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'hih hahaaa', 'biểu quyết chưa load đc nên ko có kết quả biểu quyết  , cần tạo thêm lối về từ calendar sang cuộc họp', NULL, NULL, 'DA_PHAT_HANH', 'ok tiếp theo cần bổ sung file  và ai phân tích cuộc họp', '2026-11-17 23:17:50', '2026-11-17 23:18:06', '2026-11-17 23:19:29', '2026-11-17 23:17:49', '2026-11-17 23:20:19', NULL),
(407, 116, 13, 4, 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'này nay này', 'aaaaaaaaa', NULL, NULL, 'DA_PHAT_HANH', 'aaaaaaa', '2026-11-18 00:05:57', '2026-11-18 00:55:59', '2026-11-18 00:56:09', '2026-11-18 00:05:56', '2026-11-18 00:56:10', NULL),
(408, 117, 6, 4, 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'aaaaaaaa', 'tạm thời chưa có ai nên chưa dùng để hỗ trợ tạo biên bản đc\n\nnếu bổ sung thêm file thì sao', NULL, NULL, 'DA_PHAT_HANH', 'oke có file đc đó', '2026-11-18 02:21:47', '2026-11-18 02:25:00', '2026-11-18 02:25:24', '2026-11-18 02:21:46', '2026-11-18 02:25:39', NULL),
(409, 114, 10, 11, 'Biên bản cuộc họp: aaa', 'aaaaaa', 'áaaaaa', NULL, NULL, 'DA_PHAT_HANH', 'aaaaaaaaaaaa', '2026-11-18 15:50:30', '2026-11-18 15:50:40', '2026-11-18 15:50:55', '2026-11-18 15:50:29', '2026-11-18 15:50:55', NULL),
(410, 113, 12, 11, 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'aaaaaaaaaaa', 'aaaaaaaaaaaaaaaaaaa', NULL, NULL, 'DA_PHAT_HANH', 'aaaaaaaaaaaaa', '2026-11-18 16:39:21', '2026-11-18 16:39:30', '2026-11-18 16:39:53', '2026-11-18 16:39:21', '2026-11-18 16:39:54', NULL),
(411, 118, 5, 4, 'Biên bản cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'aaaaaaaaa', 'aaaaaaaaaaa', NULL, NULL, 'DA_PHAT_HANH', NULL, '2026-11-18 17:14:30', '2026-11-18 17:19:36', '2026-11-18 17:20:20', '2026-11-18 17:14:29', '2026-11-18 17:21:10', NULL),
(412, 119, 10, 11, 'Biên bản cuộc họp: test họp nội bộ', 'aaaaaa', 'aaaaaa', NULL, NULL, 'DA_PHE_DUYET', NULL, '2026-11-18 20:23:41', '2026-11-18 20:24:03', '2026-11-18 20:24:15', '2026-11-18 20:23:41', '2026-11-18 20:24:14', NULL),
(413, 120, 10, 11, 'Biên bản cuộc họp: test websocket', 'ha', 'haaihhi tnashdaaaaaaaaaaaaa', NULL, NULL, 'DA_PHAT_HANH', 'oke đã xử lý', '2026-11-18 21:10:17', '2026-11-18 21:11:00', '2026-11-18 21:11:17', '2026-11-18 21:10:16', '2026-11-18 21:13:25', NULL),
(414, 127, 15, 4, 'Biên bản cuộc họp: test khách mời ngoài', 'aaaaaaaa', 'aaaaaaaaaaaa', NULL, NULL, 'DA_PHAT_HANH', NULL, '2026-11-20 22:06:34', '2026-11-20 22:06:44', '2026-11-20 22:06:53', '2026-11-20 22:06:33', '2026-11-20 22:06:54', NULL),
(415, 130, 13, NULL, 'Biên bản cuộc họp: ggg', 'aaaaaaaaa', 'aaaaaaaa', NULL, NULL, 'NHAP', NULL, '2026-11-21 14:15:26', NULL, NULL, '2026-11-21 14:15:26', NULL, NULL),
(416, 138, 6, 4, 'Biên bản cuộc họp: họpp test lịch', 'GHI CHÚ CUỘC HỌP\n\na\nNgười phát biểu — thanh\nÝ kiến chính — hihhi\nNội dung chủ trì chốt — abcde fgh\n\ntest ghi chú\nNgười phát biểu — thu kí\nÝ kiến chính — test ghi chú trên tab\nNội dung chủ trì chốt — cần thiết kế hoàn thiện hơn\n\nhihi\nNội dung chủ trì chốt — hihahaha nếu ko fill các ô trên thì sao', 'GHI CHÚ CUỘC HỌP\n\na\nNgười phát biểu — thanh\nÝ kiến chính — hihhi\nNội dung chủ trì chốt — abcde fgh\n\ntest ghi chú\nNgười phát biểu — thu kí\nÝ kiến chính — test ghi chú trên tab\nNội dung chủ trì chốt — cần thiết kế hoàn thiện hơn\n\nhihi\nNội dung chủ trì chốt — hihahaha nếu ko fill các ô trên thì sao\n\nĐIỂM DANH THÀNH VIÊN NỘI BỘ\n- Nguyen Van Test Updated — Có mặt\n- Nguyễn Thị Lan — Có mặt\n- luchithanh — Chưa điểm danh\n\nKẾT QUẢ BIỂU QUYẾT\nChưa có biểu quyết đã đóng.', NULL, NULL, 'DA_PHAT_HANH', NULL, '2026-11-25 21:58:17', '2026-11-25 21:58:20', '2026-11-25 21:58:32', '2026-11-25 21:58:17', '2026-11-25 21:58:33', '2026-11-25 21:58:34'),
(417, 143, 6, 4, 'Biên bản cuộc họp: test đề xuất', NULL, '.', NULL, NULL, 'DA_PHAT_HANH', NULL, '2026-11-28 00:20:22', '2026-11-28 00:20:36', '2026-11-28 00:20:38', '2026-11-28 00:20:21', '2026-11-28 00:20:39', '2026-11-28 00:20:39'),
(418, 146, 13, 4, 'Biên bản cuộc họp: ádsadas á', 'aaa', 'aaaaaaa', NULL, NULL, 'DA_PHAT_HANH', NULL, '2026-11-30 01:51:46', '2026-11-30 01:51:47', '2026-11-30 01:51:59', '2026-11-30 01:51:45', '2026-11-30 01:51:59', '2026-11-30 01:52:00'),
(419, 147, 10, 11, 'Biên bản cuộc họp: họp kế hoạch 50%', 'aaaaaa', 'aaaaaa', NULL, NULL, 'DA_PHAT_HANH', NULL, '2026-11-30 02:15:45', '2026-11-30 02:15:46', '2026-11-30 02:15:53', '2026-11-30 02:15:44', '2026-11-30 02:15:54', '2026-11-30 02:15:54');

-- --------------------------------------------------------

--
-- Table structure for table `bieu_quyet`
--

DROP TABLE IF EXISTS `bieu_quyet`;
CREATE TABLE IF NOT EXISTS `bieu_quyet` (
  `bieu_quyet_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `nguoi_tao_id` int NOT NULL,
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `noi_dung` text COLLATE utf8mb4_unicode_ci,
  `che_do_bieu_quyet` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CONG_KHAI',
  `cho_phep_trang_thai` tinyint(1) NOT NULL DEFAULT '1',
  `ty_le_tham_gia_toi_thieu` decimal(5,2) DEFAULT NULL,
  `thoi_gian_bat_dau` datetime NOT NULL,
  `thoi_gian_ket_thuc` datetime NOT NULL,
  `trang_thai` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NHAP',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `so_thanh_vien_co_mat_khi_dong` bigint DEFAULT NULL,
  `nghi_quyet_id` int DEFAULT NULL,
  `ket_qua_nghi_quyet` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tai_lieu_nghi_quyet_id` int DEFAULT NULL,
  `phuong_thuc` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TAN_THANH',
  `thoi_luong_phut` int DEFAULT NULL,
  PRIMARY KEY (`bieu_quyet_id`),
  KEY `idx_bieu_quyet_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_bieu_quyet_trang_thai` (`trang_thai`),
  KEY `fk_bieu_quyet_nguoi_tao` (`nguoi_tao_id`),
  KEY `fk_bieu_quyet_nghi_quyet` (`cuoc_hop_id`,`nghi_quyet_id`),
  KEY `fk_bieu_quyet_tai_lieu_nghi_quyet` (`tai_lieu_nghi_quyet_id`)
) ;

--
-- Dumping data for table `bieu_quyet`
--

INSERT INTO `bieu_quyet` (`bieu_quyet_id`, `cuoc_hop_id`, `nguoi_tao_id`, `tieu_de`, `noi_dung`, `che_do_bieu_quyet`, `cho_phep_trang_thai`, `ty_le_tham_gia_toi_thieu`, `thoi_gian_bat_dau`, `thoi_gian_ket_thuc`, `trang_thai`, `ngay_tao`, `so_thanh_vien_co_mat_khi_dong`, `nghi_quyet_id`, `ket_qua_nghi_quyet`, `tai_lieu_nghi_quyet_id`, `phuong_thuc`, `thoi_luong_phut`) VALUES
(701, 107, 5, 'Thông qua bảng theo dõi hồ sơ', NULL, 'CONG_KHAI', 1, 50.00, '2026-11-11 16:05:26', '2026-11-11 16:15:26', 'DA_DONG', '2026-11-12 15:45:26', 1, NULL, NULL, NULL, 'TAN_THANH', NULL),
(702, 105, 4, 'Họp triển khai kế hoạch', '1z2aaaaaaaaaa', 'AN_DANH', 1, 70.00, '2026-11-12 17:40:00', '2026-11-12 17:46:00', 'NHAP', '2026-11-12 17:40:27', NULL, NULL, NULL, NULL, 'TAN_THANH', NULL),
(703, 105, 4, 'aaaa', 'sssss', 'CONG_KHAI', 1, 100.00, '2026-11-12 17:49:00', '2026-11-12 17:55:00', 'NHAP', '2026-11-12 17:49:37', NULL, NULL, NULL, NULL, 'TAN_THANH', NULL),
(704, 105, 4, 'Biên bản cuộc họp: Họp nội bộ chờ trưởng phòng duyệt', 'aaaaaaaaaaaa', 'AN_DANH', 1, 100.00, '2026-11-12 18:00:00', '2026-11-12 18:04:00', 'DA_DONG', '2026-11-12 18:00:11', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(705, 105, 4, 'Họp triển khai kế hoạch', 'hihaha', 'CONG_KHAI', 1, 100.00, '2026-11-13 14:38:00', '2026-11-13 14:42:00', 'DA_DONG', '2026-11-13 14:38:17', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(706, 105, 4, 'Họp triển khai kế hoạch', 'hihiaa', 'CONG_KHAI', 1, 100.00, '2026-11-13 14:46:00', '2026-11-13 14:48:00', 'DA_DONG', '2026-11-13 14:46:13', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(707, 105, 4, 'aaaa', 'aaa', 'AN_DANH', 1, 100.00, '2026-11-13 15:13:00', '2026-11-13 15:14:00', 'DA_DONG', '2026-11-13 15:13:29', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(708, 105, 4, 'aaaaaaaaaaaa', 'aaaaaaaaaaaaaaaaaaaa', 'AN_DANH', 1, 100.00, '2026-11-13 15:15:00', '2026-11-13 15:20:00', 'DA_DONG', '2026-11-13 15:15:55', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(709, 105, 4, 'aaaaaaaaaaa', 'aaaaaaaaaaaaa', 'CONG_KHAI', 1, NULL, '2026-11-13 15:19:00', '2026-11-13 15:23:00', 'DA_DONG', '2026-11-13 15:19:41', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(710, 105, 4, 'aaaaaaaabbbbbbbbb', 'accccccccc', 'CONG_KHAI', 1, 100.00, '2026-11-13 15:22:00', '2026-11-13 15:27:00', 'DA_DONG', '2026-11-13 15:23:06', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(711, 105, 4, 'zzzzzzzzz', NULL, 'CONG_KHAI', 1, NULL, '2026-11-13 15:25:00', '2026-11-13 15:27:00', 'DA_DONG', '2026-11-13 15:25:50', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(712, 105, 4, 'qqqqqqqqqqqq', 'aaaaaaaa', 'CONG_KHAI', 1, 100.00, '2026-11-13 15:43:00', '2026-11-13 15:45:00', 'DA_DONG', '2026-11-13 15:43:39', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(713, 105, 4, 'zxzxxxzxzxz', 'ádsaasdsa', 'CONG_KHAI', 1, 100.00, '2026-11-13 15:52:00', '2026-11-13 15:54:00', 'DA_DONG', '2026-11-13 15:52:14', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(714, 105, 4, 'Kết luận cuộc họp: Họp nội bộ chờ trưởng phòng duyệt', 'zxc', 'CONG_KHAI', 1, NULL, '2026-11-13 15:55:00', '2026-11-13 15:57:00', 'DA_DONG', '2026-11-13 15:55:41', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(715, 105, 4, '741852', 'aaaaaaaaaaaaaaaaaaaaaaaaaaa', 'CONG_KHAI', 1, NULL, '2026-11-13 15:58:00', '2026-11-13 16:04:00', 'DA_DONG', '2026-11-13 15:58:48', 2, NULL, NULL, NULL, 'TAN_THANH', NULL),
(716, 105, 4, 'abc', 'aa', 'CONG_KHAI', 1, NULL, '2026-11-13 16:01:00', '2026-11-13 16:03:00', 'DA_DONG', '2026-11-13 16:01:33', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(717, 105, 4, 'Họp triển khai kế hoạch', NULL, 'CONG_KHAI', 1, NULL, '2026-11-13 16:03:00', '2026-11-13 16:06:00', 'DA_DONG', '2026-11-13 16:03:49', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(718, 105, 4, 'Họp triển khai kế hoạch', 'aaaa', 'CONG_KHAI', 1, NULL, '2026-11-13 16:06:00', '2026-11-13 16:08:00', 'DA_DONG', '2026-11-13 16:06:58', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(719, 111, 11, 'vote đá banh', '3/4 gooo', 'CONG_KHAI', 1, 100.00, '2026-11-15 00:30:00', '2026-11-15 00:35:00', 'NHAP', '2026-11-14 00:30:55', NULL, NULL, NULL, NULL, 'TAN_THANH', NULL),
(720, 111, 11, 'hi', NULL, 'CONG_KHAI', 1, NULL, '2026-11-14 00:31:00', '2026-11-14 00:35:00', 'DA_DONG', '2026-11-14 00:31:28', 4, NULL, NULL, NULL, 'TAN_THANH', NULL),
(721, 111, 11, 'vote đi tiệc', '3/4', 'CONG_KHAI', 1, 50.00, '2026-11-14 00:36:00', '2026-11-14 00:39:00', 'DA_DONG', '2026-11-14 00:36:47', 4, NULL, NULL, NULL, 'TAN_THANH', NULL),
(722, 115, 11, 'biểu quyết t7 đá banh', 'aaaaaaaaaa', 'CONG_KHAI', 1, NULL, '2026-11-18 12:12:00', '2026-11-18 12:30:00', 'NHAP', '2026-11-17 23:13:01', NULL, NULL, NULL, NULL, 'TAN_THANH', NULL),
(723, 115, 11, 'aaa hihi', 'aaaaa', 'CONG_KHAI', 1, NULL, '2026-11-17 23:13:00', '2026-11-18 12:13:00', 'DA_DONG', '2026-11-17 23:13:39', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(724, 116, 4, 'hihi hahaa', 'chọn1 trong 2', 'CONG_KHAI', 1, NULL, '2026-11-18 00:01:00', '2026-11-18 01:01:00', 'DA_DONG', '2026-11-18 00:01:54', 4, NULL, NULL, NULL, 'TAN_THANH', NULL),
(725, 117, 4, 'aaaaaaaa', 'aaaaaaa', 'CONG_KHAI', 1, NULL, '2026-11-18 02:17:00', '2026-11-18 03:17:00', 'DA_DONG', '2026-11-18 02:17:53', 5, NULL, NULL, NULL, 'TAN_THANH', NULL),
(726, 114, 11, 'tesst 12313', '123231', 'CONG_KHAI', 1, NULL, '2026-11-18 15:47:00', '2026-11-18 16:47:00', 'DA_DONG', '2026-11-18 15:47:41', 5, NULL, NULL, NULL, 'TAN_THANH', NULL),
(727, 118, 4, 'triẻn khai 2 /3', 'thoát và biểu quyết', 'CONG_KHAI', 1, NULL, '2026-11-18 17:03:00', '2026-11-18 17:06:00', 'DA_DONG', '2026-11-18 17:04:00', 4, NULL, NULL, NULL, 'TAN_THANH', NULL),
(728, 119, 11, 'test biểu quyết', NULL, 'CONG_KHAI', 1, NULL, '2026-11-18 20:12:00', '2026-11-18 21:12:00', 'DA_DONG', '2026-11-18 20:12:37', 1, NULL, NULL, NULL, 'TAN_THANH', NULL),
(729, 120, 11, 'socket oke', '4', 'CONG_KHAI', 1, NULL, '2026-11-18 21:06:00', '2026-11-18 21:12:00', 'DA_DONG', '2026-11-18 21:06:46', 4, NULL, NULL, NULL, 'TAN_THANH', NULL),
(730, 120, 11, 'hahi', 'aaaaaa', 'CONG_KHAI', 1, NULL, '2026-11-18 21:08:00', '2026-11-18 21:12:00', 'DA_DONG', '2026-11-18 21:08:35', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(731, 127, 4, 'chọn thanh làm trưởng phòng', '123', 'CONG_KHAI', 1, NULL, '2026-11-20 22:04:00', '2026-11-20 22:10:00', 'DA_DONG', '2026-11-20 22:05:12', 5, NULL, NULL, NULL, 'TAN_THANH', NULL),
(732, 130, 11, 'aaa', 'aa', 'CONG_KHAI', 1, NULL, '2026-11-21 14:08:00', '2026-11-21 14:12:00', 'DA_DONG', '2026-11-21 14:08:32', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(733, 133, 4, 'biểu quyết yes no trước', '5 yes 5 no', 'CONG_KHAI', 1, NULL, '2026-11-22 22:53:00', '2026-11-22 22:58:00', 'DA_DONG', '2026-11-22 22:53:26', 10, NULL, NULL, NULL, 'TAN_THANH', NULL),
(734, 133, 4, 'Triển khai thí điểm hệ thống quản lý cuộc họp', 'Thống nhất triển khai thí điểm hệ thống trong 30 ngày tại Phòng Hành chính – Tổng hợp. Phạm vi thí điểm gồm lập lịch, gửi lời mời, điểm danh, biểu quyết và lưu trữ biên bản. Cuối đợt thí điểm, chủ trì xem xét báo cáo để quyết định phạm vi triển khai tiếp theo.', 'CONG_KHAI', 1, NULL, '2026-11-22 22:58:00', '2026-11-23 23:12:00', 'DA_DONG', '2026-11-22 22:58:32', 10, 1, 'KHONG_THONG_QUA', NULL, 'TAN_THANH', NULL),
(735, 135, 4, 'Họp nội bộ chuẩn bị kế hoạch tuần', '', 'CONG_KHAI', 1, NULL, '2026-11-23 00:33:00', '2026-11-24 00:33:00', 'DA_DONG', '2026-11-23 00:33:16', 10, 2, 'CHUA_DAT_DA_SO', 1050, 'TAN_THANH', NULL),
(736, 135, 4, 'Họp nội bộ chuẩn bị kế hoạch tuần', '', 'AN_DANH', 1, NULL, '2026-11-23 00:36:00', '2026-11-24 00:36:00', 'DA_DONG', '2026-11-23 00:37:00', 10, 2, 'CHUA_DAT_DA_SO', 1052, 'TAN_THANH', NULL),
(737, 135, 4, 'Họp nội bộ chuẩn bị kế hoạch tuần', '', 'CONG_KHAI', 1, NULL, '2026-11-23 00:37:00', '2026-11-24 00:38:00', 'DA_DONG', '2026-11-23 00:38:06', 10, 2, 'CHUA_DAT_DA_SO', 1053, 'TAN_THANH', NULL),
(738, 135, 4, 'Tiếp tục test luồng 2 — Nghị quyết PDF 1.', '', 'CONG_KHAI', 1, NULL, '2026-11-23 00:41:00', '2026-11-24 00:41:00', 'DA_DONG', '2026-11-23 00:41:47', 3, 3, 'THONG_QUA', 1051, 'TAN_THANH', NULL),
(739, 135, 4, 'Họp nội bộ chuẩn bị kế hoạch tuần', '', 'CONG_KHAI', 1, NULL, '2026-11-23 00:43:00', '2026-11-24 00:43:00', 'DA_DONG', '2026-11-23 00:43:19', 3, 2, 'KHONG_THONG_QUA', 1054, 'TAN_THANH', NULL),
(740, 136, 4, 'Họp nội bộ chuẩn bị kế hoạch tuần', '@custom-variant phong-toi (&:where(.khong-gian-toi, .khong-gian-toi *));\n\n@theme {\n  --color-phong-nen: #111827;\n  --color-phong-mat: #182131;\n  --color-phong-mat-noi: #222e42;\n  --color-phong-vien: #394860;\n  --color-phong-chu: #f1f5fc;\n  --color-phong-chu-phu: #b8c7dc;\n  --color-phong-xanh: #b5d0ff;\n  --color-phong-nhan-xanh: #213956;\n  --color-phong-vien-xanh: #45608b;\n  --color-phong-nut: #2759bc;\n  --color-phong-nut-hover: #346bd1;\n  --color-phong-do: #ffafbe;\n  --color-phong-nhan-do: #3c2431;\n  --color-phong-vien-do: #704254;\n  --color-phong-vang: #fbd391;\n  --color-phong-nhan-vang: #3a3021;\n  --color-phong-vien-vang: #775c37;\n  --color-phong-luc: #8ce6c3;\n  --color-phong-nhan-luc: #143d36;\n  --color-phong-tim: #dcc7ff;\n  --color-phong-nhan-tim: #342b4d;\n  --color-phong-focus: #9fc7ff;\n  --color-phong-menu: #193875;\n  --color-phong-menu-chu: #e7efff;\n  --color-phong-menu-chu-phu: #d1dfff;\n  --color-phong-menu-hover: #284b89;\n  --color-phong-menu-chon: #101e39;\n  --color-phong-tieu-de: #254b96;\n  --color-phong-lua-chon: #243e68;\n}\n\n@utility truong-phong-hop {\n  @apply max-w-full border-phong-vien bg-phong-nen text-phong-chu placeholder:text-phong-chu-phu;\n}\n\n@utility mat-phong-toi {\n  @apply bg-phong-nen text-phong-chu accent-phong-focus [color-scheme:dark];\n}\n\n@utility mat-do-cuoc-hop {\n  --chieu-cao-khong-gian: 100dvh;\n  zoom: calc(1 / var(--ty-le-giao-dien, 1));\n}\n\n@layer base {\n  .khong-gian-toi :where(button, a, input, select, textarea, summary, ul):focus-visible {\n    @apply outline-2 outline-offset-2 outline-phong-focus;\n  }\n}', 'CONG_KHAI', 1, NULL, '2026-11-24 23:16:00', '2026-11-24 23:21:00', 'DA_DONG', '2026-11-24 23:16:59', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(741, 136, 4, 'socket oke', '', 'CONG_KHAI', 1, NULL, '2026-11-24 23:19:00', '2026-11-24 23:24:00', 'DA_DONG', '2026-11-24 23:19:52', 3, 4, 'THONG_QUA', 1060, 'TAN_THANH', NULL),
(742, 136, 4, 'Họp triển khai kế hoạcha', 'a', 'CONG_KHAI', 0, NULL, '2026-11-25 00:09:00', '2026-11-25 00:14:00', 'DA_DONG', '2026-11-25 00:09:25', 3, NULL, NULL, NULL, 'TAN_THANH', NULL),
(743, 136, 4, 'hehe đc ròi nè', 'aaaaaaaaaaaa ngonn', 'CONG_KHAI', 0, NULL, '2026-11-25 00:22:51', '2026-11-25 00:32:51', 'DA_DONG', '2026-11-25 00:22:51', 3, NULL, NULL, NULL, 'CHON_MOT', 10),
(745, 139, 11, 'nghị quyết', '', 'CONG_KHAI', 0, NULL, '2026-11-25 23:59:14', '2026-11-26 00:04:14', 'DA_DONG', '2026-11-25 23:59:13', 4, 6, 'CHUA_DAT_DA_SO', 1073, 'CHON_MOT', 5),
(746, 142, 11, 'Họp nội bộ chuẩn bị kế hoạch tuần', 'aaaaa', 'CONG_KHAI', 1, NULL, '2026-11-27 21:55:01', '2026-11-27 22:05:01', 'DA_DONG', '2026-11-27 21:55:01', 3, NULL, NULL, NULL, 'TAN_THANH', 10),
(747, 142, 11, 'aaa', 'bbb', 'CONG_KHAI', 0, NULL, '2026-11-27 21:55:48', '2026-11-27 22:00:48', 'DA_DONG', '2026-11-27 21:55:48', 2, NULL, NULL, NULL, 'CHON_MOT', 5),
(748, 142, 11, 'danh sách nghị quyết', '', 'CONG_KHAI', 1, NULL, '2026-11-27 21:58:12', '2026-11-27 22:03:12', 'DA_DONG', '2026-11-27 21:58:11', 3, 7, 'CHUA_DAT_DA_SO', 1081, 'TAN_THANH', 5),
(749, 142, 11, 'nghị quyết thứ 2', '', 'CONG_KHAI', 0, NULL, '2026-11-27 21:59:42', '2026-11-27 22:04:42', 'DA_DONG', '2026-11-27 21:59:42', 2, 8, 'THONG_QUA', 1082, 'CHON_MOT', 5),
(750, 145, 5, 'aaaaaaaaaaaaaa test mailâ', 'a', 'CONG_KHAI', 1, NULL, '2026-11-28 02:53:44', '2026-11-28 02:58:44', 'DA_DONG', '2026-11-28 02:53:43', 5, NULL, NULL, NULL, 'TAN_THANH', 5),
(751, 145, 5, 'Họp nội bộ chuẩn bị kế hoạch tuần', 'a', 'CONG_KHAI', 0, NULL, '2026-11-28 02:54:38', '2026-11-28 02:59:38', 'DA_DONG', '2026-11-28 02:54:37', 4, NULL, NULL, NULL, 'CHON_MOT', 5),
(752, 145, 5, 'aaaaaa', '', 'CONG_KHAI', 1, NULL, '2026-11-28 02:56:05', '2026-11-28 03:01:05', 'DA_DONG', '2026-11-28 02:56:04', 4, 9, 'CHUA_DAT_DA_SO', 1089, 'TAN_THANH', 5),
(753, 146, 4, '46', '', 'CONG_KHAI', 0, NULL, '2026-11-30 01:45:56', '2026-11-30 01:50:56', 'DA_DONG', '2026-11-30 01:45:55', 6, 10, 'THONG_QUA', 1093, 'CHON_MOT', 5),
(754, 147, 11, 'aaaaa', '', 'CONG_KHAI', 1, NULL, '2026-11-30 02:09:30', '2026-11-30 02:14:30', 'DA_DONG', '2026-11-30 02:09:30', 7, 11, 'THONG_QUA', 1098, 'TAN_THANH', 5);

-- --------------------------------------------------------

--
-- Table structure for table `cap_nhat_loi_moi_khach`
--

DROP TABLE IF EXISTS `cap_nhat_loi_moi_khach`;
CREATE TABLE IF NOT EXISTS `cap_nhat_loi_moi_khach` (
  `cap_nhat_id` bigint NOT NULL AUTO_INCREMENT,
  `khach_moi_cuoc_hop_id` int NOT NULL,
  `ma_truy_cap_sha256` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `noi_dung` varchar(500) NOT NULL,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`cap_nhat_id`),
  UNIQUE KEY `ma_truy_cap_sha256` (`ma_truy_cap_sha256`),
  KEY `khach_moi_cuoc_hop_id` (`khach_moi_cuoc_hop_id`,`cap_nhat_id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `cap_nhat_loi_moi_khach`
--

INSERT INTO `cap_nhat_loi_moi_khach` (`cap_nhat_id`, `khach_moi_cuoc_hop_id`, `ma_truy_cap_sha256`, `noi_dung`, `ngay_cap_nhat`) VALUES
(1, 10, 'bc07686aca42ce59883c3be64024679a188e43fa100af85bea64a331d324d600', 'Phát hành thư mời', '2026-11-22 23:13:26'),
(2, 11, 'dda20f562afd887e42d0b69182da34ab48bc1e8bf35e238a5fcd044b66dadf6f', 'Phát hành thư mời', '2026-11-23 00:12:47'),
(3, 12, '0b2a694c79a79bb0aa2fcb5708bf1543e657a39547d21b068e6a384c3971a322', 'Phát hành thư mời', '2026-11-23 00:47:57'),
(4, 12, '87fd3b9598b471ae93d7368a11628b09f61bbd53668a7140ad66e6c06d7ce90e', 'Thay đổi lịch họp', '2026-11-23 00:49:37'),
(5, 12, '43d94724a397df4f46dbbdd643d83c7afc5f6faa5d9f9e21aafe9e3637e16d61', 'Bổ sung tài liệu cuộc họp', '2026-11-23 00:51:07'),
(6, 12, '4041ebfb8d91941f4bcd1d98ab026a64a4483e44d0d6e799ba76bf3195e1080a', 'Cập nhật thư mời', '2026-11-23 00:51:09'),
(7, 13, 'bb7b121f5ad4d13e2a654c3c24e7c3b07cc85ef951baee6965bbfc9ca797035f', 'Phát hành thư mời', '2026-11-25 20:02:50'),
(8, 13, '1bf5677eb0a194fb0c4fc177c36ea32079c92dc0a7d2bc54dfed07c63138d0bf', 'Cuộc họp đang chờ dời lịch', '2026-11-25 20:05:04'),
(9, 13, '2ff76228ffc616229e55d3450fb6a18aca4cf93526975dc98c514fb71f5f53fb', 'Hủy cuộc họp', '2026-11-25 20:31:23'),
(10, 14, 'e3407421680f4bef5b5f88b425dae3400183520d78d4f9ea60eba1ec4a541a48', 'Phát hành thư mời', '2026-11-25 20:34:38'),
(11, 14, 'ee4e29291941c956c3c7a6c0c84d3ba75b3b5fed62997c3fdf9e995d388daa13', 'Bổ sung tài liệu cuộc họp', '2026-11-25 20:35:57'),
(12, 14, '30813af9125621dca0dc4d8cb7e8f536e3807bb64c08571c5e2912078e9f61f1', 'Cuộc họp đang chờ dời lịch', '2026-11-25 20:37:13'),
(13, 14, 'c6d2333e5186664c3202023e92ae1bda5655ccd32d307b384b68f63fb25be832', 'Giữ lịch họp cũ', '2026-11-25 20:38:57'),
(14, 15, 'a95ed65179550dbcb0fb2bca22597fe5712ea990304b910cb2e9c3850246b4aa', 'Phát hành thư mời', '2026-11-25 23:55:38'),
(15, 16, 'f64ab2687c4ec16bae084f1ce8b60152a81c20c92be973f228697a6486ed2541', 'Phát hành thư mời', '2026-11-28 00:16:00'),
(16, 16, 'e9c5a6dee680a4a565da77959f9fa7258872ca5e1c9fa39bf1477a589cc63c12', 'Bổ sung tài liệu cuộc họp', '2026-11-28 00:17:22'),
(17, 17, '025fba46d8361ba51e20b2e71d365b83f8e9daa4a02218118db54e15ce913677', 'Phát hành thư mời', '2026-11-30 01:13:12'),
(18, 17, 'df8f15f95f97042fed55b1403ab35c9cd1158cec7f969c7474d1e0256a482842', 'Bổ sung tài liệu cuộc họp', '2026-11-30 01:13:24'),
(19, 17, '2240dbf9c9cba0d78f429faf121a53eefe5d6ea4bf31e3b63ced3013d327179f', 'Cuộc họp đang chờ dời lịch', '2026-11-30 01:16:33'),
(20, 17, '6f1efaed6b603f47daae0f0a0a61e610304ec0d14313f55eced6bc71396675ab', 'Giữ lịch họp cũ', '2026-11-30 01:38:23'),
(21, 17, '361ae4fbb2faecfc979330890efa7ba320d55bca8029a7855985ef662795ddf7', 'Cập nhật hồ sơ cuộc họp', '2026-11-30 01:41:01'),
(22, 18, '1d52c4c0c4dbe71ca15279b0bd44ddca487468707681c41f4ff4866bf22327b2', 'Phát hành thư mời', '2026-11-30 02:06:11'),
(23, 18, 'f49e5b18d52afd6bd3654af1779bc645b2bba8903d8fb93339fcc9f5b8890983', 'Bổ sung tài liệu cuộc họp', '2026-11-30 02:06:22'),
(24, 19, 'e25a3174fad2884981aba63d2c006405938f4a4566ed24d1b9bd708cf70b82e9', 'Phát hành thư mời', '2026-12-01 10:04:04');

-- --------------------------------------------------------

--
-- Table structure for table `cau_hinh_vong_bau`
--

DROP TABLE IF EXISTS `cau_hinh_vong_bau`;
CREATE TABLE IF NOT EXISTS `cau_hinh_vong_bau` (
  `cuoc_bau_id` int NOT NULL,
  `so_vong` int NOT NULL,
  `so_nguoi_duoc_chon` int NOT NULL,
  `so_lua_chon_moi_phieu` int NOT NULL,
  PRIMARY KEY (`cuoc_bau_id`,`so_vong`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `cau_hinh_vong_bau`
--

INSERT INTO `cau_hinh_vong_bau` (`cuoc_bau_id`, `so_vong`, `so_nguoi_duoc_chon`, `so_lua_chon_moi_phieu`) VALUES
(1, 2, 3, 3),
(2, 2, 3, 3),
(3, 2, 3, 3),
(4, 1, 1, 3),
(5, 1, 1, 2),
(6, 1, 3, 3),
(7, 1, 1, 1),
(8, 1, 1, 1),
(9, 1, 1, 1),
(10, 1, 1, 1),
(11, 1, 1, 1),
(12, 1, 1, 1),
(13, 1, 1, 1),
(14, 1, 1, 1),
(15, 1, 1, 1),
(16, 1, 1, 1),
(17, 1, 1, 1),
(18, 1, 1, 2),
(19, 1, 1, 2),
(20, 1, 2, 2),
(21, 1, 1, 1),
(22, 1, 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `chuc_vu`
--

DROP TABLE IF EXISTS `chuc_vu`;
CREATE TABLE IF NOT EXISTS `chuc_vu` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ma_chuc_vu` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_chuc_vu` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOAT_DONG',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ma_chuc_vu` (`ma_chuc_vu`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chuc_vu`
--

INSERT INTO `chuc_vu` (`id`, `ma_chuc_vu`, `ten_chuc_vu`, `trang_thai`) VALUES
(1, 'CHU_TICH', 'Chủ tịch UBND Phường', 'HOAT_DONG'),
(2, 'PHO_CHU_TICH', 'Phó Chủ tịch UBND Phường', 'HOAT_DONG'),
(3, 'CHANH_VAN_PHONG', 'Chánh Văn phòng', 'HOAT_DONG'),
(4, 'TRUONG_PHONG', 'Trưởng phòng / Trưởng ban', 'HOAT_DONG'),
(5, 'PHO_PHONG', 'Phó trưởng phòng / Phó ban', 'HOAT_DONG'),
(6, 'CHUYEN_VIEN', 'Chuyên viên', 'HOAT_DONG'),
(7, 'CAN_BO', 'Cán bộ / Nhân viên', 'HOAT_DONG'),
(8, 'ADMIN', 'Quản trị hệ thống', 'HOAT_DONG'),
(9, 'THU_KY', 'Thư ký', 'HOAT_DONG'),
(10, 'LANH_DAO', 'Lãnh đạo', 'HOAT_DONG');

-- --------------------------------------------------------

--
-- Table structure for table `cuoc_bau`
--

DROP TABLE IF EXISTS `cuoc_bau`;
CREATE TABLE IF NOT EXISTS `cuoc_bau` (
  `cuoc_bau_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int DEFAULT NULL,
  `tieu_de` varchar(255) NOT NULL,
  `nguoi_tao_id` int NOT NULL,
  `bau_lai_yeu_cau_id` int DEFAULT NULL,
  `chuc_danh_nhom` varchar(15) DEFAULT NULL,
  PRIMARY KEY (`cuoc_bau_id`),
  UNIQUE KEY `uk_cb_bau_lai_chuc_danh` (`bau_lai_yeu_cau_id`,`chuc_danh_nhom`),
  KEY `cuoc_hop_id` (`cuoc_hop_id`),
  KEY `nguoi_tao_id` (`nguoi_tao_id`)
) ;

--
-- Dumping data for table `cuoc_bau`
--

INSERT INTO `cuoc_bau` (`cuoc_bau_id`, `cuoc_hop_id`, `tieu_de`, `nguoi_tao_id`, `bau_lai_yeu_cau_id`, `chuc_danh_nhom`) VALUES
(1, 133, 'bâu chọn người làm trưởng phòng', 4, NULL, NULL),
(2, 133, 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 4, NULL, NULL),
(3, 133, 'tiếp tục chọn top 3 ng trên 6 ng', 4, NULL, NULL),
(4, 135, 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 4, NULL, NULL),
(5, 135, 'bầu trưởng phòng VHXH', 4, NULL, NULL),
(6, 135, 'chọn 3 ng xuất săc', 4, NULL, NULL),
(7, 136, 'chọn trưởng nhóm', 4, NULL, NULL),
(8, 139, '1', 11, NULL, NULL),
(9, 141, 'aaaaaaaaaaaaaa test mail', 11, NULL, NULL),
(10, 141, '2', 11, NULL, NULL),
(11, 141, '3', 11, NULL, NULL),
(12, 141, '4', 11, NULL, NULL),
(13, NULL, 'Bầu lại Tổ trưởng', 13, 1, 'TO_TRUONG'),
(14, NULL, 'Bầu lại Tổ trưởng', 13, 2, 'TO_TRUONG'),
(15, NULL, 'Bầu lại Tổ trưởng', 13, 3, 'TO_TRUONG'),
(16, NULL, 'Bầu lại Tổ trưởng', 13, 4, 'TO_TRUONG'),
(17, 142, '21', 11, NULL, NULL),
(18, 145, 'chọn trưởng nhóm cho dự án sắp tới', 5, NULL, NULL),
(19, 145, 'aaaaaaaaa', 5, NULL, NULL),
(20, 146, 'Họp triển khai kế hoạch', 4, NULL, NULL),
(21, 147, 'chọn 1 trong 22', 11, NULL, NULL),
(22, NULL, 'Bầu lại Thư ký nhóm', 13, 5, 'THU_KY');

-- --------------------------------------------------------

--
-- Table structure for table `cuoc_hop`
--

DROP TABLE IF EXISTS `cuoc_hop`;
CREATE TABLE IF NOT EXISTS `cuoc_hop` (
  `cuoc_hop_id` int NOT NULL AUTO_INCREMENT,
  `ma_cuoc_hop` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `muc_tieu` text COLLATE utf8mb4_unicode_ci,
  `noi_dung_du_kien` longtext COLLATE utf8mb4_unicode_ci,
  `loai_hinh` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TRUC_TIEP',
  `pham_vi_cuoc_hop` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NOI_BO' COMMENT 'NOI_BO, LIEN_PHONG, BEN_NGOAI',
  `phong_ban_chu_tri_id` int DEFAULT NULL COMMENT 'Phong ban chiu trach nhiem chinh cua cuoc hop',
  `nguoi_tao_id` int NOT NULL,
  `nguoi_de_xuat_id` int NOT NULL COMMENT 'Nguoi chu dong de xuat/mo cuoc hop',
  `nguoi_chu_tri_id` int DEFAULT NULL,
  `buoc_xu_ly_hien_tai` varchar(35) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NHAP' COMMENT 'NHAP, CHO_TRUONG_PHONG, CHO_THU_KY_TIEP_NHAN, CHO_LANH_DAO, THU_KY_TO_CHUC, DA_HOAN_TAT, TU_CHOI',
  `trang_thai` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NHAP',
  `thoi_gian_bat_dau_thuc_te` datetime DEFAULT NULL,
  `thoi_gian_ket_thuc_thuc_te` datetime DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `co_khach_moi_ben_ngoai` tinyint(1) NOT NULL DEFAULT '0',
  `thu_ky_cuoc_hop_id` int DEFAULT NULL,
  `de_xuat_id` int DEFAULT NULL,
  PRIMARY KEY (`cuoc_hop_id`),
  UNIQUE KEY `uk_cuoc_hop_ma` (`ma_cuoc_hop`),
  UNIQUE KEY `uk_cuoc_hop_de_xuat` (`de_xuat_id`),
  KEY `idx_cuoc_hop_trang_thai` (`trang_thai`),
  KEY `idx_cuoc_hop_nguoi_tao` (`nguoi_tao_id`),
  KEY `idx_cuoc_hop_chu_tri` (`nguoi_chu_tri_id`),
  KEY `idx_cuoc_hop_nguoi_de_xuat` (`nguoi_de_xuat_id`),
  KEY `idx_cuoc_hop_phong_ban_chu_tri` (`phong_ban_chu_tri_id`),
  KEY `idx_cuoc_hop_pham_vi_buoc_xu_ly` (`pham_vi_cuoc_hop`,`buoc_xu_ly_hien_tai`),
  KEY `fk_cuoc_hop_thu_ky` (`thu_ky_cuoc_hop_id`)
) ENGINE=InnoDB AUTO_INCREMENT=153 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cuoc_hop`
--

INSERT INTO `cuoc_hop` (`cuoc_hop_id`, `ma_cuoc_hop`, `tieu_de`, `muc_tieu`, `noi_dung_du_kien`, `loai_hinh`, `pham_vi_cuoc_hop`, `phong_ban_chu_tri_id`, `nguoi_tao_id`, `nguoi_de_xuat_id`, `nguoi_chu_tri_id`, `buoc_xu_ly_hien_tai`, `trang_thai`, `thoi_gian_bat_dau_thuc_te`, `thoi_gian_ket_thuc_thuc_te`, `ngay_tao`, `ngay_cap_nhat`, `co_khach_moi_ben_ngoai`, `thu_ky_cuoc_hop_id`, `de_xuat_id`) VALUES
(101, 'CH-MAU-101', 'Họp nội bộ rà soát hồ sơ', 'Xác định hồ sơ tồn đọng', 'Phân công chuẩn bị báo cáo', 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, 'LAP_KE_HOACH', 'DANG_CHUAN_BI', NULL, NULL, '2026-11-05 15:45:26', '2026-11-14 11:34:10', 0, NULL, 1),
(102, 'CH-MAU-102', 'Họp nội bộ chuẩn bị kế hoạch tuần', 'Thống nhất kế hoạch tuần', 'Rà soát nhiệm vụ và chuẩn bị tài liệu', 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, 'LAP_KE_HOACH', 'DANG_CHUAN_BI', NULL, NULL, '2026-11-05 15:45:26', NULL, 0, NULL, 2),
(103, 'CH-MAU-103', 'Họp nội bộ chờ trưởng phòng duyệt', 'Chốt kế hoạch của Văn phòng', 'Xem xét phân công và hạn xử lý', 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-12 16:48:50', '2026-11-12 16:55:53', '2026-11-05 15:45:26', '2026-11-12 16:55:52', 0, NULL, 3),
(104, 'CH-MAU-104', 'Họp liên phòng ban chờ lãnh đạo duyệt', 'Thống nhất phương án phối hợp', 'Chọn đầu mối từng phòng', 'TRUC_TUYEN', 'LIEN_PHONG_BAN', 2, 4, 4, 4, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-05 15:45:26', '2026-11-13 22:23:13', 0, NULL, 4),
(105, 'CH-MAU-105', 'Họp toàn cơ quan chuẩn bị lập lịch', 'Triển khai cải tiến quy trình', 'Chọn thời gian và phòng họp', 'TRUC_TIEP', 'TOAN_CO_QUAN', 2, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-12 17:59:38', '2026-11-14 12:52:06', '2026-11-05 15:45:26', '2026-11-14 12:52:06', 0, NULL, 5),
(106, 'CH-MAU-106', 'Họp với đơn vị phối hợp bên ngoài', 'Thống nhất kế hoạch phối hợp', 'Trao đổi phương án thực hiện', 'TRUC_TIEP', 'BEN_NGOAI', 2, 4, 4, 4, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-05 15:45:26', NULL, 1, NULL, 6),
(107, 'CH-MAU-107', 'Họp tổng kết xử lý hồ sơ Văn phòng', 'Đánh giá tiến độ xử lý hồ sơ', 'Biểu quyết phương án theo dõi và giao nhiệm vụ', 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-11 15:45:26', '2026-11-11 16:45:26', '2026-11-05 15:45:26', NULL, 0, NULL, 7),
(108, 'CH-MAU-108', 'Họp rà soát quy trình tiếp nhận văn bản', 'Thống nhất các bước cải tiến', 'Tổng hợp ý kiến để soạn biên bản', 'TRUC_TIEP', 'NOI_BO', 2, 8, 8, 8, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-11 17:45:26', '2026-11-11 18:45:26', '2026-11-05 15:45:26', NULL, 0, NULL, 8),
(109, 'CH-c64648c5-7be6-409a-b86c-47fe3603fb68', 'Họp triển khai kế hoạch laafn 1', 'hihaha', 'hihihahah', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-13 23:36:48', '2026-11-13 23:38:00', '2026-11-13 23:20:55', '2026-11-13 23:38:00', 0, NULL, 9),
(110, 'CH-e6fd8333-c6cb-4cfb-8650-3c19b95a193d', 'Họp triển khai kế hoạch laafn 2', 'test', 'test 1', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-14 00:04:55', '2026-11-14 00:05:16', '2026-11-13 23:52:04', '2026-11-14 00:05:16', 0, NULL, 10),
(111, 'CH-57357eef-1b80-48de-be0b-635fb2f7c69a', 'Họp nội bộ chuẩn bị kế hoạch tuần lần 3', 'aaaaaaaaa', 'aaaaaaaa', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-14 00:28:52', '2026-11-14 00:39:51', '2026-11-14 00:19:56', '2026-11-14 00:39:51', 0, NULL, 11),
(112, 'CH-0ed374a8-01d1-4435-a68a-825f6aa9e6e6', 'Họp triển khai kế hoạch lần 4', 'aaaaa', 'aaaaaaaaaa', 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 11, 11, 11, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-14 11:31:00', '2026-11-14 11:35:44', 0, NULL, 12),
(113, 'CH-fe563631-1058-4619-815c-3a20642908a0', 'Họp triển khai kế hoạch lần 5', 'aaaaaaa', 'ccccccccc', 'TRUC_TUYEN', 'LIEN_PHONG_BAN', NULL, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-18 16:35:11', '2026-11-18 16:39:07', '2026-11-14 12:55:17', '2026-11-18 16:39:07', 0, 12, 13),
(114, 'CH-75f4e95a-ca2d-4ffb-9447-1c2f7294fad7', 'aaa', 'aaa', 'aaaa', 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-18 15:46:23', '2026-11-18 15:50:20', '2026-11-14 15:12:13', '2026-11-18 15:50:20', 1, NULL, 14),
(115, 'CH-0ea13331-46c4-4ab8-95cc-846362021093', 'họp bàn giao cuốii tuần', 'đạt kpi', 'aaaaaaaaaaaaaaaaaaaaa', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-17 23:11:13', '2026-11-17 23:17:05', '2026-11-17 23:00:40', '2026-11-17 23:17:04', 0, NULL, 15),
(116, 'CH-303bcf5f-2957-4094-8e7a-eec8de00ed96', 'họp bàn giao cuốii tuần lần 2', 'test liên phòng ban', 'kiểm tra biểu quyết kết luận', 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 11, 11, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-18 00:00:53', '2026-11-18 00:05:41', '2026-11-17 23:46:17', '2026-11-18 00:05:41', 0, 13, 16),
(117, 'CH-f80a5241-c932-4e2b-9589-e40afa1d2c54', 'Họp triển khai  dự án lần 1', 'aaaaaaaaaaa', 'bbbbbbbbbb', 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-18 02:16:51', '2026-11-18 02:21:13', '2026-11-18 01:24:53', '2026-11-18 02:21:13', 1, NULL, 17),
(118, 'CH-97dcf51b-24ff-4ef1-8129-103d5ada08b2', 'test thử cấp 2 và tham gia cuộc họp', 'tự tham gia cuộc họp', 'aaaaaaaaaaaaaaaaaaaaaaaa', 'TRUC_TUYEN', 'TOAN_CO_QUAN', NULL, 11, 11, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-18 17:01:42', '2026-11-18 17:09:01', '2026-11-18 16:55:11', '2026-11-18 17:09:01', 0, 5, 18),
(119, 'CH-0039efd4-09a2-4829-b0be-96e92adcc452', 'test họp nội bộ', 'test luồng', 'luồng oke là đc', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-18 20:11:23', '2026-11-18 20:13:50', '2026-11-18 20:09:51', '2026-11-18 20:13:50', 0, NULL, 19),
(120, 'CH-33862eba-1d55-4550-b790-770daf25e4c5', 'test websocket', 'test websocket', 'test websocket', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-18 20:52:08', '2026-11-18 21:09:44', '2026-11-18 20:48:01', '2026-11-18 21:09:44', 0, NULL, 20),
(121, 'CH-09cedc42-40d5-49c3-bf41-0c1fb11272f8', 'test phòng phòng', 'aaaaaaaaaaa', 'aaaaaaaaaaaaa', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'DA_HUY', 'DA_HUY', NULL, NULL, '2026-11-18 21:26:21', '2026-11-18 22:54:57', 0, NULL, 21),
(122, 'CH-4e456c15-ac9f-42c9-b9f6-f59e0830f395', 'kiểm tra gmail', 'kiểm tra mail', 'abcdefghijk', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-18 23:00:25', '2026-11-18 23:02:58', 0, NULL, 22),
(123, 'CH-beb71df8-aebb-44f9-bc40-da4aa0508f2e', 'aaaaaaaaaaaaaa test mail', '', '', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, NULL, 'NHAP', 'NHAP', NULL, NULL, '2026-11-18 23:36:30', NULL, 0, NULL, 23),
(124, 'CH-12ebbdf9-4842-48bc-84ac-db3ba4ffd9f4', 'aaaaaaaaaaaaaa test mail', 'aaaaa', 'aaaaaaa', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'DA_HUY', 'DA_HUY', NULL, NULL, '2026-11-18 23:36:47', '2026-11-18 23:47:53', 0, NULL, 24),
(125, 'CH-bf54aa66-7bc9-4dc9-a371-b0bb3b025398', 'aaaaaa tetss', 'a', 'a', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-18 23:48:11', '2026-11-19 00:07:57', 0, NULL, 25),
(126, 'CH-1cc42fc1-33fa-4100-a2e5-6ac2e80909da', 'test hủy cuộc họp', 'a', 'a', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'DA_HUY', 'DA_HUY', NULL, NULL, '2026-11-18 23:52:56', '2026-11-18 23:54:49', 0, NULL, 26),
(127, 'CH-cc4f12a7-aba7-4df4-b2aa-45f4f5afaab8', 'test khách mời ngoài', 'test khách mời ngoài', 'aaaaaaaaaaaaaaaaaa', 'TRUC_TIEP', 'BEN_NGOAI', NULL, 11, 11, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-20 21:27:49', '2026-11-20 22:06:11', '2026-11-20 15:22:07', '2026-11-20 22:06:10', 1, 15, 27),
(128, 'CH-944cdda3-6f29-4201-a83d-e027b2bc147e', 'test khách mail', '123456', '123456', 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-20 22:53:09', '2026-11-20 23:46:47', 1, NULL, 28),
(129, 'CH-bddf9135-3a8e-4067-870b-14a5de7ef9c7', 'ấccs', 'aaa', 'aaa', 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-21 00:07:57', '2026-11-21 00:09:23', 1, NULL, 29),
(130, 'CH-d9a74409-3500-4101-8b0a-87c1747303ba', 'ggg', 'aa', 'aaaa', 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-21 14:06:22', '2026-11-21 14:14:52', '2026-11-21 13:47:49', '2026-11-21 14:14:52', 0, 13, 30),
(131, 'CH-c74e8749-6d89-4d7d-866e-ee5195ccd8c8', 'aa', '', 'aa', 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, NULL, 'NHAP', 'NHAP', NULL, NULL, '2026-11-21 13:59:42', NULL, 0, NULL, 31),
(132, 'CH-45892160-d40c-434d-be74-acf73b08ac70', 'aaaa', 'aa', 'aaa', 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-21 13:59:52', '2026-11-21 14:00:48', 1, NULL, 32),
(133, 'CH-1cdc1ab4-43b7-423a-822d-fd462fd5f67f', 'Họp triển khai kế hoạch test bầu chọn', 'test bầu chọn', 'aaaa', 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-22 22:51:22', '2026-11-22 23:11:34', '2026-11-22 22:44:10', '2026-11-22 23:11:33', 0, NULL, 33),
(134, 'CH-32ad29cd-b6d5-490d-8f2d-17d5c20102bf', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-11-22 23:12:08', '2026-11-22 23:16:07', 1, NULL, 34),
(135, 'CH-92ff45b8-9a0d-47b3-893a-f63d0aa8f539', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên\n1.', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên\n1.', 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-23 00:16:12', '2026-11-23 00:46:14', '2026-11-23 00:11:36', '2026-11-23 00:46:13', 1, NULL, 35),
(136, 'CH-61f31983-73dd-4730-a1cb-8a55b91d9ba3', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-24 23:06:30', '2026-11-25 20:40:21', '2026-11-23 00:46:35', '2026-11-25 20:40:20', 1, NULL, 36),
(137, 'CH-81f29b6f-5e0a-4f2b-83d1-dbfe7c5382f0', 'Họp triển khai kế hoạch', 'koko ko', 'v', 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 4, 4, 4, 'DA_HUY', 'DA_HUY', NULL, NULL, '2026-11-25 18:18:00', '2026-11-25 20:31:23', 1, NULL, 64),
(138, 'CH-ecc1a5d0-f642-4c26-9c28-034369fd5f48', 'họpp test lịch', 'test lịch', '', 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-25 21:54:17', '2026-11-25 21:57:45', '2026-11-25 20:32:27', '2026-11-25 21:57:44', 1, NULL, 65),
(139, 'CH-073faa9f-375e-4537-972f-6b4af30cf7ac', 'aaa hihi', 'a', 'a', 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-25 23:56:16', '2026-11-26 00:01:45', '2026-11-25 23:51:56', '2026-11-26 00:01:44', 1, 13, 66),
(141, 'CH-46dcbe58-231c-4515-93d6-ed995c42fa0d', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'c', 'c', 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-26 17:16:55', '2026-11-27 01:54:03', '2026-11-26 16:34:19', '2026-11-27 01:54:03', 0, 13, 68),
(142, 'CH-e6edf48a-67f7-4f4f-9ee9-0c58c4bd6d63', 'NT-01 – Kiểm tra thông báo', 'NT-01 – Kiểm tra thông báo', 'NT-01 – Kiểm tra thông báo', 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-27 21:53:44', '2026-11-27 22:01:02', '2026-11-27 21:48:33', '2026-11-27 22:01:01', 0, NULL, 69),
(143, 'CH-76277167-ea9f-43d6-8523-277fe3476301', 'test đề xuất', 'aaaaa', '', 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-28 00:18:44', '2026-11-28 00:19:47', '2026-11-28 00:13:35', '2026-11-28 00:19:47', 1, NULL, 70),
(144, 'CH-5ca4c37d-3277-4e6b-ac3f-96e0c3307893', 'dddddd', 'dddd', 's', 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 5, 5, 5, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, '2026-11-28 02:37:04', '2026-11-28 02:37:04', 0, 13, 71),
(145, 'CH-e1806866-178c-4ba4-84ae-f1045d6488a2', 'aaaaaaaaaaaaaa test mail', 'a', 'a', 'TRUC_TIEP', 'BEN_NGOAI', 2, 5, 5, 5, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-28 02:50:01', '2026-11-30 01:17:18', '2026-11-28 02:41:11', '2026-11-30 01:17:17', 1, 13, 72),
(146, 'CH-e88f3cfd-42a8-48b2-bf2d-6c328394ec84', 'ádsadas á', 'aaaa', '', 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-30 01:43:03', '2026-11-30 01:51:40', '2026-11-30 01:08:30', '2026-11-30 01:51:39', 1, 13, 73),
(147, 'CH-4876618d-436c-4605-9841-5ecd7b571cf5', 'họp kế hoạch 50%', 'aaaaaaa tổ chức 50 %', '', 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 11, 11, 11, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-30 02:08:35', '2026-11-30 02:15:40', '2026-11-30 02:02:17', '2026-11-30 02:15:39', 1, NULL, 74),
(148, 'CH-bd45b212-8fdb-41e7-9032-12960fc2c396', 'aa', 'a', 'a', 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 5, 5, 5, 'SAU_CUOC_HOP', 'DA_KET_THUC', '2026-11-30 02:23:28', '2026-11-30 02:45:31', '2026-11-30 02:21:22', '2026-11-30 02:45:31', 0, 13, 75),
(149, 'CH-aca95cd8-23ee-4cbc-ad14-01870c22e64c', 'test họp nhóm', 'aaaaaaa', 'bab s sh s', 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 5, 5, 5, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-12-01 09:39:29', '2026-12-01 09:40:55', 0, 10, 76),
(150, 'CH-1fcb650e-971a-4105-90e9-d9a55837cf1f', 'test nhóm khách ngoài', 'ah vsh', 'hsahdhsh', 'TRUC_TIEP', 'BEN_NGOAI', 2, 5, 5, 5, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-12-01 09:44:41', '2026-12-01 09:47:57', 1, 10, 77),
(151, 'CH-b7382792-c1b8-4dfd-ad42-bb60e8cf79f7', 'test luồng nhóm', 'aaaaaa', 'hfh', 'TRUC_TIEP', 'BEN_NGOAI', 2, 5, 5, 5, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-12-01 10:01:33', '2026-12-01 10:03:35', 1, 10, 78),
(152, 'CH-b68cd770-a571-4e7e-8f71-1dbfde05818b', 'họp test dời lịch họp', 'aaaaaaa test dời lịch', '', 'TRUC_TIEP', 'NOI_BO', 1, 4, 4, 4, 'THU_KY_TO_CHUC', 'DA_DUYET', NULL, NULL, '2026-12-02 16:41:58', '2026-12-02 16:43:28', 0, NULL, 79);

-- --------------------------------------------------------

--
-- Table structure for table `cuoc_hop_nhom_tham_du`
--

DROP TABLE IF EXISTS `cuoc_hop_nhom_tham_du`;
CREATE TABLE IF NOT EXISTS `cuoc_hop_nhom_tham_du` (
  `cuoc_hop_id` int NOT NULL,
  `nhom_id` int NOT NULL,
  `thanh_vien_khi_chon` json NOT NULL,
  PRIMARY KEY (`cuoc_hop_id`),
  KEY `idx_chnt_nhom` (`nhom_id`,`cuoc_hop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cuoc_hop_nhom_tham_du`
--

INSERT INTO `cuoc_hop_nhom_tham_du` (`cuoc_hop_id`, `nhom_id`, `thanh_vien_khi_chon`) VALUES
(146, 2, '[5, 8, 10, 11, 13]'),
(152, 3, '[8, 9, 11, 12, 13, 17]');

-- --------------------------------------------------------

--
-- Table structure for table `cu_tri_vong_bau`
--

DROP TABLE IF EXISTS `cu_tri_vong_bau`;
CREATE TABLE IF NOT EXISTS `cu_tri_vong_bau` (
  `vong_bau_id` int NOT NULL,
  `nguoi_dung_id` int NOT NULL,
  PRIMARY KEY (`vong_bau_id`,`nguoi_dung_id`),
  KEY `nguoi_dung_id` (`nguoi_dung_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `cu_tri_vong_bau`
--

INSERT INTO `cu_tri_vong_bau` (`vong_bau_id`, `nguoi_dung_id`) VALUES
(28, 4),
(29, 4),
(30, 4),
(13, 5),
(14, 5),
(15, 5),
(16, 5),
(17, 5),
(18, 5),
(19, 5),
(20, 5),
(21, 5),
(22, 5),
(24, 5),
(26, 5),
(27, 5),
(31, 5),
(28, 6),
(29, 6),
(30, 6),
(13, 8),
(14, 8),
(16, 8),
(17, 8),
(18, 8),
(19, 8),
(20, 8),
(21, 8),
(22, 8),
(26, 8),
(27, 8),
(28, 8),
(29, 8),
(30, 8),
(31, 8),
(18, 9),
(19, 9),
(18, 10),
(19, 10),
(20, 10),
(23, 10),
(24, 10),
(26, 10),
(27, 10),
(28, 10),
(29, 10),
(30, 10),
(31, 10),
(13, 11),
(14, 11),
(16, 11),
(17, 11),
(18, 11),
(19, 11),
(20, 11),
(21, 11),
(22, 11),
(23, 11),
(26, 11),
(27, 11),
(28, 11),
(29, 11),
(31, 11),
(13, 13),
(14, 13),
(16, 13),
(17, 13),
(18, 13),
(19, 13),
(20, 13),
(21, 13),
(22, 13),
(24, 13),
(26, 13),
(27, 13),
(28, 13),
(29, 13),
(30, 13),
(31, 13),
(30, 14),
(23, 16),
(1, 17),
(2, 17),
(4, 17),
(6, 17),
(7, 17),
(8, 17),
(9, 17),
(10, 17),
(11, 17),
(12, 17),
(1, 18),
(2, 18),
(6, 18),
(7, 18),
(8, 18),
(9, 18),
(10, 18),
(11, 18),
(12, 18),
(1, 19),
(2, 19),
(4, 19),
(6, 19),
(7, 19),
(8, 19),
(9, 19),
(10, 19),
(11, 19),
(12, 19),
(1, 20),
(2, 20),
(4, 20),
(6, 20),
(7, 20),
(8, 20),
(9, 20),
(10, 20),
(11, 20),
(1, 21),
(2, 21),
(4, 21),
(6, 21),
(7, 21),
(8, 21),
(9, 21),
(10, 21),
(11, 21),
(1, 22),
(2, 22),
(6, 22),
(7, 22),
(8, 22),
(9, 22),
(10, 22),
(11, 22),
(1, 23),
(2, 23),
(4, 23),
(6, 23),
(7, 23),
(8, 23),
(9, 23),
(10, 23),
(11, 23),
(1, 24),
(2, 24),
(6, 24),
(7, 24),
(8, 24),
(9, 24),
(10, 24),
(11, 24),
(1, 25),
(2, 25),
(6, 25),
(7, 25),
(8, 25),
(9, 25),
(10, 25),
(11, 25),
(1, 26),
(2, 26),
(4, 26),
(6, 26),
(7, 26),
(8, 26),
(9, 26),
(10, 26),
(11, 26);

-- --------------------------------------------------------

--
-- Table structure for table `de_xuat_cuoc_hop`
--

DROP TABLE IF EXISTS `de_xuat_cuoc_hop`;
CREATE TABLE IF NOT EXISTS `de_xuat_cuoc_hop` (
  `de_xuat_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_nguon_id` int DEFAULT NULL COMMENT 'ID cuộc họp dùng để đối chiếu khi chuyển dữ liệu cũ',
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `muc_tieu` text COLLATE utf8mb4_unicode_ci,
  `noi_dung_du_kien` longtext COLLATE utf8mb4_unicode_ci,
  `thoi_luong_du_kien_phut` int DEFAULT NULL,
  `loai_hinh` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pham_vi_cuoc_hop` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phong_ban_chu_tri_id` int DEFAULT NULL,
  `nguoi_tao_id` int NOT NULL,
  `nguoi_de_xuat_id` int NOT NULL,
  `nguoi_chu_tri_de_nghi_id` int DEFAULT NULL,
  `thu_ky_de_nghi_id` int DEFAULT NULL,
  `co_khach_moi_ben_ngoai` tinyint(1) NOT NULL DEFAULT '0',
  `trang_thai` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NHAP',
  `buoc_xu_ly_hien_tai` varchar(35) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NHAP',
  `ket_qua_ky_vong` text COLLATE utf8mb4_unicode_ci,
  `bat_dau_de_xuat_1` datetime DEFAULT NULL,
  `bat_dau_de_xuat_2` datetime DEFAULT NULL,
  `bat_dau_de_xuat_3` datetime DEFAULT NULL,
  `dia_diem_de_xuat` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nen_tang_truc_tuyen_de_xuat` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lien_ket_truc_tuyen_de_xuat` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `huong_dan_truc_tuyen_de_xuat` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thanh_phan_bat_buoc_de_xuat` text COLLATE utf8mb4_unicode_ci,
  `thanh_phan_tuy_chon_de_xuat` text COLLATE utf8mb4_unicode_ci,
  `yeu_cau_chuan_bi_de_xuat` text COLLATE utf8mb4_unicode_ci,
  `lien_ket_tai_lieu_de_xuat` text COLLATE utf8mb4_unicode_ci,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`de_xuat_id`),
  UNIQUE KEY `uk_de_xuat_cuoc_hop_nguon` (`cuoc_hop_nguon_id`),
  KEY `idx_de_xuat_nguoi_trang_thai` (`nguoi_de_xuat_id`,`trang_thai`),
  KEY `fk_de_xuat_nguoi_tao` (`nguoi_tao_id`),
  KEY `fk_de_xuat_phong_ban` (`phong_ban_chu_tri_id`),
  KEY `fk_de_xuat_chu_tri_de_nghi` (`nguoi_chu_tri_de_nghi_id`),
  KEY `fk_de_xuat_thu_ky_de_nghi` (`thu_ky_de_nghi_id`)
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `de_xuat_cuoc_hop`
--

INSERT INTO `de_xuat_cuoc_hop` (`de_xuat_id`, `cuoc_hop_nguon_id`, `tieu_de`, `muc_tieu`, `noi_dung_du_kien`, `thoi_luong_du_kien_phut`, `loai_hinh`, `pham_vi_cuoc_hop`, `phong_ban_chu_tri_id`, `nguoi_tao_id`, `nguoi_de_xuat_id`, `nguoi_chu_tri_de_nghi_id`, `thu_ky_de_nghi_id`, `co_khach_moi_ben_ngoai`, `trang_thai`, `buoc_xu_ly_hien_tai`, `ket_qua_ky_vong`, `bat_dau_de_xuat_1`, `bat_dau_de_xuat_2`, `bat_dau_de_xuat_3`, `dia_diem_de_xuat`, `nen_tang_truc_tuyen_de_xuat`, `lien_ket_truc_tuyen_de_xuat`, `huong_dan_truc_tuyen_de_xuat`, `thanh_phan_bat_buoc_de_xuat`, `thanh_phan_tuy_chon_de_xuat`, `yeu_cau_chuan_bi_de_xuat`, `lien_ket_tai_lieu_de_xuat`, `ngay_tao`, `ngay_cap_nhat`) VALUES
(1, 101, 'Họp nội bộ rà soát hồ sơ', 'Xác định hồ sơ tồn đọng', 'Phân công chuẩn bị báo cáo', NULL, 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, NULL, 0, 'DANG_CHUAN_BI', 'LAP_KE_HOACH', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', '2026-11-14 11:34:10'),
(2, 102, 'Họp nội bộ chuẩn bị kế hoạch tuần', 'Thống nhất kế hoạch tuần', 'Rà soát nhiệm vụ và chuẩn bị tài liệu', NULL, 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, NULL, 0, 'DANG_CHUAN_BI', 'LAP_KE_HOACH', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', NULL),
(3, 103, 'Họp nội bộ chờ trưởng phòng duyệt', 'Chốt kế hoạch của Văn phòng', 'Xem xét phân công và hạn xử lý', NULL, 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', '2026-11-12 16:55:52'),
(4, 104, 'Họp liên phòng ban chờ lãnh đạo duyệt', 'Thống nhất phương án phối hợp', 'Chọn đầu mối từng phòng', NULL, 'TRUC_TUYEN', 'LIEN_PHONG_BAN', 2, 4, 4, 4, NULL, 0, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', '2026-11-13 22:23:13'),
(5, 105, 'Họp toàn cơ quan chuẩn bị lập lịch', 'Triển khai cải tiến quy trình', 'Chọn thời gian và phòng họp', NULL, 'TRUC_TIEP', 'TOAN_CO_QUAN', 2, 4, 4, 4, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', '2026-11-14 12:52:06'),
(6, 106, 'Họp với đơn vị phối hợp bên ngoài', 'Thống nhất kế hoạch phối hợp', 'Trao đổi phương án thực hiện', NULL, 'TRUC_TIEP', 'BEN_NGOAI', 2, 4, 4, 4, NULL, 1, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', NULL),
(7, 107, 'Họp tổng kết xử lý hồ sơ Văn phòng', 'Đánh giá tiến độ xử lý hồ sơ', 'Biểu quyết phương án theo dõi và giao nhiệm vụ', NULL, 'TRUC_TIEP', 'NOI_BO', 1, 5, 5, 5, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', NULL),
(8, 108, 'Họp rà soát quy trình tiếp nhận văn bản', 'Thống nhất các bước cải tiến', 'Tổng hợp ý kiến để soạn biên bản', NULL, 'TRUC_TIEP', 'NOI_BO', 2, 8, 8, 8, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-05 15:45:26', NULL),
(9, 109, 'Họp triển khai kế hoạch laafn 1', 'hihaha', 'hihihahah', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-13 23:20:55', '2026-11-13 23:38:00'),
(10, 110, 'Họp triển khai kế hoạch laafn 2', 'test', 'test 1', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-13 23:52:04', '2026-11-14 00:05:16'),
(11, 111, 'Họp nội bộ chuẩn bị kế hoạch tuần lần 3', 'aaaaaaaaa', 'aaaaaaaa', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-14 00:19:56', '2026-11-14 00:39:51'),
(12, 112, 'Họp triển khai kế hoạch lần 4', 'aaaaa', 'aaaaaaaaaa', NULL, 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 11, 11, 11, NULL, 0, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-14 11:31:00', '2026-11-14 11:35:44'),
(13, 113, 'Họp triển khai kế hoạch lần 5', 'aaaaaaa', 'ccccccccc', NULL, 'TRUC_TUYEN', 'LIEN_PHONG_BAN', NULL, 11, 11, 11, 12, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-14 12:55:17', '2026-11-18 16:39:07'),
(14, 114, 'aaa', 'aaa', 'aaaa', NULL, 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 11, 11, 11, NULL, 1, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-14 15:12:13', '2026-11-18 15:50:20'),
(15, 115, 'họp bàn giao cuốii tuần', 'đạt kpi', 'aaaaaaaaaaaaaaaaaaaaa', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-17 23:00:40', '2026-11-17 23:17:04'),
(16, 116, 'họp bàn giao cuốii tuần lần 2', 'test liên phòng ban', 'kiểm tra biểu quyết kết luận', NULL, 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 11, 11, 4, 13, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-17 23:46:17', '2026-11-18 00:05:41'),
(17, 117, 'Họp triển khai  dự án lần 1', 'aaaaaaaaaaa', 'bbbbbbbbbb', NULL, 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, NULL, 1, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 01:24:53', '2026-11-18 02:21:13'),
(18, 118, 'test thử cấp 2 và tham gia cuộc họp', 'tự tham gia cuộc họp', 'aaaaaaaaaaaaaaaaaaaaaaaa', NULL, 'TRUC_TUYEN', 'TOAN_CO_QUAN', NULL, 11, 11, 4, 5, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 16:55:11', '2026-11-18 17:09:01'),
(19, 119, 'test họp nội bộ', 'test luồng', 'luồng oke là đc', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 20:09:51', '2026-11-18 20:13:50'),
(20, 120, 'test websocket', 'test websocket', 'test websocket', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 20:48:01', '2026-11-18 21:09:44'),
(21, 121, 'test phòng phòng', 'aaaaaaaaaaa', 'aaaaaaaaaaaaa', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_HUY', 'DA_HUY', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 21:26:21', '2026-11-18 22:54:57'),
(22, 122, 'kiểm tra gmail', 'kiểm tra mail', 'abcdefghijk', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 23:00:25', '2026-11-18 23:02:58'),
(23, 123, 'aaaaaaaaaaaaaa test mail', '', '', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, NULL, NULL, 0, 'NHAP', 'NHAP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 23:36:30', NULL),
(24, 124, 'aaaaaaaaaaaaaa test mail', 'aaaaa', 'aaaaaaa', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_HUY', 'DA_HUY', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 23:36:47', '2026-11-18 23:47:53'),
(25, 125, 'aaaaaa tetss', 'a', 'a', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 23:48:11', '2026-11-19 00:07:57'),
(26, 126, 'test hủy cuộc họp', 'a', 'a', NULL, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, 11, NULL, 0, 'DA_HUY', 'DA_HUY', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 23:52:56', '2026-11-18 23:54:49'),
(27, 127, 'test khách mời ngoài', 'test khách mời ngoài', 'aaaaaaaaaaaaaaaaaa', NULL, 'TRUC_TIEP', 'BEN_NGOAI', NULL, 11, 11, 4, 15, 1, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-20 15:22:07', '2026-11-20 22:06:10'),
(28, 128, 'test khách mail', '123456', '123456', NULL, 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, NULL, 1, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-20 22:53:09', '2026-11-20 23:46:47'),
(29, 129, 'ấccs', 'aaa', 'aaa', NULL, 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, NULL, 1, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-21 00:07:57', '2026-11-21 00:09:23'),
(30, 130, 'ggg', 'aa', 'aaaa', NULL, 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 11, 11, 11, 13, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-21 13:47:49', '2026-11-21 14:14:52'),
(31, 131, 'aa', '', 'aa', NULL, 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, NULL, NULL, 0, 'NHAP', 'NHAP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-21 13:59:42', NULL),
(32, 132, 'aaaa', 'aa', 'aaa', NULL, 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, NULL, 1, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-21 13:59:52', '2026-11-21 14:00:48'),
(33, 133, 'Họp triển khai kế hoạch test bầu chọn', 'test bầu chọn', 'aaaa', NULL, 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, 4, NULL, 0, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-22 22:44:10', '2026-11-22 23:11:33'),
(34, 134, 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', NULL, 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, NULL, 1, 'DA_DUYET', 'THU_KY_TO_CHUC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-22 23:12:08', '2026-11-22 23:16:07'),
(35, 135, 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên\n1.', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên\n1.', NULL, 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 4, 4, 4, NULL, 1, 'DA_DUYET', 'SAU_CUOC_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-23 00:11:36', '2026-11-23 00:46:13'),
(36, 136, 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', NULL, 'TRUC_TIEP', 'BEN_NGOAI', NULL, 4, 4, 4, NULL, 1, 'DA_DUYET', 'DANG_HOP', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-23 00:46:35', '2026-11-24 23:06:29'),
(64, NULL, 'Họp triển khai kế hoạch', 'koko ko', 'v', 60, 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 4, 4, NULL, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', '46546', '2026-11-25 18:16:00', '2026-11-26 18:17:00', NULL, NULL, NULL, NULL, NULL, 'thanh', 'bảo', 'v', 'v', '2026-11-25 18:18:00', '2026-11-25 18:18:00'),
(65, NULL, 'họpp test lịch', 'test lịch', '', 60, 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, NULL, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', 'lịch đồng bộ', NULL, NULL, NULL, 'A2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-25 20:32:27', '2026-11-25 20:32:27'),
(66, NULL, 'aaa hihi', 'a', 'a', NULL, 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 11, 11, 11, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-25 23:51:56', '2026-11-25 23:51:56'),
(68, NULL, 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'c', 'c', NULL, 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 11, 11, 11, NULL, 0, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-26 16:34:19', '2026-11-26 16:34:19'),
(69, NULL, 'NT-01 – Kiểm tra thông báo', 'NT-01 – Kiểm tra thông báo', '', 120, 'TRUC_TIEP', 'NOI_BO', 3, 11, 11, NULL, NULL, 0, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', 'NT-01 – Kiểm tra thông báo', NULL, NULL, NULL, 'A2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-27 21:48:33', '2026-11-27 21:48:33'),
(70, NULL, 'test đề xuất', 'aaaaa', '', 120, 'TRUC_TIEP', 'TOAN_CO_QUAN', NULL, 4, 4, NULL, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', 'aaaaaaaaaa', NULL, NULL, NULL, 'A2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-28 00:13:35', '2026-11-28 00:13:35'),
(71, NULL, 'dddddd', 'dddd', 's', NULL, 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 5, 5, 5, NULL, 0, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-28 02:37:04', '2026-11-28 02:37:04'),
(72, NULL, 'aaaaaaaaaaaaaa test mail', 'a', 'a', NULL, 'TRUC_TIEP', 'BEN_NGOAI', 2, 5, 5, 5, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-28 02:41:11', '2026-11-28 02:41:11'),
(73, NULL, 'ádsadas á', 'aaaa', NULL, 90, 'TRUC_TIEP', 'NOI_BO', 2, 4, 4, NULL, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', 'aaa', NULL, NULL, NULL, 'Hội trường B · Tầng 1', NULL, NULL, NULL, 'Nguyễn Quốc Bảo · Phòng Nội vụ · Trưởng phòng', 'Cán bộ kiểm thử 01 · Phòng Nội vụ · Cán bộ', 'chuẩn bài trước tài liệu \ndưới đây là tài liệu liên quan', NULL, '2026-11-30 01:08:30', '2026-11-30 01:08:30'),
(74, NULL, 'họp kế hoạch 50%', 'aaaaaaa tổ chức 50 %', NULL, 120, 'TRUC_TIEP', 'LIEN_PHONG_BAN', NULL, 11, 11, NULL, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', 'hoàn thành 100%', NULL, NULL, NULL, 'Hội trường B · Tầng 1', NULL, NULL, NULL, 'Đặng Hoàng Nam · Phòng Hành chính - Tổng hợp · Lãnh đạo\nNguyen Van Test Updated · Phòng Hành chính - Tổng hợp · Chủ tịch UBND Phường', 'Nguyễn Quốc Bảo · Phòng Nội vụ · Trưởng phòng', 'chuẩn bj tài liệu liên quan đếncuocjo họp 50%', NULL, '2026-11-30 02:02:17', '2026-11-30 02:02:17'),
(75, NULL, 'aa', 'a', 'a', NULL, 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 5, 5, 5, NULL, 0, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-30 02:21:22', '2026-11-30 02:21:23'),
(76, NULL, 'test họp nhóm', 'aaaaaaa', 'bab s sh s', NULL, 'TRUC_TIEP', 'LIEN_PHONG_BAN', 2, 5, 5, 5, NULL, 0, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 09:39:29', '2026-12-01 09:39:29'),
(77, NULL, 'test nhóm khách ngoài', 'ah vsh', 'hsahdhsh', NULL, 'TRUC_TIEP', 'BEN_NGOAI', 2, 5, 5, 5, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 09:44:41', '2026-12-01 09:44:41'),
(78, NULL, 'test luồng nhóm', 'aaaaaa', 'hfh', NULL, 'TRUC_TIEP', 'BEN_NGOAI', 2, 5, 5, 5, NULL, 1, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 10:01:33', '2026-12-01 10:01:33'),
(79, NULL, 'họp test dời lịch họp', 'aaaaaaa test dời lịch', NULL, 60, 'TRUC_TIEP', 'NOI_BO', 1, 4, 4, NULL, NULL, 0, 'CHO_TIEP_NHAN', 'CHO_TIEP_NHAN', 'dời lịch ke', NULL, NULL, NULL, 'Phòng họp A2 · Tầng 2', NULL, NULL, NULL, 'Nguyễn Quốc Bảo · Phòng Nội vụ · Trưởng phòng', 'Trần Văn Minh · Phòng Hành chính - Tổng hợp · Trưởng phòng', 'chuảna bị tài liệu liên quan', NULL, '2026-12-02 16:41:58', '2026-12-02 16:41:58');

-- --------------------------------------------------------

--
-- Table structure for table `ghi_chu_cuoc_hop`
--

DROP TABLE IF EXISTS `ghi_chu_cuoc_hop`;
CREATE TABLE IF NOT EXISTS `ghi_chu_cuoc_hop` (
  `ghi_chu_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `chu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nguoi_phat_bieu` varchar(190) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `y_kien_chinh` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `noi_dung_chot` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `phien_ban` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`ghi_chu_id`),
  KEY `idx_ghi_chu_cuoc_hop` (`cuoc_hop_id`,`ghi_chu_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ghi_chu_cuoc_hop`
--

INSERT INTO `ghi_chu_cuoc_hop` (`ghi_chu_id`, `cuoc_hop_id`, `chu_de`, `nguoi_phat_bieu`, `y_kien_chinh`, `noi_dung_chot`, `phien_ban`) VALUES
(1, 138, 'a', 'thanh', 'hihhi', 'abcde fgh', 1),
(2, 138, 'test ghi chú', 'thu kí', 'test ghi chú trên tab', 'cần thiết kế hoàn thiện hơn', 1),
(3, 138, 'hihi', NULL, '', 'hihahaha nếu ko fill các ô trên thì sao', 1),
(4, 139, 'test ghi chú', 'a', 'a', 'a', 1),
(5, 139, 'v', 'v', 'v', 'v', 1),
(6, 139, 'g', 'g', 'g', 'g', 1),
(7, 146, 'aaaaa', 'aa', 'a', 'a', 1),
(8, 147, 'hiahhi heheh', 'Đặng Hoàng Nam', 'hehehe', 'aaaaaaaaaaaaaa', 1),
(9, 147, 'áda', 'Nguyễn Thị Lan', 'haihshi', 'dfa', 1),
(10, 147, 'dss', 'Trần Văn Minh', 'aaaaaaaaaaaa ấ á', 'aaaaaaa', 1);

-- --------------------------------------------------------

--
-- Table structure for table `ket_luan_cuoc_hop`
--

DROP TABLE IF EXISTS `ket_luan_cuoc_hop`;
CREATE TABLE IF NOT EXISTS `ket_luan_cuoc_hop` (
  `ket_luan_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `nguoi_soan_id` int NOT NULL,
  `nguoi_phat_hanh_id` int DEFAULT NULL,
  `tieu_de` varchar(255) NOT NULL,
  `noi_dung` longtext,
  `trang_thai` varchar(25) NOT NULL DEFAULT 'NHAP',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ngay_phat_hanh` datetime DEFAULT NULL,
  PRIMARY KEY (`ket_luan_id`),
  UNIQUE KEY `uk_ket_luan_cuoc_hop` (`cuoc_hop_id`),
  KEY `fk_ket_luan_nguoi_soan` (`nguoi_soan_id`),
  KEY `fk_ket_luan_nguoi_phat_hanh` (`nguoi_phat_hanh_id`)
) ;

--
-- Dumping data for table `ket_luan_cuoc_hop`
--

INSERT INTO `ket_luan_cuoc_hop` (`ket_luan_id`, `cuoc_hop_id`, `nguoi_soan_id`, `nguoi_phat_hanh_id`, `tieu_de`, `noi_dung`, `trang_thai`, `ngay_tao`, `ngay_cap_nhat`, `ngay_phat_hanh`) VALUES
(2, 107, 6, 5, 'Kết luận họp tổng kết Văn phòng', 'Giao cán bộ lập bảng và cập nhật tiến độ hằng tuần.', 'DA_PHAT_HANH', '2026-11-12 15:45:26', '2026-11-12 15:45:26', '2026-11-11 20:45:26'),
(3, 103, 6, 5, 'Kết luận cuộc họp: Họp nội bộ chờ trưởng phòng duyệt', 'đá passs', 'DA_PHAT_HANH', '2026-11-12 17:18:15', '2026-11-12 17:29:50', '2026-11-12 17:29:50'),
(4, 110, 10, 11, 'Kết luận cuộc họp: Họp triển khai kế hoạch laafn 2', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'DA_PHAT_HANH', '2026-11-14 00:10:27', '2026-11-14 00:19:36', '2026-11-14 00:19:37'),
(5, 111, 10, 11, 'Kết luận cuộc họp: Họp nội bộ chuẩn bị kế hoạch tuần lần 3', 'abcdsdh', 'DA_PHAT_HANH', '2026-11-14 00:40:23', '2026-11-14 00:41:39', '2026-11-14 00:41:40'),
(6, 105, 6, NULL, 'Kết luận cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'hhhhhhhh', 'NHAP', '2026-11-14 15:27:28', '2026-11-14 15:27:28', NULL),
(7, 115, 10, 11, 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'hihih hahaaa', 'DA_PHAT_HANH', '2026-11-17 23:18:12', '2026-11-18 15:36:35', '2026-11-18 15:36:36'),
(8, 116, 13, 4, 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'ha', 'DA_PHAT_HANH', '2026-11-18 00:06:23', '2026-11-18 00:53:02', '2026-11-18 00:53:02'),
(9, 117, 6, 4, 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'aaaaaaaa', 'DA_PHAT_HANH', '2026-11-18 02:26:17', '2026-11-18 02:26:27', '2026-11-18 02:26:27'),
(10, 114, 10, 11, 'Kết luận cuộc họp: aaa', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaa cccccccccccccccccccccccccc', 'DA_PHAT_HANH', '2026-11-18 15:51:11', '2026-11-18 15:51:30', '2026-11-18 15:51:30'),
(11, 113, 12, 11, 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'aaaaaaaaaaaaaaaaaaaaaaaaaaa', 'DA_PHAT_HANH', '2026-11-18 16:40:06', '2026-11-18 16:40:42', '2026-11-18 16:40:42'),
(12, 118, 5, 4, 'Kết luận cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'aaaaaaaaaaaaaaaaaaaaaa', 'DA_PHAT_HANH', '2026-11-18 17:20:02', '2026-11-18 17:21:12', '2026-11-18 17:21:13'),
(13, 119, 10, NULL, 'Kết luận cuộc họp: test họp nội bộ', 'aaaaaaaaaaaaa', 'DA_DUYET', '2026-11-18 20:24:23', '2026-11-18 20:51:50', NULL),
(14, 120, 10, 11, 'Kết luận cuộc họp: test websocket', 'websocket oke đã tự cập nhật sau 10s', 'DA_PHAT_HANH', '2026-11-18 21:11:41', '2026-11-18 21:12:57', '2026-11-18 21:12:57'),
(15, 127, 15, 4, 'Kết luận cuộc họp: test khách mời ngoài', 'a', 'DA_PHAT_HANH', '2026-11-20 22:07:07', '2026-11-20 22:07:14', '2026-11-20 22:07:14'),
(16, 143, 6, 4, 'Kết luận cuộc họp: test đề xuất', NULL, 'DA_PHAT_HANH', '2026-11-28 00:20:44', '2026-11-28 00:21:23', '2026-11-28 00:21:24'),
(17, 146, 13, 4, 'Kết luận cuộc họp: ádsadas á', 'a', 'DA_PHAT_HANH', '2026-11-30 01:51:50', '2026-11-30 01:52:02', '2026-11-30 01:52:02'),
(18, 147, 10, 11, 'Kết luận cuộc họp: họp kế hoạch 50%', 'a', 'DA_PHAT_HANH', '2026-11-30 02:15:48', '2026-11-30 02:15:57', '2026-11-30 02:15:57');

-- --------------------------------------------------------

--
-- Table structure for table `ket_qua_xu_ly_ai`
--

DROP TABLE IF EXISTS `ket_qua_xu_ly_ai`;
CREATE TABLE IF NOT EXISTS `ket_qua_xu_ly_ai` (
  `ket_qua_ai_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `tai_lieu_id` int DEFAULT NULL,
  `nguoi_yeu_cau_id` int NOT NULL,
  `loai_xu_ly` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `noi_dung_dau_vao` longtext COLLATE utf8mb4_unicode_ci,
  `ket_qua_dau_ra` longtext COLLATE utf8mb4_unicode_ci,
  `trang_thai` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHO_XU_LY',
  `thong_bao_loi` text COLLATE utf8mb4_unicode_ci,
  `thoi_gian_bat_dau` datetime DEFAULT NULL,
  `thoi_gian_ket_thuc` datetime DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ket_qua_ai_id`),
  KEY `idx_ai_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_ai_tai_lieu` (`tai_lieu_id`),
  KEY `idx_ai_nguoi_yeu_cau` (`nguoi_yeu_cau_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ket_qua_xu_ly_ai`
--

INSERT INTO `ket_qua_xu_ly_ai` (`ket_qua_ai_id`, `cuoc_hop_id`, `tai_lieu_id`, `nguoi_yeu_cau_id`, `loai_xu_ly`, `noi_dung_dau_vao`, `ket_qua_dau_ra`, `trang_thai`, `thong_bao_loi`, `thoi_gian_bat_dau`, `thoi_gian_ket_thuc`, `ngay_tao`) VALUES
(1, 107, 1001, 6, 'TOM_TAT', 'Tóm tắt nội dung tổng kết xử lý hồ sơ.', NULL, 'CHO_XU_LY', NULL, NULL, NULL, '2026-11-12 15:45:26');

-- --------------------------------------------------------

--
-- Table structure for table `khach_moi`
--

DROP TABLE IF EXISTS `khach_moi`;
CREATE TABLE IF NOT EXISTS `khach_moi` (
  `khach_moi_id` int NOT NULL AUTO_INCREMENT,
  `ho_ten` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `don_vi_cong_tac` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `chuc_vu` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `so_dien_thoai` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ghi_chu` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOAT_DONG' COMMENT 'HOAT_DONG, NGUNG_HOAT_DONG',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`khach_moi_id`),
  KEY `idx_khach_moi_ho_ten` (`ho_ten`),
  KEY `idx_khach_moi_email` (`email`),
  KEY `idx_khach_moi_don_vi` (`don_vi_cong_tac`)
) ENGINE=InnoDB AUTO_INCREMENT=906 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `khach_moi`
--

INSERT INTO `khach_moi` (`khach_moi_id`, `ho_ten`, `don_vi_cong_tac`, `chuc_vu`, `email`, `so_dien_thoai`, `ghi_chu`, `trang_thai`, `ngay_tao`, `ngay_cap_nhat`) VALUES
(901, 'Khách mời mẫu', 'Đơn vị phối hợp mẫu', NULL, NULL, NULL, NULL, 'HOAT_DONG', '2026-11-12 15:45:26', NULL),
(902, 'trần văn thanh', 'ủy ban nhân dân kế bên', 'chuyên viên đảm  nhận họp ngoại bộ', 'thanhlu912@gmail.com', NULL, NULL, 'HOAT_DONG', '2026-11-20 15:43:51', NULL),
(903, 'Lư Chí Thanh', 'STU', 'Sinh viên đc  phép tham gia', 'dh52201447@student.stu.edu.vn', NULL, NULL, 'HOAT_DONG', '2026-11-20 15:47:59', NULL),
(904, 'NGuyễn Hoàng Pha', 'STU', 'sinh viên', 'dh52200912@student.stu.edu.vn', NULL, NULL, 'HOAT_DONG', '2026-11-21 00:14:27', NULL),
(905, 'nguyễn hoàng pha', 'stu', 'stui', 'hoangkhoalx2004@gmail.com', NULL, NULL, 'HOAT_DONG', '2026-11-21 00:16:26', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `khach_moi_cuoc_hop`
--

DROP TABLE IF EXISTS `khach_moi_cuoc_hop`;
CREATE TABLE IF NOT EXISTS `khach_moi_cuoc_hop` (
  `khach_moi_cuoc_hop_id` int NOT NULL AUTO_INCREMENT,
  `khach_moi_id` int NOT NULL,
  `cuoc_hop_id` int NOT NULL,
  `trang_thai_moi` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHO_PHAN_HOI' COMMENT 'CHO_PHAN_HOI, DONG_Y, TU_CHOI, DA_HUY',
  `trang_thai_tham_du` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHUA_DIEM_DANH' COMMENT 'CHUA_DIEM_DANH, CO_MAT, VANG_MAT',
  `thoi_gian_diem_danh` datetime DEFAULT NULL,
  `ghi_chu` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ngay_moi` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ma_truy_cap_sha256` char(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duong_dan_hop` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `han_truy_cap` datetime DEFAULT NULL,
  PRIMARY KEY (`khach_moi_cuoc_hop_id`),
  UNIQUE KEY `uk_khach_moi_cuoc_hop` (`khach_moi_id`,`cuoc_hop_id`),
  UNIQUE KEY `uk_khach_ngoai_ma_truy_cap` (`ma_truy_cap_sha256`),
  KEY `idx_kmch_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_kmch_trang_thai_moi` (`trang_thai_moi`),
  KEY `idx_kmch_trang_thai_tham_du` (`trang_thai_tham_du`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `khach_moi_cuoc_hop`
--

INSERT INTO `khach_moi_cuoc_hop` (`khach_moi_cuoc_hop_id`, `khach_moi_id`, `cuoc_hop_id`, `trang_thai_moi`, `trang_thai_tham_du`, `thoi_gian_diem_danh`, `ghi_chu`, `ngay_moi`, `ma_truy_cap_sha256`, `duong_dan_hop`, `han_truy_cap`) VALUES
(1, 901, 106, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-12 15:45:26', NULL, NULL, NULL),
(2, 902, 127, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-20 15:43:51', NULL, NULL, NULL),
(3, 903, 127, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-20 15:47:59', NULL, NULL, NULL),
(4, 902, 128, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-20 22:57:36', NULL, NULL, NULL),
(5, 903, 128, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-21 00:05:48', NULL, NULL, NULL),
(6, 902, 129, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-21 00:10:13', NULL, NULL, NULL),
(7, 903, 129, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-21 00:12:33', NULL, NULL, NULL),
(8, 904, 129, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-21 00:14:27', NULL, NULL, NULL),
(9, 905, 129, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-21 00:16:26', NULL, NULL, NULL),
(10, 902, 134, 'DONG_Y', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-22 23:13:26', 'bc07686aca42ce59883c3be64024679a188e43fa100af85bea64a331d324d600', NULL, '2026-12-02 02:00:00'),
(11, 902, 135, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-23 00:12:47', 'dda20f562afd887e42d0b69182da34ab48bc1e8bf35e238a5fcd044b66dadf6f', NULL, '2026-12-02 04:00:00'),
(12, 902, 136, 'DONG_Y', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-23 00:47:58', '4041ebfb8d91941f4bcd1d98ab026a64a4483e44d0d6e799ba76bf3195e1080a', NULL, '2026-12-03 05:00:00'),
(13, 902, 137, 'DONG_Y', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-25 20:02:50', 'bb7b121f5ad4d13e2a654c3c24e7c3b07cc85ef951baee6965bbfc9ca797035f', NULL, '2026-12-03 19:17:00'),
(14, 902, 138, 'DONG_Y', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-25 20:34:39', 'e3407421680f4bef5b5f88b425dae3400183520d78d4f9ea60eba1ec4a541a48', NULL, '2026-12-02 22:00:00'),
(15, 902, 139, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-25 23:55:39', 'a95ed65179550dbcb0fb2bca22597fe5712ea990304b910cb2e9c3850246b4aa', NULL, '2026-12-03 01:00:00'),
(16, 902, 143, 'TU_CHOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-28 00:16:00', 'f64ab2687c4ec16bae084f1ce8b60152a81c20c92be973f228697a6486ed2541', NULL, '2026-12-07 09:00:00'),
(17, 903, 146, 'DONG_Y', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-30 01:13:12', '025fba46d8361ba51e20b2e71d365b83f8e9daa4a02218118db54e15ce913677', NULL, '2026-12-07 04:00:00'),
(18, 903, 147, 'DONG_Y', 'CHUA_DIEM_DANH', NULL, NULL, '2026-11-30 02:06:12', '1d52c4c0c4dbe71ca15279b0bd44ddca487468707681c41f4ff4866bf22327b2', NULL, '2026-12-07 06:00:00'),
(19, 903, 151, 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, '2026-12-01 10:04:05', 'e25a3174fad2884981aba63d2c006405938f4a4566ed24d1b9bd708cf70b82e9', NULL, '2026-12-08 14:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `lich_hop`
--

DROP TABLE IF EXISTS `lich_hop`;
CREATE TABLE IF NOT EXISTS `lich_hop` (
  `lich_hop_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `phong_hop_id` int DEFAULT NULL,
  `nguoi_de_xuat_id` int NOT NULL,
  `nguoi_xac_nhan_id` int DEFAULT NULL,
  `thoi_gian_bat_dau` datetime NOT NULL,
  `thoi_gian_ket_thuc` datetime NOT NULL,
  `diem_phu_hop` decimal(5,2) DEFAULT NULL,
  `trang_thai` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DE_XUAT',
  `ly_do_thay_doi` text COLLATE utf8mb4_unicode_ci,
  `thoi_gian_xac_nhan` datetime DEFAULT NULL,
  `lich_thay_the_id` int DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `la_lich_doi` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`lich_hop_id`),
  KEY `idx_lich_hop_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_lich_hop_phong_thoi_gian` (`phong_hop_id`,`thoi_gian_bat_dau`,`thoi_gian_ket_thuc`),
  KEY `idx_lich_hop_trang_thai` (`trang_thai`),
  KEY `idx_lich_hop_nguoi_de_xuat` (`nguoi_de_xuat_id`),
  KEY `fk_lich_hop_nguoi_xac_nhan` (`nguoi_xac_nhan_id`),
  KEY `fk_lich_hop_thay_the` (`lich_thay_the_id`)
) ;

--
-- Dumping data for table `lich_hop`
--

INSERT INTO `lich_hop` (`lich_hop_id`, `cuoc_hop_id`, `phong_hop_id`, `nguoi_de_xuat_id`, `nguoi_xac_nhan_id`, `thoi_gian_bat_dau`, `thoi_gian_ket_thuc`, `diem_phu_hop`, `trang_thai`, `ly_do_thay_doi`, `thoi_gian_xac_nhan`, `lich_thay_the_id`, `ngay_tao`, `la_lich_doi`) VALUES
(301, 106, 2, 6, NULL, '2026-11-14 09:00:00', '2026-11-14 10:30:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-12 15:45:26', 0),
(302, 107, 1, 6, 5, '2026-11-11 15:45:26', '2026-11-11 16:45:26', NULL, 'DA_XAC_NHAN', NULL, '2026-11-07 15:45:26', NULL, '2026-11-12 15:45:26', 0),
(303, 108, 1, 6, 8, '2026-11-11 17:45:26', '2026-11-11 18:45:26', NULL, 'DA_XAC_NHAN', NULL, '2026-11-07 15:45:26', NULL, '2026-11-12 15:45:26', 0),
(304, 103, 1, 6, 5, '2026-11-13 10:00:00', '2026-11-13 11:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-12 16:08:22', NULL, '2026-11-12 16:03:04', 0),
(305, 105, 2, 6, 4, '2026-11-12 17:52:00', '2026-11-12 18:52:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-12 17:52:33', NULL, '2026-11-12 17:52:09', 0),
(306, 104, NULL, 6, NULL, '2026-11-13 22:23:00', '2026-11-14 22:23:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-13 22:23:58', 0),
(307, 109, 2, 10, 11, '2026-11-14 08:28:00', '2026-11-14 10:28:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-13 23:33:19', NULL, '2026-11-13 23:29:57', 0),
(308, 110, 1, 10, 11, '2026-11-14 10:00:00', '2026-11-14 11:00:00', NULL, 'TU_CHOI', 'ngày này anh bận ròi hẹn tuần sau đi em', '2026-11-13 23:56:16', NULL, '2026-11-13 23:54:48', 0),
(309, 110, 2, 10, 11, '2026-11-15 08:00:00', '2026-11-15 21:00:00', NULL, 'TU_CHOI', 'thời gian quá lâu', '2026-11-14 00:00:20', NULL, '2026-11-13 23:59:04', 0),
(310, 110, 1, 10, 11, '2026-11-15 08:01:00', '2026-11-15 09:01:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-14 00:02:00', NULL, '2026-11-14 00:01:25', 0),
(311, 111, 2, 10, 11, '2026-11-15 10:22:00', '2026-11-15 11:22:00', NULL, 'TU_CHOI', 'tới 12h đi', '2026-11-14 00:23:41', NULL, '2026-11-14 00:22:54', 0),
(312, 111, 2, 10, 11, '2026-11-15 10:24:00', '2026-11-15 11:24:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-14 00:24:40', NULL, '2026-11-14 00:24:23', 0),
(313, 113, NULL, 10, NULL, '2026-11-14 13:14:00', '2026-11-14 14:15:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-14 13:15:03', 0),
(314, 113, NULL, 10, NULL, '2026-11-14 13:17:00', '2026-11-14 14:16:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-14 13:16:06', 0),
(315, 113, NULL, 10, NULL, '2026-11-14 13:20:00', '2026-11-14 15:17:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-14 13:17:50', 0),
(316, 114, 1, 10, NULL, '2026-11-14 16:13:00', '2026-11-14 17:13:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-14 15:13:56', 0),
(317, 114, 2, 10, NULL, '2026-11-16 08:00:00', '2026-11-16 09:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-15 23:16:01', 0),
(318, 114, 1, 10, 4, '2026-11-17 09:00:00', '2026-11-17 10:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-16 00:54:08', NULL, '2026-11-16 00:52:43', 0),
(319, 114, 1, 10, 4, '2026-11-17 08:00:00', '2026-11-17 09:00:00', NULL, 'THAY_THE', NULL, '2026-11-16 01:18:01', NULL, '2026-11-16 01:17:39', 0),
(320, 115, 1, 10, 11, '2026-11-18 00:00:00', '2026-11-18 01:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-17 23:06:15', NULL, '2026-11-17 23:02:03', 0),
(321, 114, 2, 10, NULL, '2026-11-18 01:00:00', '2026-11-18 02:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-17 23:44:17', 0),
(322, 116, 1, 10, 4, '2026-11-18 03:00:00', '2026-11-18 04:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-17 23:54:51', NULL, '2026-11-17 23:48:13', 0),
(323, 117, 1, 6, 4, '2026-11-18 05:00:00', '2026-11-18 06:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-18 02:02:09', NULL, '2026-11-18 01:25:59', 0),
(324, 114, 2, 10, 4, '2026-11-18 16:00:00', '2026-11-18 17:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-18 15:43:21', 319, '2026-11-18 15:37:44', 0),
(325, 113, NULL, 12, 4, '2026-11-18 17:00:00', '2026-11-18 18:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-18 16:34:24', NULL, '2026-11-18 16:09:45', 0),
(326, 118, NULL, 10, 4, '2026-11-18 18:00:00', '2026-11-18 19:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-18 16:59:24', NULL, '2026-11-18 16:56:34', 0),
(327, 119, 1, 10, 11, '2026-11-18 21:00:00', '2026-11-18 22:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-18 20:11:02', NULL, '2026-11-18 20:10:21', 0),
(328, 120, 2, 10, 11, '2026-11-18 22:00:00', '2026-11-18 23:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-18 20:50:18', NULL, '2026-11-18 20:49:01', 0),
(329, 121, 2, 10, NULL, '2026-11-18 23:00:00', '2026-11-19 00:00:00', NULL, 'DA_HUY', 'h quá trễ', NULL, NULL, '2026-11-18 21:42:42', 0),
(330, 121, 1, 10, NULL, '2026-11-19 01:00:00', '2026-11-19 02:00:00', NULL, 'DA_HUY', 'oke hủy dc', NULL, NULL, '2026-11-18 22:54:27', 0),
(331, 122, 1, 10, 11, '2026-11-19 17:00:00', '2026-11-19 18:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-18 23:02:58', NULL, '2026-11-18 23:00:49', 0),
(332, 124, 1, 10, 11, '2026-11-19 02:00:00', '2026-11-19 03:00:00', NULL, 'DA_HUY', 'hủy đi làm lại', '2026-11-18 23:38:13', NULL, '2026-11-18 23:37:24', 0),
(333, 125, 1, 10, 11, '2026-11-19 10:00:00', '2026-11-19 11:00:00', NULL, 'DA_HUY', 'hủy', '2026-11-18 23:49:03', NULL, '2026-11-18 23:48:37', 0),
(334, 126, 1, 10, 11, '2026-11-19 08:00:00', '2026-11-19 09:00:00', NULL, 'DA_HUY', 'hủy cuộc họp', '2026-11-18 23:54:00', NULL, '2026-11-18 23:53:31', 0),
(335, 125, 1, 10, NULL, '2026-11-19 08:00:00', '2026-11-19 09:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-18 23:56:49', 0),
(336, 125, 2, 10, 11, '2026-11-19 16:00:00', '2026-11-19 17:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-19 00:07:57', NULL, '2026-11-18 23:58:17', 0),
(337, 127, 2, 10, 4, '2026-11-20 16:00:00', '2026-11-20 17:00:00', NULL, 'THAY_THE', NULL, '2026-11-20 15:42:47', NULL, '2026-11-20 15:24:01', 0),
(338, 127, 2, 15, NULL, '2026-11-20 18:00:00', '2026-11-20 19:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-20 15:49:30', 0),
(339, 127, 2, 15, NULL, '2026-11-20 21:00:00', '2026-11-20 22:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-20 20:33:59', 0),
(340, 127, 2, 10, 4, '2026-11-20 22:00:00', '2026-11-20 23:00:00', NULL, 'THAY_THE', 'do lịch đã trễ nên gấp rút trình lại lịch mới', '2026-11-20 21:24:57', 337, '2026-11-20 21:22:15', 0),
(341, 127, 2, 15, 4, '2026-11-20 23:00:00', '2026-11-21 00:00:00', NULL, 'DA_XAC_NHAN', 'lấy lịch mới thư thả thời gian', '2026-11-20 21:27:23', 340, '2026-11-20 21:25:18', 0),
(342, 128, 2, 6, 4, '2026-11-23 00:00:00', '2026-11-23 01:00:00', NULL, 'THAY_THE', NULL, '2026-11-20 22:55:22', NULL, '2026-11-20 22:55:00', 0),
(343, 128, 1, 6, 4, '2026-11-23 23:46:00', '2026-11-24 23:46:00', NULL, 'DA_XAC_NHAN', 'aaaaaac s', '2026-11-20 23:46:47', 342, '2026-11-20 23:46:15', 0),
(344, 129, 2, 6, 4, '2026-11-23 01:00:00', '2026-11-23 02:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-21 00:09:23', NULL, '2026-11-21 00:08:29', 0),
(345, 130, 2, 10, 4, '2026-11-23 02:00:00', '2026-11-23 03:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-21 13:54:28', NULL, '2026-11-21 13:52:18', 0),
(346, 132, 2, 6, 4, '2026-11-23 12:00:00', '2026-11-23 13:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-21 14:00:48', NULL, '2026-11-21 14:00:26', 0),
(347, 133, 1, 6, 4, '2026-11-25 00:00:00', '2026-11-25 01:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-22 22:45:49', NULL, '2026-11-22 22:45:24', 0),
(348, 134, 2, 6, 4, '2026-11-25 01:00:00', '2026-11-25 02:00:00', NULL, 'THAY_THE', NULL, '2026-11-22 23:12:57', NULL, '2026-11-22 23:12:47', 0),
(349, 134, 2, 6, 4, '2026-11-25 02:00:00', '2026-11-25 03:00:00', NULL, 'DA_XAC_NHAN', 'thay đổi lịch họp do ng chủ trì yêu câu', '2026-11-22 23:16:07', 348, '2026-11-22 23:15:22', 0),
(350, 135, 1, 6, 4, '2026-11-25 03:00:00', '2026-11-25 04:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-23 00:12:25', NULL, '2026-11-23 00:12:03', 0),
(351, 136, 1, 6, 4, '2026-11-25 04:00:00', '2026-11-25 05:00:00', NULL, 'THAY_THE', NULL, '2026-11-23 00:47:35', NULL, '2026-11-23 00:47:17', 0),
(352, 136, 2, 6, 4, '2026-11-26 04:00:00', '2026-11-26 05:00:00', NULL, 'DA_XAC_NHAN', 'thay thế lịch', '2026-11-23 00:49:38', 351, '2026-11-23 00:49:00', 0),
(353, 137, 1, 6, NULL, '2026-11-25 18:16:00', '2026-11-25 19:16:00', NULL, 'DA_HUY', 'hủy', NULL, NULL, '2026-11-25 19:54:33', 0),
(354, 137, 2, 6, NULL, '2026-11-26 18:17:00', '2026-11-26 19:17:00', NULL, 'DA_HUY', 'hủy', NULL, NULL, '2026-11-25 19:54:39', 0),
(355, 137, 2, 6, NULL, '2026-11-25 18:16:00', '2026-11-25 19:16:00', NULL, 'DA_HUY', 'hủy', NULL, NULL, '2026-11-25 19:54:51', 0),
(356, 137, 1, 6, 4, '2026-11-26 18:17:00', '2026-11-26 19:17:00', NULL, 'DA_HUY', 'hủy', '2026-11-25 20:02:03', NULL, '2026-11-25 19:54:54', 0),
(358, 137, 1, 6, NULL, '2026-11-25 22:04:00', '2026-11-26 20:04:00', NULL, 'DA_HUY', 'hủy', NULL, 356, '2026-11-25 20:05:04', 1),
(359, 138, 2, 6, 4, '2026-11-25 21:00:00', '2026-11-25 22:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-25 20:34:15', NULL, '2026-11-25 20:33:34', 0),
(360, 138, 2, 6, 4, '2026-11-25 22:36:00', '2026-11-25 23:37:00', NULL, 'TU_CHOI', 'giữ lịch cũ đi', '2026-11-25 20:38:57', 359, '2026-11-25 20:37:13', 1),
(361, 139, 1, 13, 4, '2026-11-26 00:00:00', '2026-11-26 01:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-25 23:55:01', NULL, '2026-11-25 23:53:09', 0),
(362, 141, 1, 13, NULL, '2026-11-26 17:00:00', '2026-11-26 18:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-26 16:35:15', 0),
(363, 141, 2, 13, 11, '2026-11-26 18:00:00', '2026-11-26 19:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-26 17:15:23', NULL, '2026-11-26 17:15:11', 0),
(364, 142, 1, 10, 11, '2026-11-27 22:00:00', '2026-11-27 23:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-27 21:50:10', NULL, '2026-11-27 21:49:31', 0),
(365, 142, 1, 10, NULL, '2026-11-27 23:00:00', '2026-11-28 00:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-27 21:51:57', 0),
(366, 142, 1, 10, 11, '2026-11-27 23:52:00', '2026-11-28 12:52:00', NULL, 'TU_CHOI', 'ko', '2026-11-27 21:53:40', 364, '2026-11-27 21:52:47', 1),
(367, 143, 2, 6, 4, '2026-11-30 07:00:00', '2026-11-30 09:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-28 00:15:29', NULL, '2026-11-28 00:15:02', 0),
(368, 145, 1, 13, 4, '2026-11-30 00:00:00', '2026-11-30 01:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-28 02:49:36', NULL, '2026-11-28 02:48:51', 0),
(369, 146, 1, 6, NULL, '2026-11-30 02:00:00', '2026-11-30 03:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-11-30 01:10:04', 0),
(370, 146, 2, 6, 4, '2026-11-30 03:00:00', '2026-11-30 04:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-30 01:12:37', NULL, '2026-11-30 01:12:22', 0),
(372, 146, 2, 6, 4, '2026-11-30 10:15:00', '2026-11-30 11:15:00', NULL, 'TU_CHOI', 'giữ lịch cũ', '2026-11-30 01:38:24', 370, '2026-11-30 01:16:33', 1),
(373, 147, 2, 10, 4, '2026-11-30 04:00:00', '2026-11-30 06:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-30 02:05:32', NULL, '2026-11-30 02:04:11', 0),
(374, 148, 1, 13, 5, '2026-11-30 08:00:00', '2026-11-30 09:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-11-30 02:22:45', NULL, '2026-11-30 02:22:15', 0),
(375, 149, 2, 10, 5, '2026-12-01 10:00:00', '2026-12-01 11:00:00', NULL, 'THAY_THE', NULL, '2026-12-01 09:40:55', NULL, '2026-12-01 09:40:18', 0),
(376, 149, 2, 10, 5, '2026-12-01 11:00:00', '2026-12-01 12:00:00', NULL, 'DA_XAC_NHAN', 'hhhh', '2026-12-01 09:43:34', 375, '2026-12-01 09:42:13', 1),
(377, 150, 2, 10, NULL, '2026-12-01 08:00:00', '2026-12-01 09:00:00', NULL, 'DE_XUAT', NULL, NULL, NULL, '2026-12-01 09:45:25', 0),
(378, 150, 2, 10, 4, '2026-12-01 12:00:00', '2026-12-01 13:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-12-01 09:47:58', NULL, '2026-12-01 09:46:12', 0),
(379, 151, 2, 10, 4, '2026-12-01 13:00:00', '2026-12-01 14:00:00', NULL, 'DA_XAC_NHAN', NULL, '2026-12-01 10:03:36', NULL, '2026-12-01 10:02:05', 0),
(380, 152, 1, 6, 4, '2026-12-02 17:00:00', '2026-12-02 18:00:00', NULL, 'THAY_THE', NULL, '2026-12-02 16:43:28', NULL, '2026-12-02 16:42:37', 0),
(381, 152, 1, 6, 4, '2026-12-02 19:00:00', '2026-12-02 20:00:00', NULL, 'DA_XAC_NHAN', 'abc', '2026-12-02 16:47:49', 380, '2026-12-02 16:46:45', 1),
(382, 152, 1, 6, 4, '2026-12-02 20:00:00', '2026-12-02 21:00:00', NULL, 'TU_CHOI', 'giư lịch cũ', '2026-12-02 16:53:24', 381, '2026-12-02 16:48:21', 1);

-- --------------------------------------------------------

--
-- Table structure for table `lich_su_phe_duyet`
--

DROP TABLE IF EXISTS `lich_su_phe_duyet`;
CREATE TABLE IF NOT EXISTS `lich_su_phe_duyet` (
  `lich_su_phe_duyet_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `lich_hop_id` int DEFAULT NULL,
  `bien_ban_id` int DEFAULT NULL,
  `nguoi_phe_duyet_id` int NOT NULL,
  `loai_phe_duyet` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `hanh_dong` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `y_kien` text COLLATE utf8mb4_unicode_ci,
  `thoi_gian_phe_duyet` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `yeu_cau_phe_duyet_id` int DEFAULT NULL,
  PRIMARY KEY (`lich_su_phe_duyet_id`),
  KEY `idx_lspd_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_lspd_lich_hop` (`lich_hop_id`),
  KEY `idx_lspd_bien_ban` (`bien_ban_id`),
  KEY `idx_lspd_nguoi_phe_duyet` (`nguoi_phe_duyet_id`),
  KEY `fk_lspd_yeu_cau_phe_duyet` (`yeu_cau_phe_duyet_id`)
) ENGINE=InnoDB AUTO_INCREMENT=382 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lich_su_phe_duyet`
--

INSERT INTO `lich_su_phe_duyet` (`lich_su_phe_duyet_id`, `cuoc_hop_id`, `lich_hop_id`, `bien_ban_id`, `nguoi_phe_duyet_id`, `loai_phe_duyet`, `hanh_dong`, `y_kien`, `thoi_gian_phe_duyet`, `yeu_cau_phe_duyet_id`) VALUES
(29, 103, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'Trình xem xét kế hoạch.', '2026-11-06 15:45:26', 201),
(30, 104, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'Trình xem xét kế hoạch.', '2026-11-06 15:45:26', 202),
(31, 105, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'Trình xem xét kế hoạch.', '2026-11-06 15:45:26', 203),
(32, 106, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'Trình xem xét kế hoạch.', '2026-11-06 15:45:26', 204),
(33, 107, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'Trình xem xét kế hoạch.', '2026-11-06 15:45:26', 205),
(34, 108, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'Trình xem xét kế hoạch.', '2026-11-06 15:45:26', 206),
(35, 105, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'Đồng ý triển khai kế hoạch.', '2026-11-07 15:45:26', 203),
(36, 106, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'Đồng ý triển khai kế hoạch.', '2026-11-07 15:45:26', 204),
(37, 107, NULL, NULL, 5, 'KE_HOACH', 'PHE_DUYET', 'Đồng ý triển khai kế hoạch.', '2026-11-07 15:45:26', 205),
(38, 108, NULL, NULL, 8, 'KE_HOACH', 'PHE_DUYET', 'Đồng ý triển khai kế hoạch.', '2026-11-07 15:45:26', 206),
(44, 103, NULL, NULL, 5, 'KE_HOACH', 'PHE_DUYET', 'duyệt', '2026-11-12 15:57:49', 201),
(45, 103, 304, NULL, 5, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-11-12 16:08:21', NULL),
(46, 103, NULL, 402, 6, 'BIEN_BAN', 'TRINH_DUYET', 'hihi', '2026-11-12 17:10:16', 207),
(47, 103, NULL, 402, 5, 'BIEN_BAN', 'PHE_DUYET', 'oke', '2026-11-12 17:14:42', 207),
(48, 105, 305, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-11-12 17:52:33', NULL),
(49, 104, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'lên cuọc họp', '2026-11-13 22:23:12', 202),
(50, 109, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', '11', '2026-11-13 23:26:20', 208),
(51, 109, NULL, NULL, 11, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'ko có kế hoạch file', '2026-11-13 23:27:23', 208),
(52, 109, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'cố gắng thêm', '2026-11-13 23:27:45', 209),
(53, 109, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-13 23:28:17', 209),
(54, 109, 307, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-11-13 23:33:19', NULL),
(55, 110, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'hahaat test', '2026-11-13 23:52:48', 210),
(56, 110, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', 'chưa thấy tài liệu kế hoạch', '2026-11-13 23:53:37', 210),
(57, 110, 308, NULL, 11, 'LICH_HOP', 'YEU_CAU_CHINH_SUA', 'ngày này anh bận ròi hẹn tuần sau đi em', '2026-11-13 23:56:15', NULL),
(58, 110, 309, NULL, 11, 'LICH_HOP', 'YEU_CAU_CHINH_SUA', 'thời gian quá lâu', '2026-11-14 00:00:20', NULL),
(59, 110, 310, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-11-14 00:02:00', NULL),
(60, 110, NULL, 403, 10, 'BIEN_BAN', 'TRINH_DUYET', 'test01', '2026-11-14 00:06:26', 211),
(61, 110, NULL, 403, 11, 'BIEN_BAN', 'YEU_CAU_CHINH_SUA', 'hong đc trả lại', '2026-11-14 00:06:43', 211),
(62, 110, NULL, 403, 10, 'BIEN_BAN', 'TRINH_DUYET', 'hihi', '2026-11-14 00:07:40', 212),
(63, 110, NULL, 403, 11, 'BIEN_BAN', 'YEU_CAU_CHINH_SUA', 'cacccc', '2026-11-14 00:07:55', 212),
(64, 110, NULL, 403, 10, 'BIEN_BAN', 'TRINH_DUYET', NULL, '2026-11-14 00:08:56', 213),
(65, 110, NULL, 403, 11, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-14 00:09:01', 213),
(66, 111, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'đã tải lên kế hoạch', '2026-11-14 00:20:34', 214),
(67, 111, NULL, NULL, 11, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'oke chưa đc', '2026-11-14 00:21:04', 214),
(68, 111, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'thêm 2 file lý do quá nhỏ chưa nổi bật', '2026-11-14 00:21:51', 215),
(69, 111, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-14 00:22:01', 215),
(70, 111, 311, NULL, 11, 'LICH_HOP', 'YEU_CAU_CHINH_SUA', 'tới 12h đi', '2026-11-14 00:23:40', NULL),
(71, 111, 312, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-11-14 00:24:39', NULL),
(72, 111, NULL, 404, 10, 'BIEN_BAN', 'TRINH_DUYET', 'abcdefg', '2026-11-14 00:40:16', 216),
(73, 111, NULL, 404, 11, 'BIEN_BAN', 'YEU_CAU_CHINH_SUA', 'ko có file', '2026-11-14 00:40:57', 216),
(74, 111, NULL, 404, 10, 'BIEN_BAN', 'TRINH_DUYET', 'ko có file', '2026-11-14 00:41:14', 217),
(75, 111, NULL, 404, 11, 'BIEN_BAN', 'PHE_DUYET', 'oke', '2026-11-14 00:41:21', 217),
(76, 112, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'hiha', '2026-11-14 11:32:04', 218),
(77, 112, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-14 11:34:42', 218),
(78, 112, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-14 11:34:46', 218),
(79, 112, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-14 11:35:44', 218),
(80, 113, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'aaaaaaaaaaaaa', '2026-11-14 13:16:20', 219),
(81, 113, NULL, NULL, 6, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'aaaaaaaaaaaaaaaaaaaaaaaaa', '2026-11-14 13:16:53', 219),
(82, 113, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'aaaaaaaaaaaaaaaaaa', '2026-11-14 13:18:06', 220),
(83, 113, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-14 13:18:16', 220),
(84, 113, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-14 13:18:18', 220),
(85, 113, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-14 13:18:32', 220),
(86, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'bbb', '2026-11-14 15:16:16', 221),
(87, 114, NULL, NULL, 6, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'ko hop ly', '2026-11-14 15:17:38', 221),
(88, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'tinhf lan 1', '2026-11-14 15:19:04', 222),
(89, 114, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-14 15:19:23', 222),
(90, 114, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-14 15:19:29', 222),
(91, 114, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-14 15:20:21', 222),
(92, 105, NULL, 405, 6, 'BIEN_BAN', 'TRINH_DUYET', NULL, '2026-11-14 15:27:18', 223),
(93, 114, 318, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-11-16 00:54:07', NULL),
(94, 114, 319, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-11-16 01:18:01', NULL),
(95, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'do lịch cũ đã qua , hnay xin phép bổ sung cạap nhật ngày họp mới', '2026-11-16 01:26:48', 224),
(96, 114, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'ok chấp nhận lịch lần 3', '2026-11-16 01:28:23', 224),
(97, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'xin phép đc tổ chức cuộc họp toàn đon vị do bảo chủ trì', '2026-11-16 01:29:10', 225),
(98, 114, NULL, NULL, 6, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'ko đc toàn đơn vị phải do lãnh đạo chủ trì và nguyễn văn bảo làm thư kí', '2026-11-16 01:30:36', 225),
(99, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'xin phép cập nhật lại thư kí', '2026-11-16 01:31:57', 226),
(100, 114, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'okee', '2026-11-16 01:32:20', 226),
(101, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', NULL, '2026-11-16 02:02:52', 227),
(102, 114, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-16 02:03:26', 227),
(103, 114, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-16 02:03:28', 227),
(104, 114, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-16 02:03:36', 227),
(105, 114, NULL, NULL, 13, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-16 02:04:48', 228),
(106, 115, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'quá rườm rà', '2026-11-17 23:03:15', 229),
(107, 115, NULL, NULL, 11, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'file kế hoạch đâuu', '2026-11-17 23:05:00', 229),
(108, 115, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'đã gửi file kế hoach', '2026-11-17 23:05:54', 230),
(109, 115, 320, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-17 23:06:14', 230),
(110, 115, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', 'okee', '2026-11-17 23:06:14', 230),
(112, 115, NULL, 406, 10, 'BIEN_BAN', 'TRINH_DUYET', 'trình chủ trì duyệt', '2026-11-17 23:18:05', 231),
(113, 115, NULL, 406, 11, 'BIEN_BAN', 'PHE_DUYET', 'ok tiếp theo cần bổ sung file  và ai phân tích cuộc họp', '2026-11-17 23:19:28', 231),
(114, 114, NULL, NULL, 11, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'Chọn lịch đề xuất còn hiệu lực và phù hợp với hình thức họp', '2026-11-17 23:43:57', 228),
(115, 116, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'đã chọn lịch 3h- 4h', '2026-11-17 23:48:41', 232),
(116, 116, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'oke chốt', '2026-11-17 23:52:27', 232),
(117, 116, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'nhờ lãnh đạo phê duyệt', '2026-11-17 23:53:10', 233),
(118, 116, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-17 23:54:04', 233),
(119, 116, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'đã tiếp nhận cho mỏw cuộc họp mong lãnh đạo xem xét', '2026-11-17 23:54:28', 233),
(120, 116, 322, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-17 23:54:50', 233),
(121, 116, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'oke chấp nhận', '2026-11-17 23:54:50', 233),
(122, 105, NULL, 405, 4, 'BIEN_BAN', 'PHE_DUYET', 'oke', '2026-11-18 00:00:04', 223),
(125, 116, NULL, NULL, 13, 'KET_LUAN', 'TRINH_DUYET', 'a', '2026-11-18 00:48:24', 236),
(126, 116, NULL, NULL, 4, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-18 00:53:00', 236),
(127, 116, NULL, 407, 13, 'BIEN_BAN', 'TRINH_DUYET', 'aaaaaaaaa', '2026-11-18 00:55:07', 237),
(128, 116, NULL, 407, 4, 'BIEN_BAN', 'YEU_CAU_CHINH_SUA', 'aaa', '2026-11-18 00:55:46', 237),
(129, 116, NULL, 407, 13, 'BIEN_BAN', 'TRINH_DUYET', 'aaaaaaa', '2026-11-18 00:55:59', 238),
(130, 116, NULL, 407, 4, 'BIEN_BAN', 'PHE_DUYET', 'aaaaaaa', '2026-11-18 00:56:08', 238),
(131, 117, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'AAAAAAAAAAAAA', '2026-11-18 02:00:53', 239),
(132, 117, 323, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 02:02:09', 239),
(133, 117, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'OKE CHẤO NHẬN', '2026-11-18 02:02:09', 239),
(134, 117, NULL, 408, 6, 'BIEN_BAN', 'TRINH_DUYET', 'y như nội dung', '2026-11-18 02:21:58', 240),
(135, 117, NULL, 408, 4, 'BIEN_BAN', 'YEU_CAU_CHINH_SUA', 'chưa đc làm lại đi  bucoocj phải có ai', '2026-11-18 02:22:42', 240),
(136, 117, NULL, 408, 6, 'BIEN_BAN', 'TRINH_DUYET', 'hih hahaa', '2026-11-18 02:25:00', 241),
(137, 117, NULL, 408, 4, 'BIEN_BAN', 'PHE_DUYET', 'oke có file đc đó', '2026-11-18 02:25:24', 241),
(138, 117, NULL, NULL, 6, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-18 02:26:19', 242),
(139, 117, NULL, NULL, 4, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-18 02:26:26', 242),
(140, 115, NULL, NULL, 10, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-18 15:36:26', 243),
(141, 115, NULL, NULL, 11, 'KET_LUAN', 'PHE_DUYET', 'aaaaaaaaaaaaaaaaaaaa', '2026-11-18 15:36:34', 243),
(142, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-18 15:38:28', 244),
(143, 114, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'aaaaaaaaaaaaaaaaaaaaaaaaaccce', '2026-11-18 15:42:06', 244),
(144, 114, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaa áccccccccccccccccc', '2026-11-18 15:42:35', 245),
(145, 114, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-18 15:43:01', 245),
(146, 114, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-18 15:43:03', 245),
(147, 114, 324, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 15:43:21', 245),
(148, 114, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'âoce', '2026-11-18 15:43:21', 245),
(149, 114, NULL, 409, 10, 'BIEN_BAN', 'TRINH_DUYET', 'aaaaaaaaa', '2026-11-18 15:50:39', 246),
(150, 114, NULL, 409, 11, 'BIEN_BAN', 'PHE_DUYET', 'aaaaaaaaaaaa', '2026-11-18 15:50:54', 246),
(151, 114, NULL, NULL, 10, 'KET_LUAN', 'TRINH_DUYET', 'aaaaaaa', '2026-11-18 15:51:19', 247),
(152, 114, NULL, NULL, 11, 'KET_LUAN', 'PHE_DUYET', 'a acs', '2026-11-18 15:51:28', 247),
(153, 113, NULL, NULL, 12, 'KE_HOACH', 'TRINH_DUYET', 'aaaaaaaaa', '2026-11-18 16:12:23', 248),
(154, 113, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', NULL, '2026-11-18 16:15:09', 248),
(155, 113, NULL, NULL, 12, 'KE_HOACH', 'TRINH_CAP_TREN', '123465', '2026-11-18 16:33:08', 249),
(156, 113, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-18 16:33:59', 249),
(157, 113, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'aaaaaaaa', '2026-11-18 16:34:05', 249),
(158, 113, 325, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 16:34:24', 249),
(159, 113, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'aaaaaaaaaaaaaaaaaaa vvvvvvvvvvv', '2026-11-18 16:34:24', 249),
(160, 113, NULL, 410, 12, 'BIEN_BAN', 'TRINH_DUYET', 'aaaaaaaa', '2026-11-18 16:39:30', 250),
(161, 113, NULL, 410, 11, 'BIEN_BAN', 'PHE_DUYET', 'aaaaaaaaaaaaa', '2026-11-18 16:39:52', 250),
(162, 113, NULL, NULL, 12, 'KET_LUAN', 'TRINH_DUYET', 'aaaaaaaaaa', '2026-11-18 16:40:19', 251),
(163, 113, NULL, NULL, 11, 'KET_LUAN', 'YEU_CAU_CHINH_SUA', 'sssss', '2026-11-18 16:40:28', 251),
(164, 113, NULL, NULL, 12, 'KET_LUAN', 'TRINH_DUYET', 'aaaaaaaaa', '2026-11-18 16:40:35', 252),
(165, 113, NULL, NULL, 11, 'KET_LUAN', 'PHE_DUYET', 'aaaaaaaaaaaaac', '2026-11-18 16:40:41', 252),
(166, 118, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'chưa có phòng theo lịch', '2026-11-18 16:57:10', 253),
(167, 118, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'oce chưa có phòng nhe', '2026-11-18 16:57:42', 253),
(168, 118, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'cho ông làm chủ trì', '2026-11-18 16:58:11', 254),
(169, 118, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-18 16:58:41', 254),
(170, 118, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'cho phép mở', '2026-11-18 16:58:53', 254),
(171, 118, 326, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 16:59:23', 254),
(172, 118, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'oke kế hoạch ngày h tốt', '2026-11-18 16:59:23', 254),
(173, 118, NULL, 411, 5, 'BIEN_BAN', 'TRINH_DUYET', 'aaaaaaaaaaa', '2026-11-18 17:19:35', 255),
(174, 118, NULL, NULL, 5, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-18 17:20:13', 256),
(175, 118, NULL, 411, 4, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-18 17:20:20', 255),
(176, 118, NULL, NULL, 4, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-18 17:20:23', 256),
(177, 119, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'hi haha', '2026-11-18 20:10:47', 257),
(178, 119, 327, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 20:11:02', 257),
(179, 119, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', 'oke file ổn xem đc', '2026-11-18 20:11:02', 257),
(180, 119, NULL, 412, 10, 'BIEN_BAN', 'TRINH_DUYET', 'aaaaaa', '2026-11-18 20:24:03', 258),
(181, 119, NULL, 412, 11, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-18 20:24:14', 258),
(182, 119, NULL, NULL, 10, 'KET_LUAN', 'TRINH_DUYET', 'aaaaaaaaaa', '2026-11-18 20:24:29', 259),
(183, 119, NULL, NULL, 11, 'KET_LUAN', 'YEU_CAU_CHINH_SUA', 'aaaaaaa', '2026-11-18 20:24:44', 259),
(184, 119, NULL, NULL, 10, 'KET_LUAN', 'TRINH_DUYET', 'aaaaaaaaaaaaaa', '2026-11-18 20:25:03', 260),
(185, 120, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'aaaaaaaaaaaa', '2026-11-18 20:49:59', 261),
(186, 120, 328, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 20:50:17', 261),
(187, 120, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', 'aaaaaaaaa oke', '2026-11-18 20:50:17', 261),
(188, 119, NULL, NULL, 11, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-18 20:51:50', 260),
(189, 120, NULL, 413, 10, 'BIEN_BAN', 'TRINH_DUYET', 'oke ròi', '2026-11-18 21:11:00', 262),
(190, 120, NULL, 413, 11, 'BIEN_BAN', 'PHE_DUYET', 'oke đã xử lý', '2026-11-18 21:11:17', 262),
(191, 120, NULL, NULL, 10, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-18 21:12:07', 263),
(192, 120, NULL, NULL, 11, 'KET_LUAN', 'YEU_CAU_CHINH_SUA', 'oke chỉnh lại thử xem', '2026-11-18 21:12:23', 263),
(193, 120, NULL, NULL, 10, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-18 21:12:42', 264),
(194, 120, NULL, NULL, 11, 'KET_LUAN', 'PHE_DUYET', 'ok xử lý ổn thỏa', '2026-11-18 21:12:55', 264),
(195, 121, 329, NULL, 10, 'LICH_HOP', 'HUY', 'h quá trễ', '2026-11-18 22:54:09', NULL),
(196, 121, 330, NULL, 10, 'LICH_HOP', 'HUY', 'oke hủy dc', '2026-11-18 22:54:44', NULL),
(197, 121, NULL, NULL, 11, 'CUOC_HOP', 'HUY', 'cuộc họp test', '2026-11-18 22:54:57', NULL),
(198, 122, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'test gmail', '2026-11-18 23:01:53', 265),
(199, 122, NULL, NULL, 11, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'đã duyệt cho kiểm tra mail', '2026-11-18 23:02:13', 265),
(200, 122, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'oke đã test chỉnh sửa kế hoạch', '2026-11-18 23:02:39', 266),
(201, 122, 331, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 23:02:58', 266),
(202, 122, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', 'oke duyệt', '2026-11-18 23:02:58', 266),
(203, 124, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'test mail mời', '2026-11-18 23:37:55', 267),
(204, 124, 332, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 23:38:12', 267),
(205, 124, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-18 23:38:12', 267),
(206, 124, 332, NULL, 11, 'LICH_HOP', 'HUY', 'hủy đi làm lại', '2026-11-18 23:47:53', NULL),
(207, 124, NULL, NULL, 11, 'CUOC_HOP', 'HUY', 'hủy đi làm lại', '2026-11-18 23:47:53', NULL),
(208, 125, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'a', '2026-11-18 23:48:52', 268),
(209, 125, 333, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 23:49:03', 268),
(210, 125, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-18 23:49:03', 268),
(211, 125, 333, NULL, 11, 'LICH_HOP', 'HUY', 'hủy', '2026-11-18 23:50:19', NULL),
(212, 126, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'test lịch', '2026-11-18 23:53:51', 269),
(213, 126, 334, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-18 23:54:00', 269),
(214, 126, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-18 23:54:00', 269),
(215, 126, 334, NULL, 11, 'LICH_HOP', 'HUY', 'hủy cuộc họp', '2026-11-18 23:54:49', NULL),
(216, 126, NULL, NULL, 11, 'CUOC_HOP', 'HUY', 'hủy cuộc họp', '2026-11-18 23:54:49', NULL),
(217, 125, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-19 00:07:30', 270),
(218, 125, 336, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-19 00:07:57', 270),
(219, 125, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-19 00:07:57', 270),
(220, 127, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'đã lên kế hoạch , kềm kế hoạch', '2026-11-20 15:24:33', 271),
(221, 127, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'aa', '2026-11-20 15:41:39', 271),
(222, 127, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', NULL, '2026-11-20 15:41:58', 272),
(223, 127, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-20 15:42:18', 272),
(224, 127, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-20 15:42:21', 272),
(225, 127, 337, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-20 15:42:47', 272),
(226, 127, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-20 15:42:47', 272),
(227, 127, NULL, NULL, 15, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-20 15:50:13', 273),
(228, 127, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'oke nghĩa là cập nhật sẽ trình lại từ cấp 1 là trưởng phòng', '2026-11-20 15:51:34', 273),
(229, 127, NULL, NULL, 15, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'Thư ký mở lại hồ sơ để đề xuất lịch mới', '2026-11-20 20:33:51', 273),
(230, 127, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'do lịch đã trễ nên gấp rút trình lại lịch mới', '2026-11-20 21:22:39', 274),
(231, 127, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'oke chấp nhận lịch', '2026-11-20 21:23:12', 274),
(232, 127, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'gửi cấp trên', '2026-11-20 21:23:59', 275),
(233, 127, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-20 21:24:17', 275),
(234, 127, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'oke gửi lãnh đạo', '2026-11-20 21:24:39', 275),
(235, 127, 340, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-20 21:24:56', 275),
(236, 127, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'oke chấp nhận', '2026-11-20 21:24:56', 275),
(237, 127, NULL, NULL, 15, 'KE_HOACH', 'TRINH_DUYET', 'lấy lịch mới thư thả thời gian', '2026-11-20 21:26:11', 276),
(238, 127, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', 'oke đồng ý cho lịch mới', '2026-11-20 21:26:25', 276),
(239, 127, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'oke đã tiếp nhânj', '2026-11-20 21:27:03', 277),
(240, 127, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-20 21:27:11', 277),
(241, 127, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-20 21:27:17', 277),
(242, 127, 341, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-20 21:27:22', 277),
(243, 127, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-20 21:27:22', 277),
(244, 127, NULL, 414, 15, 'BIEN_BAN', 'TRINH_DUYET', NULL, '2026-11-20 22:06:43', 278),
(245, 127, NULL, 414, 4, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-20 22:06:53', 278),
(246, 127, NULL, NULL, 15, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-20 22:07:09', 279),
(247, 127, NULL, NULL, 4, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-20 22:07:13', 279),
(248, 128, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', '456', '2026-11-20 22:55:09', 280),
(249, 128, 342, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-20 22:55:22', 280),
(250, 128, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-20 22:55:22', 280),
(251, 128, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'aaaaaac s', '2026-11-20 23:46:39', 281),
(252, 128, 343, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-20 23:46:47', 281),
(253, 128, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-20 23:46:47', 281),
(254, 129, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-21 00:08:49', 282),
(255, 129, 344, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-21 00:09:23', 282),
(256, 129, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'dã duyệt', '2026-11-21 00:09:23', 282),
(257, 130, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-21 13:52:53', 283),
(258, 130, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', NULL, '2026-11-21 13:53:13', 283),
(259, 130, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', NULL, '2026-11-21 13:53:42', 284),
(260, 130, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Thư ký lãnh đạo tiếp nhận hồ sơ', '2026-11-21 13:54:09', 284),
(261, 130, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-21 13:54:12', 284),
(262, 130, 345, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-21 13:54:28', 284),
(263, 130, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-21 13:54:28', 284),
(264, 132, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'aaaaa', '2026-11-21 14:00:43', 285),
(265, 132, 346, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-21 14:00:48', 285),
(266, 132, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-21 14:00:48', 285),
(267, 133, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'abc', '2026-11-22 22:45:36', 286),
(268, 133, 347, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-22 22:45:49', 286),
(269, 133, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-22 22:45:49', 286),
(270, 134, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-22 23:12:52', 287),
(271, 134, 348, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-22 23:12:56', 287),
(272, 134, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-22 23:12:56', 287),
(273, 134, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'thay đổi lịch họp do ng chủ trì yêu câu', '2026-11-22 23:15:53', 288),
(274, 134, 349, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-22 23:16:07', 288),
(275, 134, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-22 23:16:07', 288),
(276, 135, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'a', '2026-11-23 00:12:15', 289),
(277, 135, 350, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-23 00:12:25', 289),
(278, 135, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-23 00:12:25', 289),
(279, 136, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-23 00:47:29', 290),
(280, 136, 351, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-23 00:47:35', 290),
(281, 136, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-23 00:47:35', 290),
(282, 136, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'thay thế lịch', '2026-11-23 00:49:32', 291),
(283, 136, 352, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-23 00:49:37', 291),
(284, 136, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-23 00:49:37', 291),
(285, 137, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-25 19:55:11', 292),
(286, 137, 356, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-25 20:02:02', 292),
(287, 137, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-25 20:02:02', 292),
(288, 137, 358, NULL, 6, 'LICH_HOP', 'DOI_LICH', 'triển khai gấp', '2026-11-25 20:05:04', NULL),
(289, 137, 353, NULL, 4, 'LICH_HOP', 'HUY', 'hủy', '2026-11-25 20:31:23', NULL),
(290, 137, 355, NULL, 4, 'LICH_HOP', 'HUY', 'hủy', '2026-11-25 20:31:23', NULL),
(291, 137, 358, NULL, 4, 'LICH_HOP', 'HUY', 'hủy', '2026-11-25 20:31:23', NULL),
(292, 137, 354, NULL, 4, 'LICH_HOP', 'HUY', 'hủy', '2026-11-25 20:31:23', NULL),
(293, 137, 356, NULL, 4, 'LICH_HOP', 'HUY', 'hủy', '2026-11-25 20:31:23', NULL),
(294, 137, NULL, NULL, 4, 'CUOC_HOP', 'HUY', 'hủy', '2026-11-25 20:31:23', NULL),
(295, 138, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'hi ha đc chưa', '2026-11-25 20:33:56', 293),
(296, 138, 359, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-25 20:34:14', 293),
(297, 138, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'oke lịch này đc', '2026-11-25 20:34:14', 293),
(298, 138, 360, NULL, 6, 'LICH_HOP', 'DOI_LICH', 'triển khai dời lại 1 tiếng', '2026-11-25 20:37:13', NULL),
(299, 138, 360, NULL, 4, 'LICH_HOP', 'TU_CHOI', 'giữ lịch cũ đi', '2026-11-25 20:38:57', NULL),
(300, 138, NULL, 416, 6, 'BIEN_BAN', 'TRINH_DUYET', NULL, '2026-11-25 21:58:20', 294),
(301, 138, NULL, 416, 4, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-25 21:58:31', 294),
(302, 139, NULL, NULL, 13, 'KE_HOACH', 'TRINH_DUYET', 'oke đã có kế hoahcj', '2026-11-25 23:53:18', 295),
(303, 139, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', NULL, '2026-11-25 23:53:57', 295),
(304, 139, NULL, NULL, 13, 'KE_HOACH', 'TRINH_CAP_TREN', 'oke đã có lịch chỉ cần chò duyệt luồng oke', '2026-11-25 23:54:20', 296),
(305, 139, 361, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-25 23:55:00', 296),
(306, 139, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'oke cũng đc đi thư kí chưa roà soát', '2026-11-25 23:55:00', 296),
(307, 141, NULL, NULL, 13, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-26 16:35:19', 297),
(308, 141, NULL, NULL, 11, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'oke đã quyết định', '2026-11-26 17:14:28', 297),
(309, 141, NULL, NULL, 13, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-26 17:15:17', 298),
(310, 141, 363, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-26 17:15:22', 298),
(311, 141, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-26 17:15:22', 298),
(312, 142, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-27 21:49:43', 299),
(313, 142, 364, NULL, 11, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-27 21:50:10', 299),
(314, 142, NULL, NULL, 11, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-27 21:50:10', 299),
(315, 142, 366, NULL, 10, 'LICH_HOP', 'DOI_LICH', 'aaa', '2026-11-27 21:52:47', NULL),
(316, 142, 366, NULL, 11, 'LICH_HOP', 'TU_CHOI', 'ko', '2026-11-27 21:53:39', NULL),
(317, 143, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-28 00:15:21', 300),
(318, 143, 367, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-28 00:15:29', 300),
(319, 143, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-28 00:15:29', 300),
(320, 143, NULL, 417, 6, 'BIEN_BAN', 'TRINH_DUYET', NULL, '2026-11-28 00:20:36', 301),
(321, 143, NULL, 417, 4, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-28 00:20:38', 301),
(322, 143, NULL, NULL, 6, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-28 00:20:59', 302),
(323, 143, NULL, NULL, 4, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-28 00:21:09', 302),
(324, 145, NULL, NULL, 13, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-28 02:48:55', 303),
(325, 145, NULL, NULL, 5, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', NULL, '2026-11-28 02:49:08', 303),
(326, 145, NULL, NULL, 13, 'KE_HOACH', 'TRINH_CAP_TREN', NULL, '2026-11-28 02:49:18', 304),
(327, 145, 368, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-28 02:49:36', 304),
(328, 145, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-28 02:49:36', 304),
(329, 146, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'trình kế hoạch', '2026-11-30 01:10:23', 305),
(330, 146, NULL, NULL, 4, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'đổi phòng ,tôi yêu cầu phòng B mà', '2026-11-30 01:10:50', 305),
(331, 146, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'aaaaaaaaaaaa', '2026-11-30 01:12:29', 306),
(332, 146, 370, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-30 01:12:36', 306),
(333, 146, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'duyệt', '2026-11-30 01:12:36', 306),
(334, 146, 372, NULL, 6, 'LICH_HOP', 'DOI_LICH', 'dời lịch', '2026-11-30 01:16:33', NULL),
(335, 146, 372, NULL, 4, 'LICH_HOP', 'TU_CHOI', 'giữ lịch cũ', '2026-11-30 01:38:23', NULL),
(336, 146, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'ko', '2026-11-30 01:40:53', 307),
(337, 146, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-30 01:41:01', 307),
(338, 146, NULL, 418, 13, 'BIEN_BAN', 'TRINH_DUYET', NULL, '2026-11-30 01:51:47', 308),
(339, 146, NULL, NULL, 13, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-30 01:51:53', 309),
(340, 146, NULL, 418, 4, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-30 01:51:59', 308),
(341, 146, NULL, NULL, 4, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-30 01:52:01', 309),
(342, 147, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', 'aaa', '2026-11-30 02:04:26', 310),
(343, 147, NULL, NULL, 11, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', NULL, '2026-11-30 02:04:39', 310),
(344, 147, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'aaaaaaaaaaaa chuyển cấp trên', '2026-11-30 02:05:11', 311),
(345, 147, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Người rà soát tiếp nhận hồ sơ', '2026-11-30 02:05:24', 311),
(346, 147, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-30 02:05:25', 311),
(347, 147, 373, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-30 02:05:32', 311),
(348, 147, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-30 02:05:32', 311),
(349, 147, NULL, 419, 10, 'BIEN_BAN', 'TRINH_DUYET', NULL, '2026-11-30 02:15:45', 312),
(350, 147, NULL, NULL, 10, 'KET_LUAN', 'TRINH_DUYET', NULL, '2026-11-30 02:15:49', 313),
(351, 147, NULL, 419, 11, 'BIEN_BAN', 'PHE_DUYET', NULL, '2026-11-30 02:15:53', 312),
(352, 147, NULL, NULL, 11, 'KET_LUAN', 'PHE_DUYET', NULL, '2026-11-30 02:15:56', 313),
(353, 148, NULL, NULL, 13, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-11-30 02:22:21', 314),
(354, 148, 374, NULL, 5, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-11-30 02:22:44', 314),
(355, 148, NULL, NULL, 5, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-11-30 02:22:44', 314),
(356, 149, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-12-01 09:40:32', 315),
(357, 149, 375, NULL, 5, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-12-01 09:40:55', 315),
(358, 149, NULL, NULL, 5, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-12-01 09:40:55', 315),
(359, 149, 376, NULL, 10, 'LICH_HOP', 'DOI_LICH', 'hhhh', '2026-12-01 09:42:13', NULL),
(360, 149, 376, NULL, 5, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-12-01 09:43:34', NULL),
(361, 150, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-12-01 09:46:19', 316),
(362, 150, NULL, NULL, 5, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', NULL, '2026-12-01 09:46:43', 316),
(363, 150, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'cuộc họp nhóm có khách ngoài', '2026-12-01 09:47:00', 317),
(364, 150, 378, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-12-01 09:47:57', 317),
(365, 150, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-12-01 09:47:57', 317),
(366, 151, NULL, NULL, 10, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-12-01 10:02:12', 318),
(367, 151, NULL, NULL, 5, 'KE_HOACH', 'DONG_Y_TRINH_CAP_TREN', NULL, '2026-12-01 10:02:21', 318),
(368, 151, NULL, NULL, 10, 'KE_HOACH', 'TRINH_CAP_TREN', 'test luồng thư kí lãnh đạo kèm khách ngoài', '2026-12-01 10:02:37', 319),
(369, 151, NULL, NULL, 6, 'KE_HOACH', 'TIEP_NHAN', 'Người rà soát tiếp nhận hồ sơ', '2026-12-01 10:03:03', 319),
(370, 151, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', 'trình', '2026-12-01 10:03:06', 319),
(371, 151, 379, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-12-01 10:03:35', 319),
(372, 151, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', 'oke duyệt đồng ý cho phép họp', '2026-12-01 10:03:35', 319),
(373, 152, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-12-02 16:42:53', 320),
(374, 152, NULL, NULL, 4, 'KE_HOACH', 'YEU_CAU_CHINH_SUA', 'ấdsa', '2026-12-02 16:43:07', 320),
(375, 152, NULL, NULL, 6, 'KE_HOACH', 'TRINH_DUYET', NULL, '2026-12-02 16:43:23', 321),
(376, 152, 380, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp được xác nhận cùng kế hoạch', '2026-12-02 16:43:28', 321),
(377, 152, NULL, NULL, 4, 'KE_HOACH', 'PHE_DUYET', NULL, '2026-12-02 16:43:28', 321),
(378, 152, 381, NULL, 6, 'LICH_HOP', 'DOI_LICH', 'abc', '2026-12-02 16:46:45', NULL),
(379, 152, 381, NULL, 4, 'LICH_HOP', 'PHE_DUYET', 'Lịch họp đã được xác nhận', '2026-12-02 16:47:48', NULL),
(380, 152, 382, NULL, 6, 'LICH_HOP', 'DOI_LICH', 'dời lịch test', '2026-12-02 16:48:21', NULL),
(381, 152, 382, NULL, 4, 'LICH_HOP', 'TU_CHOI', 'giư lịch cũ', '2026-12-02 16:53:23', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `lua_chon_bieu_quyet`
--

DROP TABLE IF EXISTS `lua_chon_bieu_quyet`;
CREATE TABLE IF NOT EXISTS `lua_chon_bieu_quyet` (
  `lua_chon_id` int NOT NULL AUTO_INCREMENT,
  `bieu_quyet_id` int NOT NULL,
  `noi_dung_lua_chon` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `la_lua_chon_trang_thai` tinyint(1) NOT NULL DEFAULT '0',
  `thu_tu_hien_thi` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`lua_chon_id`),
  UNIQUE KEY `uk_lua_chon_bieu_quyet_pair` (`lua_chon_id`,`bieu_quyet_id`),
  KEY `idx_lua_chon_bieu_quyet` (`bieu_quyet_id`)
) ENGINE=InnoDB AUTO_INCREMENT=958 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lua_chon_bieu_quyet`
--

INSERT INTO `lua_chon_bieu_quyet` (`lua_chon_id`, `bieu_quyet_id`, `noi_dung_lua_chon`, `la_lua_chon_trang_thai`, `thu_tu_hien_thi`) VALUES
(801, 701, 'Đồng ý', 1, 1),
(802, 701, 'Không đồng ý', 1, 2),
(803, 701, 'Không ý kiến', 1, 3),
(804, 702, 'Đồng ý', 0, 1),
(805, 702, 'Không đồng ý', 0, 2),
(806, 702, 'Không ý kiến', 1, 3),
(807, 703, 'Đồng ý', 0, 1),
(808, 703, 'Không đồng ý', 0, 2),
(809, 703, 'Không ý kiến', 1, 3),
(810, 704, 'Đồng ý', 0, 1),
(811, 704, 'Không đồng ý', 0, 2),
(812, 704, 'Không ý kiến', 1, 3),
(813, 705, 'Đồng ý', 0, 1),
(814, 705, 'Không đồng ý', 0, 2),
(815, 705, 'Không ý kiến', 1, 3),
(816, 706, 'Đồng ý', 0, 1),
(817, 706, 'Không đồng ý', 0, 2),
(818, 706, 'Không ý kiến', 1, 3),
(819, 707, 'Đồng ý', 0, 1),
(820, 707, 'Không đồng ý', 0, 2),
(821, 707, 'Không ý kiến', 1, 3),
(822, 708, 'Đồng ý', 0, 1),
(823, 708, 'Không đồng ý', 0, 2),
(824, 708, 'Không ý kiến', 1, 3),
(825, 709, 'Đồng ý', 0, 1),
(826, 709, 'Không đồng ý', 0, 2),
(827, 709, 'Không ý kiến', 1, 3),
(828, 710, 'Đồng ý', 0, 1),
(829, 710, 'Không đồng ý', 0, 2),
(830, 710, 'Không ý kiến', 1, 3),
(831, 711, 'Đồng ý', 0, 1),
(832, 711, 'Không đồng ý', 0, 2),
(833, 711, 'Không ý kiến', 1, 3),
(834, 712, 'Đồng ý', 0, 1),
(835, 712, 'Không đồng ý', 0, 2),
(836, 712, 'Không ý kiến', 1, 3),
(837, 713, 'Đồng ý', 0, 1),
(838, 713, 'Không đồng ý', 0, 2),
(839, 713, 'Không ý kiến', 1, 3),
(840, 714, 'Đồng ý', 0, 1),
(841, 714, 'Không đồng ý', 0, 2),
(842, 714, 'Không ý kiến', 1, 3),
(843, 715, 'Đồng ý', 0, 1),
(844, 715, 'Không đồng ý', 0, 2),
(845, 715, 'Không ý kiến', 1, 3),
(846, 716, 'Đồng ý', 0, 1),
(847, 716, 'Không đồng ý', 0, 2),
(848, 716, 'Không ý kiến', 1, 3),
(849, 717, 'Đồng ý', 0, 1),
(850, 717, 'Không đồng ý', 0, 2),
(851, 717, 'Không ý kiến', 1, 3),
(852, 718, 'Đồng ý', 0, 1),
(853, 718, 'Không đồng ý', 0, 2),
(854, 718, 'Không ý kiến', 1, 3),
(855, 719, 'Đồng ý', 0, 1),
(856, 719, 'Không đồng ý', 0, 2),
(857, 719, 'Không ý kiến', 1, 3),
(858, 720, 'Đồng ý', 0, 1),
(859, 720, 'Không đồng ý', 0, 2),
(860, 720, 'Không ý kiến', 1, 3),
(861, 721, 'Đồng ý', 0, 1),
(862, 721, 'Không đồng ý', 0, 2),
(863, 721, 'Không ý kiến', 1, 3),
(864, 722, 'Đồng ý', 0, 1),
(865, 722, 'Không đồng ý', 0, 2),
(866, 722, 'Không ý kiến', 1, 3),
(867, 723, 'Đồng ý', 0, 1),
(868, 723, 'Không đồng ý', 0, 2),
(869, 723, 'Không ý kiến', 1, 3),
(870, 724, 'Đồng ý', 0, 1),
(871, 724, 'Không đồng ý', 0, 2),
(872, 724, 'Không ý kiến', 1, 3),
(873, 725, 'Đồng ý', 0, 1),
(874, 725, 'Không đồng ý', 0, 2),
(875, 725, 'Không ý kiến', 1, 3),
(876, 726, 'Đồng ý', 0, 1),
(877, 726, 'Không đồng ý', 0, 2),
(878, 726, 'Không ý kiến', 1, 3),
(879, 727, 'Đồng ý', 0, 1),
(880, 727, 'Không đồng ý', 0, 2),
(881, 727, 'Không ý kiến', 1, 3),
(882, 728, 'Đồng ý', 0, 1),
(883, 728, 'Không đồng ý', 0, 2),
(884, 728, 'Không ý kiến', 1, 3),
(885, 729, 'Đồng ý', 0, 1),
(886, 729, 'Không đồng ý', 0, 2),
(887, 729, 'Không ý kiến', 1, 3),
(888, 730, 'Đồng ý', 0, 1),
(889, 730, 'Không đồng ý', 0, 2),
(890, 730, 'Không ý kiến', 1, 3),
(891, 731, 'Đồng ý', 0, 1),
(892, 731, 'Không đồng ý', 0, 2),
(893, 731, 'Không ý kiến', 1, 3),
(894, 732, 'Đồng ý', 0, 1),
(895, 732, 'Không đồng ý', 0, 2),
(896, 732, 'Không ý kiến', 1, 3),
(897, 733, 'Đồng ý', 0, 1),
(898, 733, 'Không đồng ý', 0, 2),
(899, 733, 'Không ý kiến', 1, 3),
(900, 734, 'Đồng ý', 0, 1),
(901, 734, 'Không đồng ý', 0, 2),
(902, 734, 'Không ý kiến', 1, 3),
(903, 735, 'Đồng ý', 0, 1),
(904, 735, 'Không đồng ý', 0, 2),
(905, 735, 'Không ý kiến', 1, 3),
(906, 736, 'Đồng ý', 0, 1),
(907, 736, 'Không đồng ý', 0, 2),
(908, 736, 'Không ý kiến', 1, 3),
(909, 737, 'Đồng ý', 0, 1),
(910, 737, 'Không đồng ý', 0, 2),
(911, 737, 'Không ý kiến', 1, 3),
(912, 738, 'Đồng ý', 0, 1),
(913, 738, 'Không đồng ý', 0, 2),
(914, 738, 'Không ý kiến', 1, 3),
(915, 739, 'Đồng ý', 0, 1),
(916, 739, 'Không đồng ý', 0, 2),
(917, 739, 'Không ý kiến', 1, 3),
(918, 740, 'Đồng ý', 0, 1),
(919, 740, 'Không đồng ý', 0, 2),
(920, 740, 'Không ý kiến', 1, 3),
(921, 741, 'Đồng ý', 0, 1),
(922, 741, 'Không đồng ý', 0, 2),
(923, 741, 'Không ý kiến', 1, 3),
(924, 742, 'Đồng ý', 0, 1),
(925, 742, 'Không đồng ý', 0, 2),
(926, 743, 'cách a này oke chưa', 0, 1),
(927, 743, 'B oke hơn má ơi', 0, 2),
(928, 743, 'giao diện này oke hon', 0, 3),
(932, 745, '50', 0, 1),
(933, 745, '10', 0, 2),
(934, 745, '100', 0, 3),
(935, 746, 'Đồng ý', 0, 1),
(936, 746, 'Không đồng ý', 0, 2),
(937, 746, 'Phiếu trắng', 1, 3),
(938, 747, 'a', 0, 1),
(939, 747, 'b', 0, 2),
(940, 748, 'Đồng ý', 0, 1),
(941, 748, 'Không đồng ý', 0, 2),
(942, 748, 'Phiếu trắng', 1, 3),
(943, 749, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 0, 1),
(944, 749, 'aaaaaaaaaaaaaaaaaa ssssssssssssss', 0, 2),
(945, 750, 'Đồng ý', 0, 1),
(946, 750, 'Không đồng ý', 0, 2),
(947, 750, 'Phiếu trắng', 1, 3),
(948, 751, 'a', 0, 1),
(949, 751, 's', 0, 2),
(950, 752, 'Đồng ý', 0, 1),
(951, 752, 'Không đồng ý', 0, 2),
(952, 752, 'Phiếu trắng', 1, 3),
(953, 753, '20%', 0, 1),
(954, 753, '30%', 0, 2),
(955, 754, 'Đồng ý', 0, 1),
(956, 754, 'Không đồng ý', 0, 2),
(957, 754, 'Phiếu trắng', 1, 3);

-- --------------------------------------------------------

--
-- Table structure for table `lua_chon_phieu_bau`
--

DROP TABLE IF EXISTS `lua_chon_phieu_bau`;
CREATE TABLE IF NOT EXISTS `lua_chon_phieu_bau` (
  `vong_bau_id` int NOT NULL,
  `nguoi_bo_phieu_id` int NOT NULL,
  `ung_vien_id` int NOT NULL,
  PRIMARY KEY (`vong_bau_id`,`nguoi_bo_phieu_id`,`ung_vien_id`),
  KEY `vong_bau_id` (`vong_bau_id`,`ung_vien_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `lua_chon_phieu_bau`
--

INSERT INTO `lua_chon_phieu_bau` (`vong_bau_id`, `nguoi_bo_phieu_id`, `ung_vien_id`) VALUES
(2, 18, 17),
(2, 19, 17),
(2, 21, 17),
(2, 22, 17),
(2, 26, 17),
(2, 20, 18),
(2, 24, 18),
(2, 26, 18),
(2, 18, 19),
(2, 19, 19),
(2, 22, 19),
(2, 25, 19),
(2, 26, 19),
(2, 17, 20),
(2, 18, 20),
(2, 20, 20),
(2, 21, 20),
(2, 24, 20),
(2, 25, 20),
(2, 17, 21),
(2, 18, 21),
(2, 19, 21),
(2, 21, 21),
(2, 22, 21),
(2, 24, 21),
(2, 25, 21),
(2, 26, 21),
(2, 17, 22),
(2, 20, 22),
(2, 23, 22),
(2, 17, 23),
(2, 18, 23),
(2, 19, 23),
(2, 21, 23),
(2, 22, 23),
(2, 23, 23),
(2, 24, 23),
(2, 25, 23),
(2, 20, 24),
(2, 23, 24),
(2, 25, 24),
(2, 19, 25),
(2, 22, 25),
(2, 23, 25),
(2, 26, 25),
(2, 17, 26),
(2, 20, 26),
(2, 21, 26),
(2, 23, 26),
(2, 24, 26),
(4, 17, 17),
(4, 19, 17),
(4, 20, 17),
(4, 21, 17),
(4, 26, 17),
(4, 17, 19),
(4, 19, 19),
(4, 21, 19),
(4, 23, 19),
(4, 17, 20),
(4, 19, 20),
(4, 20, 20),
(4, 23, 20),
(4, 26, 20),
(4, 19, 21),
(4, 20, 21),
(4, 21, 21),
(4, 23, 21),
(4, 26, 21),
(4, 17, 23),
(4, 19, 23),
(4, 20, 23),
(4, 21, 23),
(4, 23, 23),
(4, 26, 23),
(4, 17, 26),
(4, 20, 26),
(4, 21, 26),
(4, 23, 26),
(4, 26, 26),
(6, 19, 17),
(6, 22, 17),
(6, 26, 17),
(6, 17, 18),
(6, 21, 18),
(6, 24, 18),
(6, 19, 19),
(6, 23, 19),
(6, 26, 19),
(6, 18, 20),
(6, 21, 20),
(6, 24, 20),
(6, 20, 21),
(6, 23, 21),
(6, 26, 21),
(6, 18, 22),
(6, 21, 22),
(6, 25, 22),
(6, 17, 23),
(6, 20, 23),
(6, 23, 23),
(6, 18, 24),
(6, 22, 24),
(6, 25, 24),
(6, 17, 25),
(6, 20, 25),
(6, 24, 25),
(6, 19, 26),
(6, 22, 26),
(6, 25, 26),
(7, 17, 17),
(7, 25, 19),
(7, 21, 21),
(7, 20, 22),
(7, 18, 23),
(7, 19, 23),
(7, 23, 23),
(7, 24, 24),
(7, 26, 24),
(7, 22, 25),
(8, 22, 17),
(8, 19, 18),
(8, 24, 18),
(8, 21, 19),
(8, 26, 19),
(8, 18, 20),
(8, 20, 20),
(8, 23, 20),
(8, 17, 21),
(8, 24, 21),
(8, 26, 21),
(8, 20, 22),
(8, 25, 22),
(8, 17, 23),
(8, 19, 23),
(8, 22, 23),
(8, 25, 23),
(8, 21, 25),
(8, 18, 26),
(8, 23, 26),
(9, 21, 4),
(9, 24, 4),
(9, 25, 6),
(9, 22, 18),
(9, 23, 18),
(9, 17, 19),
(9, 20, 19),
(9, 22, 19),
(9, 26, 19),
(9, 20, 20),
(9, 18, 21),
(9, 19, 21),
(9, 25, 21),
(9, 17, 22),
(9, 18, 22),
(9, 21, 22),
(9, 24, 22),
(9, 23, 23),
(9, 25, 23),
(9, 26, 23),
(9, 18, 24),
(9, 23, 24),
(9, 17, 25),
(9, 19, 25),
(9, 22, 25),
(9, 26, 25),
(9, 19, 26),
(9, 20, 26),
(9, 21, 26),
(9, 24, 26),
(10, 17, 19),
(10, 19, 19),
(10, 20, 19),
(10, 21, 19),
(10, 23, 19),
(10, 25, 19),
(10, 26, 19),
(10, 18, 22),
(10, 20, 22),
(10, 22, 22),
(10, 23, 22),
(10, 24, 22),
(10, 25, 22),
(10, 26, 22),
(10, 17, 25),
(10, 18, 25),
(10, 19, 25),
(10, 20, 25),
(10, 21, 25),
(10, 22, 25),
(10, 24, 25),
(10, 25, 25),
(10, 26, 25),
(10, 17, 26),
(10, 18, 26),
(10, 19, 26),
(10, 21, 26),
(10, 22, 26),
(10, 23, 26),
(10, 24, 26),
(11, 17, 19),
(11, 18, 19),
(11, 19, 19),
(11, 20, 19),
(11, 21, 19),
(11, 22, 19),
(11, 24, 19),
(11, 25, 19),
(11, 26, 19),
(11, 18, 22),
(11, 21, 22),
(11, 23, 22),
(11, 17, 26),
(11, 19, 26),
(11, 20, 26),
(11, 22, 26),
(11, 23, 26),
(11, 24, 26),
(11, 25, 26),
(11, 26, 26),
(12, 17, 17),
(12, 18, 17),
(12, 19, 18),
(13, 13, 8),
(13, 5, 11),
(13, 8, 11),
(13, 11, 11),
(14, 13, 8),
(14, 5, 11),
(14, 8, 11),
(14, 11, 11),
(17, 5, 5),
(17, 8, 5),
(17, 13, 5),
(17, 11, 8),
(19, 8, 5),
(19, 10, 5),
(19, 13, 5),
(19, 5, 8),
(20, 13, 5),
(20, 5, 8),
(20, 8, 8),
(20, 10, 8),
(20, 11, 8),
(21, 5, 11),
(21, 8, 11),
(21, 13, 11),
(22, 5, 5),
(22, 8, 5),
(22, 11, 5),
(22, 13, 5),
(23, 10, 10),
(23, 11, 10),
(23, 16, 10),
(24, 13, 8),
(24, 13, 11),
(26, 5, 5),
(26, 10, 8),
(26, 13, 8),
(26, 8, 10),
(26, 13, 10),
(26, 5, 11),
(26, 8, 11),
(26, 10, 13),
(27, 5, 8),
(27, 11, 10),
(27, 8, 11),
(27, 10, 11),
(27, 13, 11),
(28, 11, 6),
(28, 4, 10),
(28, 6, 10),
(28, 8, 10),
(28, 10, 10),
(28, 13, 10),
(28, 4, 11),
(28, 8, 11),
(28, 11, 11),
(28, 6, 13),
(28, 10, 13),
(28, 13, 13),
(29, 4, 11),
(29, 6, 11),
(29, 8, 11),
(29, 11, 11),
(29, 10, 13),
(29, 13, 13),
(30, 6, 4),
(30, 10, 4),
(30, 13, 4),
(30, 8, 14),
(30, 14, 14),
(31, 5, 8),
(31, 10, 10),
(31, 11, 10),
(31, 13, 10),
(31, 8, 11);

-- --------------------------------------------------------

--
-- Table structure for table `nghi_quyet`
--

DROP TABLE IF EXISTS `nghi_quyet`;
CREATE TABLE IF NOT EXISTS `nghi_quyet` (
  `nghi_quyet_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `nghi_quyet_cha_id` int DEFAULT NULL,
  `cap` int NOT NULL,
  `tieu_de` varchar(255) NOT NULL,
  `noi_dung` text NOT NULL,
  `trang_thai` varchar(25) NOT NULL DEFAULT 'NHAP',
  `ly_do` varchar(500) DEFAULT NULL,
  `tai_lieu_id` int DEFAULT NULL,
  `ngay_cong_bo` datetime DEFAULT NULL,
  PRIMARY KEY (`nghi_quyet_id`),
  UNIQUE KEY `cuoc_hop_id` (`cuoc_hop_id`,`nghi_quyet_id`),
  KEY `cuoc_hop_id_2` (`cuoc_hop_id`,`nghi_quyet_cha_id`),
  KEY `fk_nghi_quyet_tai_lieu` (`tai_lieu_id`)
) ;

--
-- Dumping data for table `nghi_quyet`
--

INSERT INTO `nghi_quyet` (`nghi_quyet_id`, `cuoc_hop_id`, `nghi_quyet_cha_id`, `cap`, `tieu_de`, `noi_dung`, `trang_thai`, `ly_do`, `tai_lieu_id`, `ngay_cong_bo`) VALUES
(1, 133, NULL, 1, 'Triển khai thí điểm hệ thống quản lý cuộc họp', 'Thống nhất triển khai thí điểm hệ thống trong 30 ngày tại Phòng Hành chính – Tổng hợp. Phạm vi thí điểm gồm lập lịch, gửi lời mời, điểm danh, biểu quyết và lưu trữ biên bản. Cuối đợt thí điểm, chủ trì xem xét báo cáo để quyết định phạm vi triển khai tiếp theo.', 'KHONG_THONG_QUA', NULL, NULL, '2026-11-22 23:43:22'),
(2, 135, NULL, 1, 'Họp nội bộ chuẩn bị kế hoạch tuần', '', 'KHONG_THONG_QUA', NULL, 1054, '2026-11-23 00:42:53'),
(3, 135, NULL, 1, 'Tiếp tục test luồng 2 — Nghị quyết PDF 1.', '', 'THONG_QUA', NULL, 1051, '2026-11-23 00:41:29'),
(4, 136, NULL, 1, 'socket oke', '', 'THONG_QUA', NULL, 1060, '2026-11-24 23:19:06'),
(5, 136, NULL, 1, 'Họp triển khai kế hoạch', '', 'NHAP', NULL, 1066, '2026-11-25 01:26:03'),
(6, 139, NULL, 1, 'nghị quyết', '', 'CHUA_DAT_DA_SO', NULL, 1073, '2026-11-25 23:56:05'),
(7, 142, NULL, 1, 'danh sách nghị quyết', '', 'CHUA_DAT_DA_SO', NULL, 1081, '2026-11-27 21:57:39'),
(8, 142, 7, 2, 'nghị quyết thứ 2', '', 'THONG_QUA', NULL, 1082, '2026-11-27 21:57:34'),
(9, 145, NULL, 1, 'aaaaaa', '', 'CHUA_DAT_DA_SO', NULL, 1089, '2026-11-28 02:55:28'),
(10, 146, NULL, 1, '46', '', 'THONG_QUA', NULL, 1093, '2026-11-30 01:42:08'),
(11, 147, NULL, 1, 'aaaaa', '', 'THONG_QUA', NULL, 1098, '2026-11-30 02:09:12');

-- --------------------------------------------------------

--
-- Table structure for table `nguoi_dung`
--

DROP TABLE IF EXISTS `nguoi_dung`;
CREATE TABLE IF NOT EXISTS `nguoi_dung` (
  `nguoi_dung_id` int NOT NULL AUTO_INCREMENT,
  `phong_ban_id` int DEFAULT NULL,
  `ma_nhan_vien` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ho_ten` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `so_dien_thoai` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ten_dang_nhap` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mat_khau_ma_hoa` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `chuc_vu` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `chuc_vu_id` int DEFAULT NULL,
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOAT_DONG',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`nguoi_dung_id`),
  UNIQUE KEY `uk_nguoi_dung_email` (`email`),
  UNIQUE KEY `uk_nguoi_dung_ten_dn` (`ten_dang_nhap`),
  UNIQUE KEY `uk_nguoi_dung_ma_nv` (`ma_nhan_vien`),
  KEY `idx_nguoi_dung_phong_ban` (`phong_ban_id`),
  KEY `fk_nguoi_dung_chuc_vu` (`chuc_vu_id`)
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `nguoi_dung`
--

INSERT INTO `nguoi_dung` (`nguoi_dung_id`, `phong_ban_id`, `ma_nhan_vien`, `ho_ten`, `email`, `so_dien_thoai`, `ten_dang_nhap`, `mat_khau_ma_hoa`, `chuc_vu`, `chuc_vu_id`, `trang_thai`, `ngay_tao`, `ngay_cap_nhat`) VALUES
(1, 2, 'NV0001', 'Quản trị viên', 'admin@example.com', '0900000000', 'admin', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Quản trị hệ thống', 8, 'HOAT_DONG', '2026-10-31 02:30:49', '2026-11-28 02:51:26'),
(4, 2, 'NV_TEST_01', 'Nguyen Van Test Updated', 'test01@example.com', '0901234567', 'test01', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Chủ tịch UBND Phường', 1, 'HOAT_DONG', '2026-10-31 22:32:23', '2026-11-28 02:51:26'),
(5, 1, 'NV005', 'Nguyen Van Can Bo', 'canbo@example.com', '0900000005', 'canbo', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Trưởng phòng', 4, 'HOAT_DONG', '2026-10-31 23:32:25', '2026-11-28 02:51:26'),
(6, 2, 'NV_TK_001', 'Nguyễn Thị Lan', 'thuky01@example.com', NULL, 'thuky01', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Chuyên viên', 6, 'HOAT_DONG', '2026-11-04 00:31:24', '2026-11-28 02:51:26'),
(8, 2, 'NV_TP_002', 'Trần Văn Minh', 'truongphong02@example.com', NULL, 'truongphong02', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Trưởng phòng', 4, 'HOAT_DONG', '2026-11-04 00:43:27', '2026-11-28 02:51:26'),
(9, 3, 'MAU-TK-01', 'Lê Thu Hà', 'thuky_mau01@example.invalid', NULL, 'thuky_mau01', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Thư ký', 9, 'HOAT_DONG', '2026-11-12 15:48:01', '2026-11-28 02:51:26'),
(10, 2, 'MAU-TK-02', 'Phạm Mai Anh', 'thuky_mau02@example.invalid', NULL, 'thuky_mau02', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Thư ký', 9, 'HOAT_DONG', '2026-11-12 15:48:01', '2026-11-28 02:51:26'),
(11, 3, 'MAU-CB-01', 'Nguyễn Quốc Bảo', 'canbo_mau01@example.invalid', NULL, 'canbo_mau01', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Trưởng phòng', 4, 'HOAT_DONG', '2026-11-12 15:48:01', '2026-11-28 02:51:26'),
(12, 2, 'MAU-CB-02', 'Trần Ngọc Hân', 'canbo_mau02@example.invalid', NULL, 'canbo_mau02', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-12 15:48:01', '2026-11-28 02:51:26'),
(13, 3, 'MAU-TP-01', 'Võ Minh Đức', 'truongphong_mau01@example.invalid', NULL, 'truongphong_mau01', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Trưởng phòng Nội vụ', 4, 'HOAT_DONG', '2026-11-12 15:48:01', '2026-11-28 02:51:26'),
(14, 2, 'MAU-LD-01', 'Đặng Hoàng Nam', 'lanhdao_mau01@example.invalid', NULL, 'lanhdao_mau01', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Lãnh đạo', 1, 'HOAT_DONG', '2026-11-12 15:48:01', '2026-11-28 02:51:26'),
(15, 1, 'aa1', 'aaaa', 'aa@gmail.com', '0357410746', 'aaaa', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'chuyên viên', 6, 'HOAT_DONG', '2026-11-18 21:51:43', '2026-11-28 02:51:26'),
(16, 1, 'a02', 'luchithanh', 'luchithanh2004@gmail.com', '03574110746', 'luchithanh2004@gmail.com', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'chuyên viên', 6, 'HOAT_DONG', '2026-11-18 22:58:27', '2026-11-28 02:51:26'),
(17, 3, NULL, 'Cán bộ kiểm thử 01', 'bau_test_01@example.invalid', '', 'bau_test_01', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(18, 1, NULL, 'Cán bộ kiểm thử 02', 'bau_test_02@example.invalid', '', 'bau_test_02', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(19, 3, NULL, 'Cán bộ kiểm thử 03', 'bau_test_03@example.invalid', '', 'bau_test_03', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(20, 1, NULL, 'Cán bộ kiểm thử 04', 'bau_test_04@example.invalid', '', 'bau_test_04', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(21, 3, NULL, 'Cán bộ kiểm thử 05', 'bau_test_05@example.invalid', '', 'bau_test_05', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(22, 3, NULL, 'Cán bộ kiểm thử 06', 'bau_test_06@example.invalid', '', 'bau_test_06', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(23, 3, NULL, 'Cán bộ kiểm thử 07', 'bau_test_07@example.invalid', '', 'bau_test_07', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(24, 1, NULL, 'Cán bộ kiểm thử 08', 'bau_test_08@example.invalid', '', 'bau_test_08', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(25, 1, NULL, 'Cán bộ kiểm thử 09', 'bau_test_09@example.invalid', '', 'bau_test_09', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(26, 2, NULL, 'Cán bộ kiểm thử 10', 'bau_test_10@example.invalid', '', 'bau_test_10', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(27, 2, NULL, 'Cán bộ kiểm thử 11', 'bau_test_11@example.invalid', '', 'bau_test_11', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(28, NULL, NULL, 'Cán bộ kiểm thử 12', 'bau_test_12@example.invalid', NULL, 'bau_test_12', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(29, NULL, NULL, 'Cán bộ kiểm thử 13', 'bau_test_13@example.invalid', NULL, 'bau_test_13', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(30, NULL, NULL, 'Cán bộ kiểm thử 14', 'bau_test_14@example.invalid', NULL, 'bau_test_14', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(31, NULL, NULL, 'Cán bộ kiểm thử 15', 'bau_test_15@example.invalid', NULL, 'bau_test_15', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(32, NULL, NULL, 'Cán bộ kiểm thử 16', 'bau_test_16@example.invalid', NULL, 'bau_test_16', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(33, NULL, NULL, 'Cán bộ kiểm thử 17', 'bau_test_17@example.invalid', NULL, 'bau_test_17', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(34, NULL, NULL, 'Cán bộ kiểm thử 18', 'bau_test_18@example.invalid', NULL, 'bau_test_18', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(35, NULL, NULL, 'Cán bộ kiểm thử 19', 'bau_test_19@example.invalid', NULL, 'bau_test_19', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(36, NULL, NULL, 'Cán bộ kiểm thử 20', 'bau_test_20@example.invalid', NULL, 'bau_test_20', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'Cán bộ', 7, 'HOAT_DONG', '2026-11-22 22:41:37', '2026-11-28 02:51:26'),
(49, 2, '522014471', 'THƯ KÍ Văn Phòng', 'DH522014447@student.stu.edu.vn', '0357410746', 'thukyvanphong1', '$2a$10$bm7r1QnqjMk.egqjjdYaXOCRUPuuceHbdw4fDSKvt47gnhiW33XPy', 'THƯ KÍ VĂN PHÒNG', 9, 'HOAT_DONG', '2026-11-25 23:00:14', '2026-11-28 02:51:26');

-- --------------------------------------------------------

--
-- Table structure for table `nguoi_dung_vai_tro`
--

DROP TABLE IF EXISTS `nguoi_dung_vai_tro`;
CREATE TABLE IF NOT EXISTS `nguoi_dung_vai_tro` (
  `nguoi_dung_id` int NOT NULL,
  `vai_tro_id` int NOT NULL,
  PRIMARY KEY (`nguoi_dung_id`),
  KEY `idx_ndvt_vai_tro` (`vai_tro_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `nguoi_dung_vai_tro`
--

INSERT INTO `nguoi_dung_vai_tro` (`nguoi_dung_id`, `vai_tro_id`) VALUES
(1, 1),
(6, 2),
(9, 2),
(10, 2),
(49, 2),
(4, 3),
(14, 3),
(5, 4),
(8, 4),
(11, 4),
(12, 4),
(13, 4),
(15, 4),
(16, 4),
(17, 4),
(18, 4),
(19, 4),
(20, 4),
(21, 4),
(22, 4),
(23, 4),
(24, 4),
(25, 4),
(26, 4),
(27, 4),
(28, 4),
(29, 4),
(30, 4),
(31, 4),
(32, 4),
(33, 4),
(34, 4),
(35, 4),
(36, 4);

-- --------------------------------------------------------

--
-- Table structure for table `nhat_ky_he_thong`
--

DROP TABLE IF EXISTS `nhat_ky_he_thong`;
CREATE TABLE IF NOT EXISTS `nhat_ky_he_thong` (
  `nhat_ky_id` int NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` int DEFAULT NULL,
  `hanh_dong` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `doi_tuong` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `doi_tuong_id` int DEFAULT NULL,
  `dia_chi_ip` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `chi_tiet` json DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`nhat_ky_id`),
  KEY `idx_nhat_ky_nguoi_dung` (`nguoi_dung_id`),
  KEY `idx_nhat_ky_doi_tuong` (`doi_tuong`,`doi_tuong_id`),
  KEY `idx_nhat_ky_ngay_tao` (`ngay_tao`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `nhat_ky_he_thong`
--

INSERT INTO `nhat_ky_he_thong` (`nhat_ky_id`, `nguoi_dung_id`, `hanh_dong`, `doi_tuong`, `doi_tuong_id`, `dia_chi_ip`, `chi_tiet`, `ngay_tao`) VALUES
(1, 6, 'TRINH_DUYET', 'KE_HOACH_CUOC_HOP', 103, NULL, '{\"nguon\": \"DU_LIEU_MAU\"}', '2026-11-12 15:45:26');

-- --------------------------------------------------------

--
-- Table structure for table `nhom_ban_giao_chuc_danh`
--

DROP TABLE IF EXISTS `nhom_ban_giao_chuc_danh`;
CREATE TABLE IF NOT EXISTS `nhom_ban_giao_chuc_danh` (
  `vong_bau_id` int NOT NULL,
  `yeu_cau_id` int NOT NULL,
  `nguoi_ban_giao_id` int NOT NULL,
  `nguoi_nhan_id` int NOT NULL,
  `noi_dung` varchar(2000) DEFAULT NULL,
  `ngay_gui` datetime DEFAULT NULL,
  `ngay_nhan` datetime DEFAULT NULL,
  PRIMARY KEY (`vong_bau_id`),
  KEY `yeu_cau_id` (`yeu_cau_id`),
  KEY `nguoi_ban_giao_id` (`nguoi_ban_giao_id`),
  KEY `nguoi_nhan_id` (`nguoi_nhan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `nhom_ban_giao_chuc_danh`
--

INSERT INTO `nhom_ban_giao_chuc_danh` (`vong_bau_id`, `yeu_cau_id`, `nguoi_ban_giao_id`, `nguoi_nhan_id`, `noi_dung`, `ngay_gui`, `ngay_nhan`) VALUES
(22, 4, 11, 5, NULL, NULL, NULL),
(31, 5, 13, 10, 'oke bàn giao cho các bạn', '2026-11-30 02:47:06', '2026-11-30 02:47:13');

-- --------------------------------------------------------

--
-- Table structure for table `nhom_bau_lai`
--

DROP TABLE IF EXISTS `nhom_bau_lai`;
CREATE TABLE IF NOT EXISTS `nhom_bau_lai` (
  `yeu_cau_id` int NOT NULL AUTO_INCREMENT,
  `nhom_id` int NOT NULL,
  `nguoi_de_xuat_id` int NOT NULL,
  `ly_do` varchar(500) NOT NULL,
  `bau_to_truong` tinyint(1) NOT NULL,
  `bau_thu_ky` tinyint(1) NOT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'CHO_TIEP_NHAN',
  `gio_du_kien` datetime DEFAULT NULL,
  `ung_vien_to_truong` json DEFAULT NULL,
  `ung_vien_thu_ky` json DEFAULT NULL,
  `thu_ky_tiep_nhan_id` int DEFAULT NULL,
  `ngay_tiep_nhan` datetime DEFAULT NULL,
  `nguoi_duyet_id` int DEFAULT NULL,
  `ngay_duyet` datetime DEFAULT NULL,
  `phan_hoi` varchar(500) DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `cuoc_hop_id` int DEFAULT NULL,
  PRIMARY KEY (`yeu_cau_id`),
  KEY `idx_nhom_bau_lai` (`nhom_id`,`yeu_cau_id`),
  KEY `fk_nbl_de_xuat` (`nguoi_de_xuat_id`),
  KEY `fk_nbl_tiep_nhan` (`thu_ky_tiep_nhan_id`),
  KEY `fk_nbl_duyet` (`nguoi_duyet_id`),
  KEY `idx_nbl_cuoc_hop` (`cuoc_hop_id`)
) ;

--
-- Dumping data for table `nhom_bau_lai`
--

INSERT INTO `nhom_bau_lai` (`yeu_cau_id`, `nhom_id`, `nguoi_de_xuat_id`, `ly_do`, `bau_to_truong`, `bau_thu_ky`, `trang_thai`, `gio_du_kien`, `ung_vien_to_truong`, `ung_vien_thu_ky`, `thu_ky_tiep_nhan_id`, `ngay_tiep_nhan`, `nguoi_duyet_id`, `ngay_duyet`, `phan_hoi`, `ngay_tao`, `cuoc_hop_id`) VALUES
(1, 2, 11, 'thay đổi nhóm trưởng để làm việc chuyên nghiệp', 1, 0, 'DA_HUY', '2026-11-27 00:18:00', '[5]', '[]', 13, '2026-11-27 00:18:14', 11, '2026-11-27 00:18:35', 'bầu lại', '2026-11-27 00:17:37', NULL),
(2, 2, 11, 'ko', 1, 0, 'HOAN_TAT', '2026-11-27 00:19:00', '[5, 8]', '[]', 13, '2026-11-27 00:19:41', 11, '2026-11-27 00:19:48', NULL, '2026-11-27 00:19:39', NULL),
(3, 2, 11, 'ko đồng ý với trưởng nhóm hiện tại', 1, 0, 'HOAN_TAT', '2026-11-27 01:06:00', '[11, 5]', '[]', 13, '2026-11-27 01:06:56', 8, '2026-11-27 01:07:17', NULL, '2026-11-27 01:05:55', 141),
(4, 2, 11, 'aaaaaaaa', 1, 0, 'HOAN_TAT', '2026-11-27 01:52:00', '[5, 8]', '[]', 13, '2026-11-27 01:52:18', 11, '2026-11-27 01:52:30', NULL, '2026-11-27 01:52:02', 141),
(5, 2, 11, 'bầu lại thư kí', 0, 1, 'HOAN_TAT', '2026-11-30 02:18:00', '[]', '[11, 10, 8]', 13, '2026-11-30 02:18:25', 5, '2026-11-30 02:18:56', NULL, '2026-11-30 02:18:02', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `nhom_lien_phong`
--

DROP TABLE IF EXISTS `nhom_lien_phong`;
CREATE TABLE IF NOT EXISTS `nhom_lien_phong` (
  `nhom_id` int NOT NULL AUTO_INCREMENT,
  `ten_nhom` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `muc_dich` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phong_ban_chu_tri_id` int NOT NULL,
  `nguoi_lap_id` int NOT NULL,
  `cap_nhom` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'THUONG',
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHO_CU_NHAN_SU',
  `truong_nhom_id` int DEFAULT NULL,
  `thu_ky_nhom_id` int DEFAULT NULL,
  `nguoi_kich_hoat_id` int DEFAULT NULL,
  `ngay_kich_hoat` datetime DEFAULT NULL,
  `nguoi_dong_id` int DEFAULT NULL,
  `ngay_dong` datetime DEFAULT NULL,
  `ly_do_dong` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`nhom_id`),
  KEY `idx_nlp_trang_thai` (`trang_thai`,`nhom_id`),
  KEY `fk_nlp_phong_chu_tri` (`phong_ban_chu_tri_id`),
  KEY `fk_nlp_nguoi_lap` (`nguoi_lap_id`),
  KEY `fk_nlp_truong_nhom` (`truong_nhom_id`),
  KEY `fk_nlp_thu_ky` (`thu_ky_nhom_id`),
  KEY `fk_nlp_nguoi_kich_hoat` (`nguoi_kich_hoat_id`),
  KEY `fk_nlp_nguoi_dong` (`nguoi_dong_id`)
) ;

--
-- Dumping data for table `nhom_lien_phong`
--

INSERT INTO `nhom_lien_phong` (`nhom_id`, `ten_nhom`, `muc_dich`, `phong_ban_chu_tri_id`, `nguoi_lap_id`, `cap_nhom`, `trang_thai`, `truong_nhom_id`, `thu_ky_nhom_id`, `nguoi_kich_hoat_id`, `ngay_kich_hoat`, `nguoi_dong_id`, `ngay_dong`, `ly_do_dong`, `ngay_tao`) VALUES
(2, 'NHÓM LIÊN BAN', 'acc', 2, 4, 'CAP_CAO', 'HOAT_DONG', 5, 10, 4, '2026-11-25 23:43:04', NULL, NULL, NULL, '2026-11-25 23:41:02'),
(3, 'hihi lập nhóm nội bổ thử xem sao', 'test luồng nhóm nội bộ', 3, 11, 'CAP_CAO', 'HOAT_DONG', 11, 12, 4, '2026-11-26 23:23:40', NULL, NULL, NULL, '2026-11-26 23:21:57');

-- --------------------------------------------------------

--
-- Table structure for table `nhom_lien_phong_de_xuat`
--

DROP TABLE IF EXISTS `nhom_lien_phong_de_xuat`;
CREATE TABLE IF NOT EXISTS `nhom_lien_phong_de_xuat` (
  `cuoc_hop_id` int NOT NULL,
  `nhom_id` int NOT NULL,
  `nguoi_gui_id` int NOT NULL,
  `thanh_vien_khi_gui` json NOT NULL,
  `nguoi_duyet_id` int DEFAULT NULL,
  `cap_duyet` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ngay_gui` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `muc_dich_hop` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOP_THUONG',
  `thanh_vien_moi_them` json DEFAULT NULL,
  `email_khach_ngoai` json DEFAULT NULL,
  `to_truong_khi_gui_id` int DEFAULT NULL,
  PRIMARY KEY (`cuoc_hop_id`),
  KEY `idx_nlp_dx_nhom` (`nhom_id`,`cuoc_hop_id`),
  KEY `fk_nlp_dx_nguoi_gui` (`nguoi_gui_id`),
  KEY `fk_nlp_dx_nguoi_duyet` (`nguoi_duyet_id`)
) ;

--
-- Dumping data for table `nhom_lien_phong_de_xuat`
--

INSERT INTO `nhom_lien_phong_de_xuat` (`cuoc_hop_id`, `nhom_id`, `nguoi_gui_id`, `thanh_vien_khi_gui`, `nguoi_duyet_id`, `cap_duyet`, `ngay_gui`, `muc_dich_hop`, `thanh_vien_moi_them`, `email_khach_ngoai`, `to_truong_khi_gui_id`) VALUES
(139, 2, 11, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 4, 'LANH_DAO', '2026-11-25 23:51:56', 'LANH_DAO_CU', NULL, NULL, 11),
(141, 2, 11, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 11, 'TRUONG_NHOM', '2026-11-26 16:34:19', 'HOP_THUONG', '[]', '[]', 11),
(144, 2, 5, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 5, 'TRUONG_NHOM', '2026-11-28 02:37:04', 'HOP_THUONG', '[]', '[]', 5),
(145, 2, 5, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 4, 'LANH_DAO', '2026-11-28 02:41:11', 'HOP_THUONG', '[4]', '[\"thanhlu912@gmail.com\"]', 5),
(148, 2, 5, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 5, 'TRUONG_NHOM', '2026-11-30 02:21:22', 'HOP_THUONG', '[]', '[]', 5),
(149, 2, 5, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 5, 'TRUONG_NHOM', '2026-12-01 09:39:29', 'HOP_THUONG', '[]', '[]', 5),
(150, 2, 5, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 4, 'LANH_DAO', '2026-12-01 09:44:41', 'HOP_THUONG', '[]', '[\"dh52201447@student.stu.edu.vn\"]', 5),
(151, 2, 5, '[{\"hoTen\": \"Nguyen Van Can Bo\", \"phongBanId\": 1, \"nguoiDungId\": 5}, {\"hoTen\": \"Phạm Mai Anh\", \"phongBanId\": 2, \"nguoiDungId\": 10}, {\"hoTen\": \"Trần Văn Minh\", \"phongBanId\": 2, \"nguoiDungId\": 8}, {\"hoTen\": \"Nguyễn Quốc Bảo\", \"phongBanId\": 3, \"nguoiDungId\": 11}, {\"hoTen\": \"Võ Minh Đức\", \"phongBanId\": 3, \"nguoiDungId\": 13}]', 4, 'LANH_DAO', '2026-12-01 10:01:33', 'HOP_THUONG', '[]', '[\"dh52201447@student.stu.edu.vn\"]', 5);

-- --------------------------------------------------------

--
-- Table structure for table `nhom_lien_phong_doi_nguoi`
--

DROP TABLE IF EXISTS `nhom_lien_phong_doi_nguoi`;
CREATE TABLE IF NOT EXISTS `nhom_lien_phong_doi_nguoi` (
  `doi_nguoi_id` int NOT NULL AUTO_INCREMENT,
  `nhom_id` int NOT NULL,
  `phong_ban_id` int NOT NULL,
  `nguoi_cu_id` int DEFAULT NULL,
  `nguoi_moi_id` int DEFAULT NULL,
  `nguoi_yeu_cau_id` int NOT NULL,
  `ly_do` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHO_XU_LY',
  `nguoi_xu_ly_id` int DEFAULT NULL,
  `y_kien_xu_ly` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_xu_ly` datetime DEFAULT NULL,
  `truong_phong_xac_nhan_id` int DEFAULT NULL,
  PRIMARY KEY (`doi_nguoi_id`),
  KEY `idx_nlp_dn_trang_thai` (`nhom_id`,`trang_thai`,`doi_nguoi_id`),
  KEY `fk_nlp_dn_phong` (`nhom_id`,`phong_ban_id`),
  KEY `fk_nlp_dn_nguoi_cu` (`nguoi_cu_id`),
  KEY `fk_nlp_dn_nguoi_moi` (`nguoi_moi_id`),
  KEY `fk_nlp_dn_nguoi_yeu_cau` (`nguoi_yeu_cau_id`),
  KEY `fk_nlp_dn_nguoi_xu_ly` (`nguoi_xu_ly_id`),
  KEY `fk_nlp_dn_truong_phong_xac_nhan` (`truong_phong_xac_nhan_id`)
) ;

--
-- Dumping data for table `nhom_lien_phong_doi_nguoi`
--

INSERT INTO `nhom_lien_phong_doi_nguoi` (`doi_nguoi_id`, `nhom_id`, `phong_ban_id`, `nguoi_cu_id`, `nguoi_moi_id`, `nguoi_yeu_cau_id`, `ly_do`, `trang_thai`, `nguoi_xu_ly_id`, `y_kien_xu_ly`, `ngay_tao`, `ngay_xu_ly`, `truong_phong_xac_nhan_id`) VALUES
(3, 2, 3, NULL, 9, 11, 'a', 'DA_CAP_NHAT', 11, 'oke đồng ý', '2026-11-26 23:19:57', '2026-11-26 23:20:09', 11),
(4, 2, 3, NULL, 17, 11, 'đề xuất thêm aaa vào nhóm', 'DA_CAP_NHAT', 8, NULL, '2026-11-27 00:44:01', '2026-11-27 00:44:29', 11),
(5, 2, 3, 17, NULL, 11, 'ko càan nửa', 'DA_CAP_NHAT', 11, NULL, '2026-11-27 01:19:41', '2026-11-27 01:20:30', 11),
(6, 2, 3, 9, NULL, 11, '132456', 'DA_CAP_NHAT', 11, NULL, '2026-11-27 01:25:06', '2026-11-27 01:25:06', NULL),
(7, 2, 2, NULL, 26, 11, 'ff', 'DA_CAP_NHAT', 11, 'oke thiết lậo cập nhật vào nhóm', '2026-11-27 01:25:15', '2026-11-27 01:27:36', 8),
(8, 3, 2, NULL, 27, 11, 'cần số 11 test', 'DA_CAP_NHAT', 11, 'oke chốt', '2026-11-27 01:28:08', '2026-11-27 01:28:31', 8),
(9, 2, 2, 26, NULL, 11, 'ass', 'DA_CAP_NHAT', 11, NULL, '2026-11-27 01:51:15', '2026-11-27 01:51:15', NULL),
(10, 2, 3, NULL, 17, 11, 'a', 'TU_CHOI', 5, 'a', '2026-11-30 02:20:44', '2026-11-30 02:20:56', 11),
(11, 3, 2, 27, NULL, 11, 'a', 'DA_CAP_NHAT', 11, NULL, '2026-12-02 16:07:58', '2026-12-02 16:07:58', NULL),
(12, 3, 3, NULL, 17, 11, 'aaaaaaaa', 'DA_CAP_NHAT', 11, 'aaaaaaa', '2026-12-02 16:08:20', '2026-12-02 16:08:35', 11),
(13, 2, 1, NULL, 16, 5, 'aaaa s', 'DA_CAP_NHAT', 5, NULL, '2026-12-02 16:23:32', '2026-12-02 16:23:37', 5);

-- --------------------------------------------------------

--
-- Table structure for table `nhom_lien_phong_phong_ban`
--

DROP TABLE IF EXISTS `nhom_lien_phong_phong_ban`;
CREATE TABLE IF NOT EXISTS `nhom_lien_phong_phong_ban` (
  `nhom_id` int NOT NULL,
  `phong_ban_id` int NOT NULL,
  `nguoi_cu_id` int DEFAULT NULL,
  `ngay_cu` datetime DEFAULT NULL,
  PRIMARY KEY (`nhom_id`,`phong_ban_id`),
  KEY `idx_nlp_pb_phong` (`phong_ban_id`,`nhom_id`),
  KEY `fk_nlp_pb_nguoi_cu` (`nguoi_cu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `nhom_lien_phong_phong_ban`
--

INSERT INTO `nhom_lien_phong_phong_ban` (`nhom_id`, `phong_ban_id`, `nguoi_cu_id`, `ngay_cu`) VALUES
(2, 1, 5, '2026-11-25 23:42:23'),
(2, 2, 8, '2026-11-25 23:41:52'),
(2, 3, 11, '2026-11-25 23:41:28'),
(3, 2, 8, '2026-11-26 23:23:04'),
(3, 3, 11, '2026-11-26 23:22:09');

-- --------------------------------------------------------

--
-- Table structure for table `nhom_lien_phong_thanh_vien`
--

DROP TABLE IF EXISTS `nhom_lien_phong_thanh_vien`;
CREATE TABLE IF NOT EXISTS `nhom_lien_phong_thanh_vien` (
  `nhom_id` int NOT NULL,
  `nguoi_dung_id` int NOT NULL,
  `phong_ban_id` int NOT NULL,
  `ngay_tham_gia` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`nhom_id`,`nguoi_dung_id`),
  KEY `idx_nlp_tv_phong` (`nhom_id`,`phong_ban_id`),
  KEY `idx_nlp_tv_nguoi` (`nguoi_dung_id`,`nhom_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `nhom_lien_phong_thanh_vien`
--

INSERT INTO `nhom_lien_phong_thanh_vien` (`nhom_id`, `nguoi_dung_id`, `phong_ban_id`, `ngay_tham_gia`) VALUES
(2, 5, 1, '2026-11-25 23:42:23'),
(2, 8, 2, '2026-11-25 23:41:52'),
(2, 10, 2, '2026-11-25 23:41:52'),
(2, 11, 3, '2026-11-25 23:41:28'),
(2, 13, 3, '2026-11-25 23:41:28'),
(2, 16, 1, '2026-12-02 16:23:37'),
(3, 8, 2, '2026-11-26 23:23:04'),
(3, 9, 3, '2026-11-26 23:22:09'),
(3, 11, 3, '2026-11-26 23:22:09'),
(3, 12, 2, '2026-11-26 23:23:04'),
(3, 13, 3, '2026-11-26 23:22:09'),
(3, 17, 3, '2026-12-02 16:08:35');

-- --------------------------------------------------------

--
-- Table structure for table `noi_dung_loi_moi_khach`
--

DROP TABLE IF EXISTS `noi_dung_loi_moi_khach`;
CREATE TABLE IF NOT EXISTS `noi_dung_loi_moi_khach` (
  `khach_moi_cuoc_hop_id` int NOT NULL,
  `tieu_de` varchar(255) NOT NULL,
  `noi_dung` text NOT NULL,
  `ten_tep` varchar(255) DEFAULT NULL,
  `kieu_tep` varchar(120) DEFAULT NULL,
  `noi_dung_tep` mediumblob,
  PRIMARY KEY (`khach_moi_cuoc_hop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `noi_dung_loi_moi_khach`
--

INSERT INTO `noi_dung_loi_moi_khach` (`khach_moi_cuoc_hop_id`, `tieu_de`, `noi_dung`, `ten_tep`, `kieu_tep`, `noi_dung_tep`) VALUES
(11, 'Thư mời họp – Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL),
(12, 'Thư mời họp – Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL),
(13, 'Thư mời họp – Họp triển khai kế hoạch', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL),
(14, 'Thư mời họp – họpp test lịch', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL),
(15, 'Thư mời họp – aaa hihi', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL),
(16, 'Thư mời họp – test đề xuất', 'Trân trọng kính mời bạn tham dự cuộc họp.', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 0x504b030414000000080000002100ffc72197280100009f030000130000005b436f6e74656e745f54797065735d2e786d6cad93cb4e03310c457f25ca16cda4b0400875da058f2574513e20249e69446247765aa67f8fa62db340d082e8dabef71c59f274dea7a836c012081b7d594fb40274e403768d7e593e56375a49b1e86d2484466f41f47c365d6e3388ea534469f4aa947c6b8cb815242b3565c03ec59638d922357167b2756fb6037335995c1b4758004b55860e3d9bde436bd7b1a887be00ee3d18a26875b75f1c588db639c7e06c09846683fe0ba53a106a86b8db9155c872d1a7a8cdb78461f233e0907bde0073f0a01696cb934dd068e3c92d98b218470cf5f19a239e43baca4c19b804184d8f126dce7f0752db06079edc3a01961a861378f0bf64bf137b3386ff0b1fda32930391805d8af5384936e0490f29db08727e8b7def493caed32b70c0eefc0663f5a784d93dd8ec03504b0304140000000800000021009141ba90e30000004c0200000b0000005f72656c732f2e72656c73add2c14a03311006e0570973efceb6828834ed4584de44d6071892d96d30c9844cd4eddb8ba068a5961ebc0e3fff7c0cb3dece299a57ae1a245b58763d18ce4e7cc89385a7e17e7103461b654f51325b38b0c276b37ee4482d48d67d286ae614b35ad8b7566e11d5ed3991765238cf298e521335eda44e58c83dd3c4b8eafb6bac3f3be0b8d3ecbc85baf34b30c3a1f025dd328ec1f19db897c4b99d58f12b0166a03a71b3f026d5a3ff1c77738a80a735abffd4f0dc387bf68b52a5706d81f59be4c53d54298a54ca39d1d5e5a2bf6f8f891b796a844e2a9ff77c24be4078f4059b77504b030414000000080000002100f259318a49010000eb01000011000000646f6350726f70732f636f72652e786d6c6d91c16ac2301cc65f25e4dea675a222b56e38a63227c214760dc95f0d6b939044dbdd3ced2cec05f60083dde7d1e17bf44d46bbd139d8f1e3fffb7e247c513f4f13b4056385923d1cfa01462099e242ae7a7831bff13a18594725a78992d0c34f60713f8e98ee326560669406e3045894a789b45da67b78ed9cee1262d91a526a7da541e669b25426a5cefacaac88a6ec91ae803482a04552709453474929f4746dc43f4ace6aa5de98a4127046208114a4b324f443f2cb3a30a9fdb7e0ca4b4de656d45496657e7651718d2008c9c3dde4be7abc2764f97706388e38eb3ae112883ff7c5618706a7f7d3eb7488bed3fcb81ba3dbd1f1e50a4d16c5c7db14cd8bc37e8ea6c3d1b8383ccf2252d74b1107cb8cd04e28190f12bae180ae15b3482a0e246cc2b2cddbdc6b743aadcb26e28ae55ed6ae14e7c57203035b512e173723721eabf477a0f80b504b030414000000080000002100399f084fa6000000e700000010000000646f6350726f70732f6170702e786d6c4d8ecd0a422110465f45dc77b51611e135a268dda2da8bce2d4167c4b1b8bd7d54f4b3fdcec7e198d59893b841e548d8cb69a7a500f414229e7b793cec260b29b8390c2e11422fefc07265cdbe5281da22b0187342eee5a5b5b2548afd05b2e38e0ae098d34035bbc61dd5b3a261881eb6e4af19b0a999d6730563030c1026e52b94d6ac4b49d1bb1609ed26b96b00b125cf46fd83e7ebf40eb7b34e6bad5ffc3319f56bb40f504b030414000000080000002100607527d6b6420000b6e0010011000000776f72642f646f63756d656e742e786d6ced7ded6f1be795efbff2c09f24604afa2d4e226ebab095d6d2c656ed9876d38f14c590039143861ccad6fde434d804ddd4d8b8d9ded6370d6259cd759dc4d749d52008896c3e8ce1ff63f2975c9c739e977386339448d1d4686b14482d8a229f39cf79fd9db77ff9d75bada6daaa757b7e3b78edc4a9c2c913aa1654db1b7e507fedc4f5f22f7ff6ca09d50b2bc146a5d90e6aaf9dd8aef54efcebcfffe5e6d246bbda6fd58250dd6a3583ded2cdd74e34c2b0b3542cf6aa8d5aabd22bb43bb5e056abf976bbdbaa84bd42bb5b2fde6c77373add76b5d6ebf941bdd52c9e3e79f25cb155f18313fa63ba07f998f6db6ffbd5daebfa00f421dd5ab312faeda0d7f03b3df369373b07f9b88d6ee5263b8e3ce4ebf44bf38995293e903f5fc7af4ef1091dbf1af6bbb51340f7f5f6c636fc7f07ff73a58bff772ddc6ed6d4cda5ad4af3b5132bb50a5cdfa913c59fff4bd1be07ff83b7b5d4eb54aab5d74e74bab55eadbb553bf1f3a71fc5c3db6af9d99367f7d72e2afaa91cdd5e556fac441f9f5797aec783afd654391e7e54566b175756e3e1fb57e0a343fc822e7d8d3c54e28bbbf4ef753a92fe29e3342bf1f07d555e89871fad5d5457afc783076bea52f4a9ba11dd562bf1f07fabf29bf1f0011ce7bfd4f24a3cfcdbb25abe1e0fffbc0cbffdfd15555e89fe6beda2babcbab6a296577ea5969fdd5757af9f5f532bd16d7c29bab3b632d5f1fd831c7f2d1edef3d5463fa8abb0110fbfa9aa861f0f3f08d44fb73f566b75fca1a3b6e2e1e72aa83ffb3a1e7eeaab8de8fba08e6fb8d2881e04ea9dfe763c7c97fee4821f0fdfebe34b831f437ce90dfcd73bfd78b0ab36e2e1376ad38f073f06cfef99ae34fce88b40adc783dd409d2e9c540bf4cf463cdceda8a0110f3e0f3db51e0fffa87af0e01d7c8a463cfc40ad8be32fee73c60c5e3e7d705e5e2da872f41f6b8c8b9f1fa7be153dd8c60b08eaf4b070e177833a5d4da09ad10f6a2bba0fbffb930abbf170578540a36a231e3eaaaa6a3f1edeabc26fef7454d888fe11d455cb0f1aaada68abeab31df54ebf12a846741f5f8a1e078de74f3d205f3c04f941910199bb1c0fffbaaccaabd17f5c9f9aaa6314cfbb2a8ceefbea16a3652b1ede0bd5cdda7acf0f6b9c7abd78785735a2bd0af0930abbd15741439014a8cd882f29dc6d07f574ba164075a45edfadfe36707eaf1f0fef866abda2ea7ec5574fefb6e3c14ea0c22e08f027554f7f387c7dafd217dfbba49af1e071476dc6831f5503feaedaf0d4d3bbf0e4b7fa2039f8679d46f485da00b9ff2054cd78f821bcab85dac1aa89b05169218d3c7ec44e23fa3b31e09d0e7e54d8ada0f201a51082547ee8a96aa31f0f1e81080f3f2482374111f53d556ff828c18f031558d5e52971bf53c806bf15a903d23e39e343c473ae3b1de4c135b45580cab445ca346cd4da48e45035fbf838480b787523fad65721ea4824fc3da9990bea4a231e3c0cf8972189823addfe7aa5adeaf1f0e31610f963d57bb6a389eea99058b00bec5057bd78f06da07ad17df8d5462568c00d7e5e4ddcc57ab4d3864ffa4f78173c4f1b59b9d88b878f2b48b327153c3cb10170fd63facf463cfc3ca81766267b1f060dd540160eea70fb7ff4e13c8f43558d870f2b9a499114f8f84b13ea9f4b7e2fbc52e956eadd4aa7014ae8e652d06f69bbd3dc6a9af79db4bf5bdd30af19a5a5ffe0105afa5aabd20dd5b56aa3b6d16ffa415d3ec5782271e5d369443ba131e6b7c0cc212f91f80a79d6f78612e949f9ec34a2efc96c168e2531cff7c376ab12fa5575be0afeb62a772bd5cd49a9eaa4528830a84e225335da736a0f24e2c33ec8c84eb561fec24319fed4570d103dcf8a60d888767cbc126d4ae3e1a3fd45269fc44eb87eda8071db3219d1fb4033b045d10fda6544426fc2d7b454af0dfc6d5c4fb43575bfe2a17d25fedd252b665c4fb29dea56b44386b7f9ecebbeaaa22b6bf5243fedf1bc8415a701ceafaa85563cfc4c75e3e1bda0be38ad26b905ba1cac8c33b882502541e6f3ab2a8c073b6dd5ada84e231eec82ff01a2b15b653212ede1e53e6ad91bd4d71a762b60fee3e1ef02322595517fc3f8316ab3e1734b63ae1844ed51b5309dfb79e6e0eee7e9c2a902f89b6032fde88bbee1bd77fad14e3847ee3933967b0e110d84287e61176e7c231e3ed15e98b87d2fd5e1e356c44b3814c29f93ce16fcec4237b878ae710b79a7e9b2765b933e3fbad49e60626f241070564668ad23d248533dffca01dc0f132c0817a4d378f6f533b087d10e3afd7781728f8dcdacfb95a0381237d4fd78b0db02a66bab10943abcfba1aa42609a7b4a5db3a1e11690a80a2cf2f9b6b37449c148b1a63aeeaca29b81dec3ba8dd6a28126f85d5f85a87cc179dfa4a07d3d1efea7eaa048a29b021610088ac695b19eb0a4dde85bd5854821f7a42d3f7d2fa8ab4d303d2ac07fd7fd68a7a57ac090d22b4b405e221c73de9dc63adee957a4db96f4e9202c7d5235170a14c5d0a91aedb4734fb4a71fa1305178c7553d3206292922a635e661b7bfadaa682134c36d557c20f0df2d0782fddf69a92d30f8404222cd3c0cf3e902823f8cfdb9a33093885460300cd784a706970063042da369280e450dc07aeff68dbd5caf04c5a7779fed04f0d71f16d405f8744b5770c0c0d705e358d731eea1918ff31b2d3f500bdaea83f2fe506d81115ef454b9f1ec6bb519fde0a94bd16ed0008d029e1df0c4b2d6d4f726702a0baa8c5a2c8c875f269499974497b587387ccf315c1dbe326c445fb4184524420de71581d84334c1ecd3013f12d04c9af762e59628c1de04c7321e6b42430358f61df371a56ee17e4c09e4e3c1b66a46f7dd93a0f94fa14c918b8ed5e104625bc70a3ea909609d4fded5261c6637505d38fec42a7b1a2076b5a0d6e2e19f57d5ebd7d72e623ee4eb6585b997e9c1ed4c78df681588e0c0f386c070a79a60862a62a04d70a81c33855db8b4406d362abe67638e06a806c245a29da08106435bdccd463ffa07bc1fbcb54db4d86420f079d3532704be017f6daba011edb584fa03cbf2fc55e019884dde0023d826cba7a3a807810aa3c7d586da8680a51a0f1ef6677229fcab32d0ee83c2db258ad1c17d01c40f88ae361b4fdf03e147d942e537f80e5239cfbe361e8cf12b4924fa32cac0cf10fe8cd00109e7cb7e06f3aa8c211c3c1ee73514d45bfce8e8960640748fd15bd853f18b4ec34ffc1249896e85646eba4d23072236432c542b12a35de6c16fa70baaacd511260f0c2dbbd180bc21b8ec1ee011ecb833e13df1b5229645a5da8afea11ac88d6f77db41580b363cb55ea96ed6828dcc73010fbaf818b50be04370b11fabebbd9a5aaef46a1ea28a5b7eb8eda96bb577fab5a05ac34ffcc59baf17d465fbb5a835f81d495b67a3e5f54ae01d596c2d2f0f13161bc4e0dd5aafd30e7afe568de1c1f0479ff8aa15ed6c8342094840f861d406203f083dcd83fdce405ec4e671b3b26a94a7009f95f4c54cf86fb9d106ca3c8250811c260d812177e1b761ca2a9441afbc69b048e478f0bc168b80e107d49220f70f03ce11c466047bb1070d1a4eb100cb14f9f52492880e7e4b89d6b5521965466355183f024fa1aa0616a8c22d34e8b130668f87bb3e285a11f0878dca36c2813fe2874298058cca2546ebda6ab45790bea833ed23e8ca97a84beffac6334b68600b3096a4cea8c7c3c7f088142be3c9e1d278646c11510a9b117ba86c23cdfe08e207a707b3360fbe3f2bf83e5b37907c3af53013cebfcab0422258e8078943f4c8f80373564633900ebc65b464a7e6c1949064b4fda87eaa64ad3da68ce0dff7c1abf80affed57bbc47fcd7605f9dea0542c9b3c2635ca32a0a3226d79012c488b9ef5d90e69d98272aa81692440ae3edfa674b94ebcf610969072c52e0b1c53d0b19bd1df5a999142c94626b76aadc45feb104ae44ef0736cfc213d0afb17d578f079671e7cfc92e0e3a4a962e988f3b38922181758ad9d5a5c90d0d33d5d4b41fe2e5e96fe77f2ccda051e97f4e03aaba0965d98822e3a19daf3575621a902ca057eb1d7428730e427dc688f84cf7870b83ba3fdaceaa503068d684778c14efe40b33eec9b6805146660b9bc20aab9ceaf9226552d2ce140167537557284d589a0f1399e83124ae67ff82358aec50042dfa44c0aa9650e66215d2d9ee542431546df6f6b41731658878884d8c0b37c6082a9a952e4d348c9b9849448072f233ded423f4dcec90468fa1c7061928c23174834ed8cc113504b3d1e3c4188ec133f219d161041158dec2c5c8d26fa17c07b77d0a172779bf80aa019d3cca90090493a17d4daa86704f2fad0bed5b929e45ef073e858981f06d2b609b72435ed9d640044a2314cfd517f91c1f90dd0d84471465f8cd93e518d203f14500493920a1bd1a0ea25422c1e5563c59bf94ad481f1f03b78d80f84d51257428a6d9cf08339bb153d0a3d21d736872fd265d9f97cb5506de8baaa1039ccd7b9dbb7160bcf4f20d65245725ac110c80aca88a829039f5724319ede8d7639d14c259a21367a573a298229b9c177a1c86a8cfa3bc91408af5323ea8b1c12874a4a2645c212268f0313668a4781143a3f8133670e9be59cf71c6f50d4384f74713cc5be2e917c6d9408294408fe60687b0954c39f7cf741d251e3f6d2146e71e5c4712bb2dce26ec51538dcddafb43d558dfe1e189f4058e3a40fc16554b20209e318499f87057d19fc2c84d0eba0c7c683c033f1347fa9512711edbc59ab54c37fbbe69028fecb6b9dae1fd4d585763bcc44a8d4e5ed6b572f15d41bfcf868f09afd78f83186f0e8e3e05550f581e36308900d7389db4c8012e3500151ee2a80a714d6184968cb92070945dd40cb9e346eec3029655f09eb597c7a37da83e04db36c50070059dac42682c8146a61428e558811e291950e7764ef4a64cff8ced1fdb6e742c326c8ace74eed32a7eecb754607145fc22043a681106d1614ac7a2259a1bfb76bb013aadc611e542b1e7cd9d746186b95e06125d06edcea92560d4ed3a668f4105c0c342f5c7ee69069ba01f2fbeeb2bab212fd760d6ce3fba6ad66ede96fd72ea61e205c6feaffd39a7ebd298e51aeac376b17bbfe06a5d3c3f5e6afd54d68123b7942dd5c0ab73bb5d74e54fa61dbfefa5265bbdd0fedefdef66fd5dcdf5e6ab7376d82feec79fc8cb7fd6e2f7cb37df3b513a7e0c76645ffe47eb9dc6ef65b817e057e2f5e08da2b172ac186fde906fd64baa6f893c173c03feb5d7f63b90da502375f3b71e6d5b3f8dec4cb2f9d3df58afb08f397217d94318beb4db8a65a57bfcfbc5ca5ff9a9f7ecdbec81266e35685beb5d7b0f509d566add285b754dbcd76571316a9d06cbe76e297a7e17fe64cfad327cf109a1029851df073c73c01d2e4a89f80e51645f54566638d7e2abc207687135cd2214e5be639e783449b53ddc1210ef8f423660a8bda30120c5fe2566c5c62c6b85ca58c0a64a7d4c7016bcc5814f2768d0ccde56e400eeeaf8cce0acf9e502cf118abe04cfdad97953ae1e53913a5514a63629f919e178b91e5ed5e932d2539b850e63e691242274f50ec62c2c893e5a322c39f928512b5a1259964db6c800eadfbf1f0538384ea77b3ac130aacc63e05ba870e0e44567d628edc5ded15eebb934b6df35639b86611c84e979bcb48c7b9720f9b781b9bfd3e5031f9515f65a23192e5c1727097cc3a98764299da839245acdb1e2d4ac84cad699926e46934d3c6d5ab6b3d6409b6bc5de24596da93490dabad72709597d0a8a5c1db16f4d1c9490ee6304bc9b0e32dc0e231befc2e74986c5a52b3904bb735a5a525073754c67c59138b4fc999a6f24e0fc0f0225400fb60e15c919376438537dbe17310b4a2952e0c5398259d55e179e3d10ccbd1dde1f459a8795ee724a72c4f99e52a25b25c3c9b3206084bb483505a9d7bbc89af5fa0a25548871637a3c7c16229019f259b314bd9b920cf25824afb26714a50cedc525500ecaaf1f0110e98105596795324171210383f6c0e94c9452c2b8d06223c22dec9a85ff0f4555b972dcb3f934d6dee3a215df544534424e0c13d7ff6b54456138c974c5a219aca4f97bbfbcf6c33cfc1e5970f90272c25d28289ac5d4a5e10877d3c22ecf89eabc34fc6cb2c39e8890e775d20c36d51a30d255b149ce7ee862fb88e10f4cc754e3efa220f37ec4e931cd223eb578a82e025919ca73c4a42144bc98c2076752103145d86b62478815f239dc035348df4c8f0fc73eeee7c4c2b7d0e6edd158bb1dab86a0314f17b58e702a378a23ddf5cc5169853addc5d1599e7eac284233252c906a9270da9c856a6f4be2d59bb45ee6a7a5e78ff6ba7e4c4ac1349370aeaeaf5dfa8f29bd1efd756ec9c38483dfed5cc94822ea6dfceb173f3ec54edaeb2e4fc4015e6cf15333d40e979de693a41653ca5b0532bd53d815aa5c18bba998f77552487f3e09f3110b3388a5e06d61ba79ab37d520cf9e45e63360cee9a9837a6abe6389c286b67339a02523147aca2860079a39d823f9a3bd27e6eee4978add2c742580bddd867966d0d0eb2314d1ddc2fb790bbb6db96718bbc5a5d77c1999a765195ce7083aca2fddcd3b26c2a8b2d5a929cbae0a5f517dbb71b6e660da75306f96a4186f5fbd4a266c6fd8bcc42a7d866746a12472266d28d901a15241d7834e3c0a6bcc9d19b4badf34f69b063b715762b6d9b5e60d3394626f76556ce272b20d30a8925ae923af92379bda2fd38a5599ea26c8c9c4501c1f95551a12f6d0dd63cd9a27e682a271f90a104b9bf78a8564e32f4732b5e2e1da86e795c59a4370dd8751c4c388f2116d0424c00f92c6619fd640069f99d4072822cad53c07139e269261f583cb781b95d6109b14a5b1854e169e4fe3ad0d141af717c25b8d586499a8a168711f44877eed8aac18c5a72aadde66080c70b0f5dbd622249a60b42734f665b913d0ef10243d211b85751e0dc4217f1da785e874c2c9a551d6f923f7a4ac0410a16724547e1b7bb7a609459a99f2508cd882eb394027f1af5ee650dbc9d019eb80bc4b00f5adb33635c0226a9083402a65a53b5ebd5ebbf8987b7d75479e517bf0290e28bb58beac6f9550031fef01c5b58f45c61e23013c803234f3451d2a8144168d7bed0f02b89c2393eedc8f5b69afae6941142190379b8e4601783d654ba1f017d245b253e0266a55a185777ce870c8dcc164ab4a40bd6a3f8ddf03bfc446800f45be177b830ab150feff8c9b38173a19f905a2843647c5449a3f340cca095e7df61710e06cfd0502918fe7f7564ae946080e7b704807abb204285e12d9aa796e0365cc8b6431319ee2546608ac606a64c0d3ae326a525ee24d18ca3f172d3dca2a9a2419f96614e6467b8ff4c74830724620ccc3cb5fb4bd368773e1f80d5082f915fe125d4388e572a62484a9396f8df9438cead33524dece26ba1e585817f8f7487036b93ab042418c7895420acc4766c7cd2929c1243ae2aa0021e4fb00079a03bc3e9363e98c1d64d1d6246c5511246d4546bb15aa2b970f657639be93cde49c725db1568b33aeea3813b0e4b2436c85f5b31408f97cc7c38693247e1fbc46cf28c44af673e4e3365b25ed1fe3ea50ad379ab6cb226a9431d541c27728feeb3e0e34b4097d5a33d433f66988b8cfd9668ac61521f0675f272586b60490ebcb10e898ea75a886f6f91239c9548cf1525cbac0590f43844a4c218733fdc4dfbc5b171a0eeee985aa69489e5d87877ace8f156ad251aef86dfa3321f3c0e8b76ba383c38902d6b5c4bc9f81821e076d10fda41949332a25dee99bae94502351088b4f636abf8f5da0901df994366d9184fee296fdc6e74dd843a42579c9cb7f47924403e6e66702afc1d9f712b3a2c55370e02a161d761dde0ec3f0f1f1d87f591859cbb0b6e126c1ddd01c067e2527e892dff41c546ccf970b43b03d4a0e0519825f0ef81ea564421ac9d07219b8e255c9f319ce1f972eab9e920beb1997edb1a45781bbecf3b50ce3f91e74fb807b9caeb4f45b86b625704cb8a64e4f811b7afb5d2d6e5949279e2c4483b3ea24887224780204f45a58b08bb4bf66ab44578aae77e685725e0001bd91a6d4c46a6871849cc3d11b2b3ea3c4fce73e3459634979e5cf688378df95a18e168c2b2e99510b4000d9e74d42d6486d15931190d168916dad451759418d710ca5115119c9bdd5a2f1a1b975d08b0c092ac8b64a404de2d06703ad43119c6f29a81b48a7fa6ed4b59ebe6c48288054c8bb2845bb45bac3620b9ccdfb69856d73d6121f73ef8b1cd3372e7366bd80cfaa2f43e52e0c90d44e219039326bf1348358ebfa0047c32a71ccd37353b9d2677750ea6848310235ee140c5ffe4f067d63894c6f70bf07987c7c5cc190d9f48938e4e1034b3724cfc933931292b2883e2fa5256da546405e44a911ce446a7330de96a456691b5e9c34cf53a3092b37da6f8824d6bb71171d213c93d3160dee4efb45764cbc46ced2697a104742da3f8cc915b54fda9df9a9aac3afc9cadb913cdad78e0a92c11942f11ebc8e8af2d468eda720443f8f4616992d02621c470601b3e62a6a1089c0b6387310f34fff4da1959ec3af7f05d8fdfa2b21d526632cf395a17c916308d4c634f5d97695c17aa8be41adab4c3ea8d1a09c8492eca9d2397bf3c2dd667ea06d343799bc8115645277b8a2ea38e5d38d3cc57a0da5d6bf48f05c9e43801370822a3432131129db7379bba4d3ea69ec7ff228a4f307dee49b5ecc4300dc6e562941a578819ca23f564e89ab00a54a4fac89aebfc1069c2899fa9b9f764731c64aa710cdf1ef017911508b89d56510dd5b429742e5a9b847f684d12442d59d307e5dd8c29ab84efccae2c2db1b63f110d99ff7ed3d2b10fc32f5871607e2ef720f7c87da6b4b230ed36d88ab062620e0d5c08cf44e9d9d28918c8ed109ab6626cee54ba38ba9b5e171110c4a789c5592e7d4eac1ccf058eec24c18e27e738eb0409d4e8e49e82078877887f981c116ea6db2c463b6a6751ea8885e55822937b0acaaca708fd122dc4990b9284bf9f40ba72fffcae9957800659e94601332c88ba3113897823e564e8046595cf73e3b3983e791e9223068ec5f0e9a8cae25f3e44765754ddf14277b1ff92d79df13a0d918f4f46de3474d9764cf1a595b238691e41e2d942c686ce7944882ec72165954d717745695ed6f0012fd5da8ce4187211febd32add2d31e05af1ee22dc37b1c15d3c6c2804538e2d6e21aae00101cb6592df2993f4dd2e68db99085bcb778f8b12f163cbb77924c0af5e5ea82f2fff4b556623954d5642334b83eba17ca017eb07fce81561a983aa2c4d9f8c79f6c818666062717c9384cb64f8ef64b8e349bc1b6222c3376adf32196618f89764c0400458d627b0b11ba65af672472c3e1a288f6ea09297c435e4b40fc6c5bea48270fd414fd89b501e8fd0dd19e5e326d9e9fdc266c5b84888ff6456446b1f9618accd1cd185e5b139ad8cd5c4c594a986cde3338871d26ca0448ab16befb55a3f04780f34cad3468fd71e6f60e62044a2a88898ebc882351b3204219447b20b270cb788b5b888d914ff5a49a7b3241bb744776de8658c328c6526976704cc6632cd32e8d9b433e449785f274a44658d781edddc93d595cec2aac6ba2de009988eae47422d30023450b98a0d8091ec402beccdebbb947a6af1c226e705be240c110742e1bcb24c1361bd14e3575114a72ecc668ed6d2a94675098c4664793b94a4b131c27bf2f2500e60035421929e8a9973407bcadd9d58327c3def4bd33c65cde4be460aa94db8f87ef6150e5aa78a912ac67f4071963fc406c1e05082dcb1b670f378f96d2d582ba7c5e95df8c075fad257a499f7e140f6fabb7aec783bf96534ff26279cae9575e79356579caa9975e4a7df9ecabafa4bd7ceea593692fbf7ceeec6c37b0e0698f7a7f09dfb239c5b03c24ed513f038235d31c1e18e0a80f3fa6ba7fdff303a71ef5f9f72971d8f71940ac8efa19c62170134db64c15e9431c2ca32dd7edb8e19b6f6625be87616674c2a75f27942a9187380f3985b312ad2339489a7c3cc7831c399fbbae5801e8ef338be09f9dd1015bd0ce33f612e780e5dfaab55ef0fb748d61396070365399e7d272c0eacbd15e0eb89bc7c1ee1673c0f0881369c5e46a960017ca9bd2bf661bd0ac10883a3e8dc9e4401834b6140036a421a58c412f2fe44393ec378946c3e2216ef3b9b840b6e439daeba871e1d7d108872889e3c9e7fc8883a8f2cf01e397455b536e6c04ad76604d1db91181bcf1fcd38f7058544ac33a22be39f3905263961c8801721dc2d92ecf950361789dc4b2e85a4c722007235d0a7913096af1cfea5ecf8114e4d416e42d48e0659b39e0fbd15a9dbc313eee552c26b3a8393301d4322aaa5844c3224b6de6402630321409535e8a9d0371c103da1c6c0ec4846a2e5c95992ce23b3291997877657124681d37d3220782353d5cfe3fd68e2cb8628ac5dc44103883127614721578305b972319b9ecb6b014d3da025f088488d11c5c67c724d4da87f6709eafc8a4776fe647908e859c5c1cb3fde6858cf00a565bac3ea64e3d0742f2fc0e3aeb78e59007cd9110bd35a65f3c7f3245110e5ba3cb67f4e6c33f530b9931cd623e0c510e04a83cb6b725d9c2726c04297d4a9ceef7a9475fa98544a04355cab060f54598f3428ca614a3e32628079a41920363939ba83f3765832f328813a3c616edca9880f982cff39b25d9b716636efe923b139b85607b4f8f4ced4f3a3f49b4b0e586f373972d7c5139f23fa29e1657d18e0cc9b2eb225ef0ffbe6e06eb76cc876128b22ef81c9885bc673db20899392f804bca0bf9d8b7f7bec8d1ba1c48883d580e64632d73aa45dec4e1adacd17c2fa46122a62b1eb6f5e13904129983f3d031c84f11fa05b63ace4232b91394cc698f39b0158e82394b49e4bdc28a0d26cf5d61fa72b4a30270428b29435b7030521e65846dc4749b0473d6b16a7d7c8d0960f63407e2322b48e0b9346c1ffe5847532d02ffb7de9cd9f8d0abfd6d458d794beaa7db7f598ef67ebafd290e2d3785ae664c6803cd2e8e41cc18a8433b767ebafd1759ed693e90e6f3e00c66b6506474b82653623cfd2bd4067e4dda45ca2f23700f8239a825e0d38cb433c1433bd58dbe55dde87e502fa8cb156c1b780c4d20b86fde5546adeb93c2d64a1a84cad788263712da517694a1d5e3b742f8f74cd6964c368268b500338754391efcbf65b5767165351ebe7f45dd88877f5557af9f5f83e944c3dfaf5d9ce3a4aa57a79a54254643457b6a0b0765c035c16429be3bdb5daaa7b622da3cb9a42ed0da9e46b4d3513fbdff0705b5109f5a98155fc16b9563d6ca6ca707bce7e9476e812f7bc1ac3fc59756280801ce29ae00b715724f5c921c4e622c22486e61849e954f98f4e368cee8bee96814f834ee69a065bc76d09a581e0d489ef95c92283e6c94968458d81e7fef1a28e73cc26e2aa2aef069b859ab4e34e582c6b3afb192c12d444a2efb413af2e1e22536996d64d554ea5a3db8e0bbf0eeef271f7f3677f25d60890fbe60aa471b1d81edf42f5966101a0bb549c1b188630824c6a86bedc0d77327b57cf3d9d77d884da0ec44acf23165b37ae03b3b364a4bee092d901e9c46a9e9455b2cb1b4a82f96ced00e281c4bc93601a46e944ad9ac27747589daf0e1fbd2a65e16536607c2c5761ad1f714bae69fbca94b38ec5a42d76894b1dd50b85a057583b66667eea3302329d3a8990da7c8258947bbb96e2a2a975d5b9937b22193fe05dbde130326858093ab685d603bd2dbeea993cbe9c9baa58c4146cfb12f8da43685ee90b927e8f955c6a215706deaf170d757d10f45a670d377f8652d4df452f279c267e00b03f13b9346902fadcf3d097168a9431084f303063fb1bf8fad8f93e369ddaa35f75aeafe15dc366f7a5f46d63a1c707915ce52cfd22e2432680ad952a6dcdfc48544d92832366dbaa65587fbbbbe6691ac7429f69b5e9f749879612bde169f2c2fe7c9a70d91b7e2a6efc6ae0eabb741b5f0e1fbc00925fb067c249ac2ae3f01e7306807a6b2ad6e457bb88eec3328be859077331eeeb9e9efb090193645912bbe4b0b55d402a8b66a43ef5f0ad105f2615efee755f5d6e2f38f6e57df82d8361e3c585397a24f61c0ee1fd62eaa9578f8fb2bea46745b95df3cbf7651955756e3c17f97d58578f81ffb1ce9a0f539280541741f9bf83f535d527b0419a092476fa56126b5bf9398fb18d4fbdbc03918e33cdb816bf80c616f644da03e4a75953424e8c41d5281f02db45342add1956bc30e3eef77369aa0911b9edcc7e11c28bb5715340ea96b7cbb9b7ba1f8b40e2fb1f9519ec713dbd9f03f106fc32f30d869c4c3ff841f88d540869e54ac516eeb69d2753f1a74d2f731ac6bd632a3a4f4804c90b1a7772196a701f26cdc39b0b366722a2181cf66ab5af86dc8a124d05e66c86cf6c8c1c1bf01dce6eef3df1ff46ae15441b91dbceca07c99e61c95eda99333db27b262988e1e65493cc578b2a856b46b991455aef941afde891e1743104962b347e4ce3eaa78aa09aceadbb7b7a27f808edaf5f4144a8ac917f43612f8844564995466291c4fba9785ec4e41fc6bf1e0db40f5084e7bfa11ec7011528e00185f4638f82e346fe4320e455dd4e2213fe198d2f5e94704fac296b60f826908db8b87779153ffa4823a6c7ff0400fdd457e56ebe074d5013f864da77a6f638b2ef1d7fecf7ee9172f9d5fd3bf7a17da17fe5e81ad4564ed7bd10edc0c5fd5a4d71aeb0d93e80769fb834e2a3d04ee1373e0fc31bd994bcc1e69bb38c5ed088f5030bc5871140f9ea0291c3cec17c9a90e1bd180c322462224442d42243453109d36a281be7988f58f27f9df706b0b8dd12e02d4cb093ad14d0065cce21ca1ccb6c0bd813510de5871a1f56eced0971cade9652c2875fdef109991d7724c6f004b29acdb329dc12543094ee9e7545cf82e862bb8200b2a0dc974a287fb19ba9acca0f2cd3e4c10c4d6a3512470eacdbdd3f859a70beaf5746f97e9bf99040b320b60f61371df0ee19077fb909ada6b253c6fedc7d67d0c2309438560419c582b39bc6c9b2dd0095be7369a4566d2e785356668bfe9cf3004e80205289c798f850d09e173699f6c08e0c50e938cf523675e7de9e5b4975f7ee9cc6cb792e462a9c41a70f614e51648a5a33efc0d9d419ee6fc709d477dfe3596b8d159d67dab8c0f567b35fb7236a699ec4637b4d0b3629e439cee72b403151d06ba0387c3fe54be51c417c80a3601f54167fe9eaa36c0c77b2f502baf5f5e2d5ebf76e167cbe0ad0cc2193c601a771de201579c09879d84581d4a2e6d4098b409363669da80a736a207db10407472cd492db8b810320679e1223c8cb6afe0b97aaa59e984ed0e2d7b009e21b4c27094f66f3b8de8710ba23cf0a4434fddacad572bad1c708ec418361b08235b7c1052ca0f11907eb7655510de8fc7f90b406c446bc6cd0acc013b450fc049abe4839bfc6a97f655832816b5b708ff06ecabe2a9967fabd6d5aa286cf4f5eabc433dc28c79e70aac228703351141c28801f4cbbff725801136fa453c7dae99230d66c9019f2c575ab52e6c4d055780d6a82283145bc840fcf51cb0049dd6736c2a4279ce144c7de49a2dfc4041209d17fb03228756b1d36887ed6abbb3ad7fee55a7da3b366b06b80ce2530cdb01e82e9a962d4c05e69cfee42b3f28c2896d0acac1cdb9e606c6cc1aabca0163bcd9ee8740eede4d3f844a023cd97b2d6d311072f614e6e5e2c19396f6fdf46d5cbf722d075cb356efc7c38f0387ff71e78268ae8fbd110fbea4bddbb6269300bfbcb10dc56e506af339a1c40ca8cf01cf5c60a82b16f86055203a76fac750579f42014c325bd18dfed682d7a2bfe541e7c024d47b0a2a74a0de45fa1e12fe97c9700b164fd5c5310b2cf34c41957511961f706011d0469de2e7a0df3c41ed53d354eb5c8e76470a1060c53402a445cae902e2bc1bd48badf646ad8969dfbbaa57ebfa95a6cde7467b1397a0ccff59af1042fbf42ea54b4dfa4fa7226c7e9b4aae361bed5202bfe5982f143eb89279d795420844fe69b156878a1a912628b6fa9544093119792c47f378a69e4df6e1197d2610c7801d4424bda4b3e8c9829b94243cb403a24fc47f6bca6dd2b2f16b75520ce253cae06ccfbdd6613a1dc172513d57a1b0c4cb1546d60c79bac567d3a6283da51bcae42e009352413c26ffc490196f29f62637ea57a0808f3d38e78691e2ac20b5683dff9428e3eabea7771160db8cfed65ad23949694f788138a789299714f430fd1d6c7189adec434f721e09cbb30575e180e574f3bca4d387ea88d070272b97a512555138681b9946d688b9822e96eda6a8cade3f5d7f21f7348165690ffb0092de15857fc2da0bd388bbc21f04a6c68d27e7c1570891c5811abc05d6caf5b4c9f6f953a69c5a24b004d9ec4f8855740d5a823a64f3ccfb3dddefd984da04aad92a060da87fb26e83fe1870fc9f801d80d2007c6d4fd497e69f626f404536e31bc04dc1c9d4f0b089718c62331d1ce8350a7f40d40f43b52d5408e0b85cfd37ccf29a72812ebe2b510f386289f34fc48b0d68bc00c932d5da38c8c2c382b906e3ab00bd56dd2501813ad6e161b2c638a2ae6fde16802cb2c2185b6a8cf026ebcc70a6099b65b9cecf3f010de4d5c4ceb61184ce462dd468003e07099eae68b705dfe8f597781d0a5789bd78f0a403efc1176c64e07699980906b7e81209ce82a231f297e761bb5f2a2818b9a013bea224914a306119f7a340ebf8238ad4cf4c77c7ba29371cbf011d627764038cd34da627ad790ee8c16af9c55d2fb4640a1e72171ab8c68caaa7aaa3798e9f6effdff9c67d531152548935e3e19d2a15e66a2ee19d0eb2c29d17a342da09fe7e0c0d8f1b25c8b7a1f98c5aa4396a9bb65bd640292eba61eea46b301c2d5ac7c2ba4dc8bd63bddda7f0a6bdfc13ec121b0920cb8a4509b31d4a426aa8247b85b4024e153bd7c8caba027186c0d199f4e9b495312974bd4633a57552f2a263d6d9c70c3257da2565ec3c1817dde0ade11864be6478c2d4a474f001c203b8ffc7fc53f35aa2a6db933dec0c759088b978602087a854d6c6d9b2a7c6344c0b7c56cba6c933a08a9c874d3f078d5a2eae92430f52061c855dd04afb1af71705b367cf9e4d2b983dfbeae993b3ad8cc52f3aeae2cc1bbac1768a041852e4a8cf5f967c7fb009a207cba5a6decf218e8a2dcbb3a2f3ac17cd8392bc0fbdd96d9a93303a85c20c1e33bb6a9263546e89c18505836bd3cc8a80a6d270032e00443ea28c4c990ef0e5bc553eb8a190b7fb35b1480eae78994396904aae684c3391bbc39956e048796648485a4ec3d3a82873e945c488e8ef48cb8f8972615a0eefa7cef4d58ef4f2b8139b830b141b384428556b2726e390e4b9b1ba6921c9285ae6b1cb92ad54c6f121bf066b3e50dc49e85d5893bb2b5c86096350689a83fb8329ae32472381cd913483890bf91801bbecdd8cfe10fead1ba2206f3a39a37acc00a523bdaeb5d4b047e22d327380cabf83ca7f3107775c16ed842265c4537ae2d24424e26541931e8ffe46126ddc8826e2e46897cb7801b3f204abe37852232063acaaedf8d373d8ec0016ee1ed0b024a84d6a158eaceae8650435d1495907f3d203dc640bdc3fde7438d27cfb22ea31b18b6cfc3b791a071b255e3ef5d2b957d25e3e7732fde53367523fe4f4a9d9864e78daa30e3dc0c97a54a50abd29d41192f6a89f61da980419e0a80f7f08871b39f5a8cf7f489f13c5eaa89fe1004ed7c1dc8b54913ea407c6e6493194791f6b3095dc1e868b31713ba5df9a2a87878b3b2078c8dc803d2b513b94d4f339efac0073562274d8b38d422779938d7223faa2a5d79ada30c2ceb7ca97784cbb53f4643eb74acc56166675ac198bc164c73a1a19807a3759059191b1ce810cac5824e060cbc2e72616d30ae76ca5e075c2c98a753fda6941a274bae5e3ff7c3220f6386e668ccd9a7ed7e9b97caae0998b80abf59ac1cad3d98ac65bb556bec402c845099e99ae749cb5645c4ce2b339100007e63964381f029003469ff214b3e7eebc71b240a98b1c50e7c0721ed89ba5960fb14070c6dc5dce9f4ec7231d7ed3e28c597f2dff4a5db83bc9a1e146128a0799e1f0cfeef4e4502ac46ed917f270b0109835d48ce9d76129c51c8884c0d874a31af8421ff20d8f399011e7aef1a2b4a22c94c981e0b873320064b301eb3858c9420e244a4e15ce9b71792b2b2b9fd89e01acfa193576e540985ed89749d50eed543da60ed7f3aac578453787d3faf4e83e1b1d69d7ebcdb39fe0ec34fd04af577a8df576a5bb91e817e0e5244b666b3df6919994897e8728afa32e20b9a8827a7ef47e8a449750e138d187e937491184c0688e78caa645a91775ad942354c5d3dd9466812634661e270af1311874e95979674d28e8dc2d867da8c32d028de63ceb634a36b0dd48bc7e319141495477d7dae9f301b2ba9f885eaeb3f048a6054c451ea70713f79de80336ec9f1587b2ca5b2345bcbdd8cd98e26eef62fee9b3ccba277147ba5c7302e2ef9659ebadc446031b989dd155d4a4c3ce465eff382131a6b17caf42a383de6643fdbe7257822d54d8e72c074e5a0edfd3ce79b34f8b1429467ba71fede83570b0c811808eb00b159159a33cf65bf036aab2d86c68de5f6666cd12ce986c91b6bdd1c5fd264ceb6e6a9c1a9cd246ad3f4b4fdc14c7178371a813501c9caf61617b8688ab160b6a1919872fd2d3cb26c5f8094e485bb243dfddc3df201202f5b36dbd4a2f7cf6b5a75a7de4499858099315e06f7702fe679aabd9c70b3500639480d6bde8419f17f4c2e4998ed6bdeb6e359d4577d9a0036ceadc827fe073e3d662f96c8941246a1dc74de082bfe7bf44f1ad022c4efced1aec4d7c5f5d588d87bfbdaeae5eff0dee4c2cbff9abb58b6af97a3cfcf3322d567cee427dea246cc1a3259230c8479ba3d94a32f56ee22524d69fd2ba40f4a650cef5388a260ca155d10f90a7056543db3f61cad0c89e76dcbc22f4ea825e6cff4ebf62b494ddca9ab2a71d6773a146855f798c4db063d8ad035d343b5dd872eec4e334fbd13f02d1374b5b46f75f78eac1d6756881172349e43a74ea02b7354ce24369b998911718625845b0eb4b9c4ad4e633b80a2ab12507d7b3ba1a7c541de4e6a2f494946002f39f095624252f0d4e7ed7d7cf035fa7af3d6b67eec896edd195d96947cc384d62d20e5fa9bc5e010d0dda7096ab90a792cad305c59344c447999c977aa217edcd675e3e9d56baffd2b933b3aed1872f3aeaf2e4b2169369b76f20598efa212eeb217387863cd36ee450a96570bef56e362787b322f3214e76c36d8dd35daec95de47c4cad9bd5c73dc9f16b288f94f097682a4d331e7e437ee29d20074487e0e46370207e504537d574f43520bdf563a8b5f14e60778f3b2f6464af79492d30277dd1fca5595fc7ff36775746bb8db06fae3acfbb9ac42759c6eb8166f1095c07b5205c109398839ee48a6faea81e7db568029dc37a4e7c83bdda8c1e4fe2e7a80572ede07434098c649dfb768bb9e31d86b8a5d13a07a2afe70dc0ac773ead6874bc5a499632605b6aca1036ce4952739798e616c3b9361bf8952df8a422021350f1a8b6408be7ee46cb0edaccc1ede9d398851ba863f514dbbda05e624c870bea115370b7006f2fd25bf195871a80d0e25ef72b1a0a5b80bf81a08a419ef913b6c45a6d024b9af1f0831c5cd435505929e21262ec08981748ca42180daaa8de68993cfd814ec31814600101c3750cf64f17cfc09042f5d3ed8fc580171b6ad3d4099ad7eefcbcdc5dddb25d6e0beae58f90529876b5e1cc452cfa1e33c7c33bc1125bc24b481ff7e310134f4028d5e8efe81f7d06fe0fd39e4b3a50cf9f10ade07e4654071f72d82227a6ea77692aad6434569a8001f0b58d337053ee8794df514d4238751216b0dcd0633ae9e03ced9a72ac19f98b1710b10e1a301af4a7f7ffa0075c23a3c28f34ff9afd88181fda09fb7306bc35814be7e9c99158ca7658df72251e3edc9ec89fb4538269f00a3c1da2a74f42b54ed0035a3c98b5d59e6f76eea5a9b2733467c6ec8cedc10d8e21aa7f10a23a3e9884b223b941dc3a2e46b1236aacc1e2229511d8d461fe490d43d2696c344b7427805844604d5acedecae12fc44ae22437a241f02f5167e246b3e11d6b63f544a3103a8b7344fb89c9727885a4b307626f09e40a3ff3c781f525342e23d90e33bd6b0f56a922bdf1d321c242d7414fe9a1e9d7b44e04f48ddbc1426f86ef231d3417a0feac98372e06371d04a47f4e9c72ee5003c61792de81f31c1635fd3353117c029fccb335182ce4a586ce2c1496c3b6edf6c6b460a5907bc2f2e127c5b40853aec561e3f0b2738de68e848c14e123b717f34f11e8488741bd321a879253edefb36229462774b0922089b0225635635d00d62735a04a2f1e3ee133f019a7e59f58767a1c878a9edec56d8934ea9f465a326601812152f0802b412bd6059d2a75161c61d961630209c26ed254cdfeb64e97e79f9665c4d953021b7858c6747c8a27d0164b7e28cd724f2d803756a41a2c0ed14235d2f03b544a1450d5fdcaa229ecd28966f83099dcc6f622960ab0fbf42c3801e347f34fda5427cfedbd41cb0dab2aa8b221da4d902eb9ff0662a7c41d254b13964c69f208f5c15778085995a7c0e00cd2912689ffb9b92091b2d16f61ba2879e725d56b831d0b1abae4c32252d980146defa9c7c35d1fbe4a7afa87f778a1c0ade89252834433fcf85b3c66ea507a96285db7a247c42a19fe6d69df1a1b39691fde8125aa6d0790ec8a929a44f94d33badf52d5a7ef05d0bcf3483b4cf49d54c858e45328d1199eff52877387df170204e325bdb844256c54dab881188ae507b02fcc9638918a35c08105cb51f41f6e7bfcbee6e2ba9b5541b809497aee6cc91fed9ac2bc39fd7b2b1e7c1fccf3aa5e3e48d87720cce7e947d140436700a2ebd5404b93477c562106f1e09bd648f65a782a3abdb22b5d16e0864f7ceda4b085a05aa932df04967b55a822165d413bb6958e82b3b9836810828bf805adc1406c64ce2b3467774b97a9d8cb90d8540b206526baab2eee8ad3d89cf3d2a0a03e337ab35fcb8ddca229b47cb603a2fe19afc32fb9956aa602c2baf5a00da187ec3bb36c32eca28245ff2b1e7c0e53f429aa234fd2e4d1f0bd3df846f84fe1580b1b738626babca4276ef28e5656f81023f07068d18e939392f56ca8ba597c22356a30844bf8f9b4d6e07892fd42b2666222aaa33daff388e7a7db7fa968fc958bc44fb73f6549435a580425eabef908631e6df4e5517ba02938858989246cb8144bff4344bd8952651544f7db2585736c617fb4466be0e6c45eaafdeb3e0aea062df44c26df4c518cc06744ce4ee447f9617f87f89fcd8461d83dc653c3cf6141ce31e536ed6613fa720b6ad8a751d49a27ec0072b868b5b089ea139c54bcf245c7257a9c25694bfeadc4a78e7bcd347d99244e09315d9e16f7628e49cc1ed38b2a33f6d785dce8704e744f59f264fc43d11e441542ce50ba38956b6efa147331ebf1e01bca85d836532b44232aa8c4e1063a80dd3b873e2dfe05bfe505729144d8eb8054db74866f4a3d03f3eba8e042c87c37fa566f6cc5e31c534ed14b88490ea2bdca641ca2d3e626cad1926d8725445fb41872a0dfcc021f4f04a74e78ef548fb78274cbf6128660323dc96823f022a8ade3c2a9f14fc2578e185129419bd38e9edba2350f6541ccaa93688ff1cd8823908272306083a22b8b50f0469fe3c9306587dd4fc41ba3c83fd053c3bab4ed780c8ce7562073e9a5be50f989701f9c0fe78d5a9c2ba8d79951494ca0d86729dc8baea0d74e9c39f36a6a57d0abe766dd15045f74d40d3558b854b7ca709aaa3420cc513f066f513d740560dabd1c86c47ead7fb5bf5d0b6745dc439c65cd223b5e02c6e6e977a84f36a15e1162e4452f0b6ff05c42c34bcd6678327f21726890ef36454bfbe8c923bdc12b8d7e3ba89f0ff27493cbb4929c85ff220eafc6c38795d142653b4d04f20ec36f847f9e3bb2afd5fb6d7fb90d14cf15e9d39a505881382576470a32a8ab6eb46a4f00a9a54c501663b7854c381667492ce65072fc5a3f4f7777890b09a121e0187ac95a137cb5a473b689ab048d6822376a8d24874fc6f7f4a7f28272773f6fd4c2abfd4a9e2ee80d5efcc0301413f9ea592f6941171307113227ae36cf96e6925f6d5ccb95c0ac59c07f46b95b2f5992395db7c06112682e1ea2787ba24072e1942e722c72e82c5975b6707a9163e4090d42e836f3bf4a6ae1cc220fd444f029c072d78ab13082ae3943ef254a59708e5ccb651444a1b558a3c9035dd4828b25b57076d1e42df0e81bd1b7beac79ca3e2f6f2b597869515637719074c38df6d28e8aa61ae60d4b6ae19ca050d63890d9211e53c5df2f17d41b6e896960c1dc066441c142dc0122460f5af3845f5e3954210dab7c1ac9e41bccc9a4adb0c205ab0d21e52eb8828a26127945cd65777c75fecaaab4a085dc5388566398e7a31c3539d750e3bc4029ec663cf80ee22b48de54d6bd64f67a7174c48ec8e81f372a58fda1f3cd681800bea49f75969a95fd8d76902178fb707b8459f24f0aec4ae5fcce32305cd5412af813e322f21c502b1e7ca9b374eb34b6cdd013fc1f93efa3d73eb51f17d4a1e1c7e58fdcc08987897a43906173be9f6eff25ada6f1a7db9fe69fd0a3597cf3d4acbec7701968164c9942f4b54b8b91b9df0e9cf9a49270d5915c3ca4ce3f5168909a499c28bb8fd49086c1361c6eb1b1abae1d70b3ee218b9c527b25ca23938d421a0ea76406efcf3966ba9df9bdd446140f1e52fbc1c34425a39bfd08a69d8017a9d4e6303870150622fed7da45b5761167079657e2e1d7cb6a65351ebebf364f62bf3ab34ccf2fbbed20ac051b1379e76fd62ad5f0dfae79420f746bbd4e3be8f95b35744ddd24ce94c99e5497766fce6565b3a3da854a757352a25deb74fda0ae2eb4dba10e0674cb1e0d7b645a85dc7f5b88b230da2382cda9c99accc5634acce59482c689287b79fbdad54b6eda378e3dfdc59baf236105d2c76a87d5024db50dea38d4c5cb8404a9284757860885735ce9cd6643f021b413911cacfdf955b6184e8530831d4a5ec2a24dfab3b0b0a44bb9b7c04d23d29fbfb26add282cd4d3f98cd08726ff78007c1d0f765b3634d2aebf3f2f6dbf0a51260c85bd7a3d1e3c808cefd7ea8dd578f0df6beadaf9ebea8d9555b5f2abe8f69a2aaf44b7d756002e1bde56e5e8f6eaf38f814fc3ccd81be064d1545f68b67904652d48a4563c7c779eb1efe993d358ff5fd7d67b7e58e3a38845073e78cc8916bb143db90ed5274e5b62d509334b9d46f4bdf6e0756f904ed7e0d280fd91e37c910ce6253caaaa0089a2f1415cf9ad6b863d517c201b59354ea8172554b031a62f287ecc9e9fd9c55b9076439f82da8e38154c7f0c3115807ae027d396909d6ab2a7d9bae24754173b1d5dd87867264d7c93889c51ee8dec5248ee05300b25a0dd60eea54c8726c2482152b1eee3481d9cd7e67122a560beb40ac18de6cca98c4c62f433e77feb3443327d2d816db16220d1b934a66a412093ac5bd993404d2f13d091a839b229380aa23c337b22778eae2ae356d8d48a1ef8a1886c0e76db9e79d5cc20b08f0eced613d1f78863eec40c8f14ac8f9171f178093298f2f4564d69f944a684c6037754cbc7f4533c7c04eca82b10898b937dccbaf1428f41c76975f8c6fc53cbed4942f0dfee83b19a9bc03859893452e3c0486c174ca52fe6c83f45ccaa32809112e69dada480c178cc9b90e18c1d7ec4f4a2ded2b1cec690b1a887c964910f5661842de1160d18ad4d65fafcebc96f656a56a303613cf8710e39b5d330ed1ee3098e9453fd3d9c571f12f53092619f231dd09d4b09fdd1ed27e72bec460318533382dd8b6d2c5a53e224ae9108013abc484d249d1cdb31390e685c58afb4c199f8580e8c48aed060db26b898c1ae97684fe12aa64f20a587cb2098630973c1ef13eef91d2979e67a899099c5c6899028c48e69eeaed8ae0902e5dde22634951b44031a8e74e8bd2b93f1d8195c7c41969a2e0ae5d193d88d5063f35436a7a69a66c2288fb282a328a05cc3c8fa3a367ec21e1eace1f81cf0f9e88bbee756bc24b799f1be8a42ee2970edd90e950fa8ebbd9a5aaef46ac6b2821925beaec2ec119d6c1b8dda4bc811f419e7aba1bfe587dbc56bb577fab5a04a70320a297655a1b81baf153edaf848d2c01d7aec77f6dcb0f1d4b0053bdc4bf3521c99e4788c064d3940ed7a9c2efd176fbece99dd5596b4304e407d8a0c2d1ad685c473c0c676e7300c3cffe410e528a88099b910e529c8c9c2f4eb275ea0056a64f7b15119d5c1ae740bb00734841e7f14017fd14bda17b103b415edaaa0dec7f7a3b08067a29510535c18fb6aedc51c0f0a1ed807cec54a9c2da88bae5b0bb7726ea1399e27179c9eaa4ac347c09aa10b5d0c8da120b96a1a4b351211c6c34f3d5bf0851c607b3f2b6dd32d6c5723d90d7b85dc53618518151b0d393047de9731f6fd119fc5beee7c1d8c5c281a29f218a4848b3b7570071df1f051419d56d7d168568d6d699a1ecd5ad7e9e857267417590223d875601fb3684d42bac9382eddcc6406caf927c6455c4fd7e4b315b4bdd4b53bbd78f8492b0111f0adbea436edd64313d71b0b6577c4b2459ebabe201b3ecd3fd9ca48a93161959e0c63e710465fd0ecd83eab1a35666a64cd9d4649e4cc595e3a3e97f4dc2a2c728c07f72fab1babea46745b5d5c8d87ff6755c16b6b07cfc61d90a05af88cc7ce97a27a6ec1b0f5e2b43303c6be89e6b79e186f65fc1c28bd236736b1a2504fe73495c012a1215d80f37be16293a5cf720802be57c41450b794f042e86bcd5fd28a590fcb72a2072d81f15a0f85e450fb6d6e1c55b4e77b58d3430d6b84c55fbb7cad586b55fca6f02f4c89229e3a407f316b09ea160c7323ff8ac413f02d742ea1f1dc253edd5255c873ef33c176331e7e8fbb0d078ff74d291f8c4f10434942ece29918ca3466e5e3e12318721d26885cf8800008b5c8822758ab83b85733faa1248a5812757d700da45cd1326fc23def8e4017ba05dc422cb882d6728e82d3f0efe8812d84f24204718777aa8090244a145dfe8e2c3e88d16e8b9f87c71d49ac4b8047e67cd4f7a2ffbc852614bc6a3c010e1625291777acf79982e38c1c07c8233aff7abbeec1bce949d04e54ef12cf44801c8482838e4fef460fb6516492d26f9852cf8a03ef0a8726001b401655e77ba84aaf0febb2c3844ea40047abb956c93aaff4cc10f203ca2a86cc93e6eb56444ac3f298f588e94fe03674119458400b8c326656c33c8cd10d532b72e97a3cf86abf62c0837d2a58b07749807ebafd97952cbd081360581d4e96ddd65eb54e89507a806273b65715266a417cb2eb0b2ab381720eccb2ba14d058d8252bf097b47b3276c89d0626b18e0c39da330173af8d401a3c217b601e59bbb99d3c64acc6c3bba16a82d514630a6950224e54b64b8e1fe3dc1d88dd5b58bafd772aaee3a8373a9ad2bf912362461a8f88a284ed30bf949a3b785ac0264f59524a74af82c862699a1d1726cb5d1283c83c39850c3ecf562803d80cbab93361ad00ef12b27186d07654f06eb400abb8211ff316681c48ac5379f4bd50d62c89f5f2f051d24f62ee4212ddb7c4490c7fe55ec028dcc204215d33f46ad550eb85fab5ff451d7fa74e9f3e7b125afe1ab003e295b3da53efd42f57bad008d8eebc76e2d4597a4bd7af3742f7e37a3b0cdb2df773b3f636fb6d036759bc76e2e5d3f8e3dbed76c87eacf743fcd1a4c1ccd18af0b11bdbf88f8d76b5dfaa05e1cfff3f504b030414000000080000002100609fd755b60300005a1300000f000000776f72642f7374796c65732e786d6cbd97db72da3010407fc5a3f7c6c65c4a3d753b299d349949d35bda77612f581359722511937e7d47926d8c2f4081323c245aad56bb6757d2faedfb754a9d6710927016a2c195871c60118f095b86e8e7e3cdab2972a4c22cc6943308d10b48f4fedddb3c90ea858274d6296532c84394289505ae2ba304522caf78066c9dd205172956f28a8ba59b7311678247202561cb94babee74ddc141386b4c198471f61815754493d145f45312c46e6cf0d674a3a798065444888669892b920c8c983e49ac96d0960a9ae25c15bc2486e86ae89e38f9307cf9886c8f74bc94c366514b3652903f6eae70f2d760bbfdca6b7597364cc663822c60a5e2810211a4c3ced11259aab3f7e530ebeaf288408af142f363106dc6db36e0b9849889307ea2583106558e0a5c059a2adc6562d44033d328a7771881e7472a881cf700a657c85d8c4fdfbc624d0fa6116eed9aa327e0b5817d1a0653eb113cec0ee30c712e22fac6b73066bb5dba90aee1340f6006b2bdb909ec3820b08d1d0a22ec1fb9e35c4574a03bf7fa6e5365e1d795576f346a50cfd46fa8f21e3f792f12f48c69f6e91f17ac90c0e22e34fce4066d84b66784932a33a99692f18ff3030a3338019f58219fd3730ed808787057c8e3332ee0d787cc18047970b78d21bf0e482018f3b0326670df891280aad68adf48c91b65eddf220479c2958ab15a63fac4a57c89b60c7275d6cdf565cb583b5d27dc176044558ac7b0558a810bdf6cd3525c832294656f3436c54b5526955b75d148c637ff42b68fecb7004219a9ade88532e4274ede95f5902c64e4f2d9805d529f1f4ef144a331eb72119e13e4694b0a7fa82598205da5906f5d6cb5ef4edd6abbb48f2402671b95944018b1a3bb3d4c98305a134443763fdeb3c4cad4e9633c92996f556b626aaf5b235a96966cb71f3741e988a28c102470a442b150662573a9c0dde26782bbd6c8cc726e4a81abd27527dad669a74f4acb3993ec3d1de7b57fd6b666f5f32103a6d2de73733f5246e9d716f3c19ce8ac67dd5b8564e3af8690a4c3dc25ab5bcc28c718515e1ccd10cfef12aa8eceeb811f6dc023b1e85aafeea5f8c279e3be3f17758800016c12e1ca252723bbd1b4cdade59d97eef149edb97a2e7d3f151cfeffc7e748c8af540cda9754ecde99d29f0bcb881ed6ef11a578a33a0f433b6da3ceb572d1eb65c7fb44c3be6e75c299ef6af370f66bf0177db193b3c90d936a54f82c4ed3e47cf3866aaaba0eb785b043f701183901b421d8ffba8f6b67bcdebb0ceefa8b515dba3568b82fc518b09932486dbd396ff3a6eb92d820a7f574d94ffc9777f01504b030414000000080000002100abcb37f6290200006413000012000000776f72642f6e756d626572696e672e786d6ccd985d8e9b301485b7822cf5b10603210c1a66de466a35fd51952ec0010fb1e41f643b90bc75155d401fbbacaea42209e9a4ca8499db6ae00961df630e57dfe5485cdf6ea4f01a662cd72a470407c863aad02557558ebe2eeedea6c8b38eaa920aad588eb6cca2db9beb36536bb96486abcadb48a16cd6e668e55c9df9be2d564c528b75cdd4468a076d2475166b53f9ad36656d74c1ace5aa92c20f8320f125e50a7567d2a5758616eee35a7a2777efca1c05bb12b9168edfb38689c5b6665e9b3554e468b55d1a5e7ee8f644b787fcae5634c26b332e1ad1abada3c6f522b2af526b79278f8bcbb510cc1df50bb6396efdfaf6e3b8febee857057b3894d79f4d77e1aaf4daac5bced13c0c90d7662baaaa5d43a324e86afd43b1bf3beb6fabe4dfadea971a25710c701afe87a67efff952af2149005ea3510008d314e0351e81802809004e67a310104790b94a4621601640266b3e0201b33964aed2510848e2e7cd957f12238319435e25634a567049c5d95ebc217852212374cbcc3d738e99f37e433cadacd919fea22555e7fd46785a79731186184f2b70066998e169e5ce100d099e56f65ca4618ea7153e8334a4785a193444c3157ebd1c52bbfc518f73e7248cfac7f7c7a933b210268b60b2f869d9a1dba2119f1a660c2fd9b9507cb4f747b5ef50bff5e4c36730cf094c3687c95298ec6accc69200669a009925406849346a9762a06b20b72419f56d81fc13e000900b1370f1fb076437847e6f9fcbeefebaff3f76f31b504b030414000000080000002100e13e4611c00000009f0100001c000000776f72642f5f72656c732f646f63756d656e742e786d6c2e72656c73ad90bd8ec23010845fc5da9e38502074c2d0a093684fe1017ccec6b1b0772daf41c9db53a0fb41a2a0a09c29be6f34dbfd94a2ba6291c06460d9b4a0901cf781bc8153f7b9d880926aa9b791090dcc28b0df6dbf30da1a98640c59d494228981b1d6fca1b5b81193958633d294e2c025d92a0d17afb37567eb51afda76adcb7f063c32d5b137508efd125437677c85cdc3101c1ed85d12527da2d052e78802aab3c5633570cfcd9422e8e7fad53bf57449df5802f9bf05bfd5cf08fd70ecee06504b0102140314000000080000002100ffc72197280100009f030000130000000000000000000000a481000000005b436f6e74656e745f54797065735d2e786d6c504b01021403140000000800000021009141ba90e30000004c0200000b0000000000000000000000a481590100005f72656c732f2e72656c73504b0102140314000000080000002100f259318a49010000eb010000110000000000000000000000a48165020000646f6350726f70732f636f72652e786d6c504b0102140314000000080000002100399f084fa6000000e7000000100000000000000000000000a481dd030000646f6350726f70732f6170702e786d6c504b0102140314000000080000002100607527d6b6420000b6e00100110000000000000000000000a481b1040000776f72642f646f63756d656e742e786d6c504b0102140314000000080000002100609fd755b60300005a1300000f0000000000000000000000a48196470000776f72642f7374796c65732e786d6c504b0102140314000000080000002100abcb37f62902000064130000120000000000000000000000a481794b0000776f72642f6e756d626572696e672e786d6c504b0102140314000000080000002100e13e4611c00000009f0100001c0000000000000000000000a481d24d0000776f72642f5f72656c732f646f63756d656e742e786d6c2e72656c73504b05060000000008000800fd010000cc4e00000000),
(17, 'Thư mời họp – ádsadas á', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL),
(18, 'Thư mời họp – họp kế hoạch 50%', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL),
(19, 'Thư mời họp – test luồng nhóm', 'Trân trọng kính mời bạn tham dự cuộc họp.', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `phan_cong_thu_ky`
--

DROP TABLE IF EXISTS `phan_cong_thu_ky`;
CREATE TABLE IF NOT EXISTS `phan_cong_thu_ky` (
  `nguoi_duoc_ho_tro_id` int NOT NULL COMMENT 'Lanh dao hoac truong phong duoc ho tro',
  `thu_ky_id` int NOT NULL COMMENT 'Nguoi dung co vai tro he thong THU_KY',
  `nguoi_phan_cong_id` int NOT NULL COMMENT 'Nguoi thuc hien phan cong',
  `ngay_phan_cong` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`nguoi_duoc_ho_tro_id`),
  KEY `idx_pctk_thu_ky` (`thu_ky_id`),
  KEY `idx_pctk_nguoi_phan_cong` (`nguoi_phan_cong_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `phan_cong_thu_ky`
--

INSERT INTO `phan_cong_thu_ky` (`nguoi_duoc_ho_tro_id`, `thu_ky_id`, `nguoi_phan_cong_id`, `ngay_phan_cong`, `ngay_cap_nhat`) VALUES
(4, 6, 1, '2026-11-13 23:02:14', NULL),
(11, 10, 1, '2026-11-13 23:19:38', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `phan_hoi_doi_lich`
--

DROP TABLE IF EXISTS `phan_hoi_doi_lich`;
CREATE TABLE IF NOT EXISTS `phan_hoi_doi_lich` (
  `lich_hop_id` int NOT NULL,
  `nguoi_dung_id` int NOT NULL,
  `dong_y` tinyint(1) DEFAULT NULL,
  `thoi_gian_phan_hoi` datetime DEFAULT NULL,
  `bat_buoc` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`lich_hop_id`,`nguoi_dung_id`),
  KEY `idx_phan_hoi_doi_lich_nguoi` (`nguoi_dung_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `phan_hoi_doi_lich`
--

INSERT INTO `phan_hoi_doi_lich` (`lich_hop_id`, `nguoi_dung_id`, `dong_y`, `thoi_gian_phan_hoi`, `bat_buoc`) VALUES
(360, 16, 1, '2026-11-25 20:37:53', 1),
(366, 16, 0, '2026-11-27 21:53:05', 1),
(372, 4, 1, '2026-11-30 01:36:12', 1),
(372, 5, 1, '2026-11-30 01:17:09', 1),
(372, 6, 1, '2026-11-30 01:36:04', 1),
(372, 8, 1, '2026-11-30 01:17:54', 1),
(372, 10, 1, '2026-11-30 01:18:14', 1),
(372, 11, 1, '2026-11-30 01:18:19', 1),
(372, 13, 1, '2026-11-30 01:18:32', 1),
(372, 17, 0, '2026-11-30 01:20:03', 1),
(376, 5, 1, '2026-12-01 09:42:44', 1),
(376, 10, 1, '2026-12-01 09:42:47', 1),
(381, 4, 1, '2026-12-02 16:47:29', 1),
(381, 6, 1, '2026-12-02 16:46:53', 1),
(381, 9, NULL, NULL, 0),
(381, 11, NULL, NULL, 0),
(381, 12, NULL, NULL, 0),
(381, 13, NULL, NULL, 0),
(381, 16, NULL, NULL, 0),
(381, 17, NULL, NULL, 0),
(382, 4, 1, '2026-12-02 16:48:30', 1),
(382, 6, 1, '2026-12-02 16:50:08', 1),
(382, 9, 0, '2026-12-02 16:51:45', 1),
(382, 11, 1, '2026-12-02 16:48:32', 1),
(382, 12, 0, '2026-12-02 16:52:03', 1),
(382, 13, 1, '2026-12-02 16:49:27', 1),
(382, 16, 0, '2026-12-02 16:48:39', 1),
(382, 17, 0, '2026-12-02 16:48:42', 1);

-- --------------------------------------------------------

--
-- Table structure for table `phan_hoi_doi_lich_khach`
--

DROP TABLE IF EXISTS `phan_hoi_doi_lich_khach`;
CREATE TABLE IF NOT EXISTS `phan_hoi_doi_lich_khach` (
  `lich_hop_id` int NOT NULL,
  `khach_moi_cuoc_hop_id` int NOT NULL,
  `dong_y` tinyint(1) DEFAULT NULL,
  `thoi_gian_phan_hoi` datetime DEFAULT NULL,
  PRIMARY KEY (`lich_hop_id`,`khach_moi_cuoc_hop_id`),
  KEY `khach_moi_cuoc_hop_id` (`khach_moi_cuoc_hop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `phan_hoi_doi_lich_khach`
--

INSERT INTO `phan_hoi_doi_lich_khach` (`lich_hop_id`, `khach_moi_cuoc_hop_id`, `dong_y`, `thoi_gian_phan_hoi`) VALUES
(358, 13, 0, '2026-11-25 20:30:57'),
(360, 14, 0, '2026-11-25 20:37:36'),
(372, 17, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `phien_ban_bien_ban`
--

DROP TABLE IF EXISTS `phien_ban_bien_ban`;
CREATE TABLE IF NOT EXISTS `phien_ban_bien_ban` (
  `phien_ban_id` int NOT NULL AUTO_INCREMENT,
  `bien_ban_id` int NOT NULL,
  `nguoi_cap_nhat_id` int NOT NULL,
  `so_phien_ban` int NOT NULL,
  `noi_dung` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `ghi_chu_thay_doi` text COLLATE utf8mb4_unicode_ci,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`phien_ban_id`),
  UNIQUE KEY `uk_phien_ban_bien_ban` (`bien_ban_id`,`so_phien_ban`),
  KEY `idx_phien_ban_nguoi_cap_nhat` (`nguoi_cap_nhat_id`)
) ;

--
-- Dumping data for table `phien_ban_bien_ban`
--

INSERT INTO `phien_ban_bien_ban` (`phien_ban_id`, `bien_ban_id`, `nguoi_cap_nhat_id`, `so_phien_ban`, `noi_dung`, `ghi_chu_thay_doi`, `ngay_tao`) VALUES
(501, 401, 6, 1, 'Thống nhất lập bảng theo dõi hồ sơ.', NULL, '2026-11-12 15:45:26'),
(502, 402, 6, 1, 'câcss', 'Tạo bản nháp biên bản', '2026-11-12 17:07:14'),
(503, 402, 6, 2, 'câcssaaaa', 'aaaaaaaaaaaaaaa', '2026-11-12 17:07:21'),
(504, 403, 10, 1, 'a', 'Tạo bản nháp biên bản', '2026-11-14 00:06:04'),
(505, 404, 10, 1, 'này này này này kia', 'Tạo bản nháp biên bản', '2026-11-14 00:40:10'),
(506, 405, 6, 1, 'hhhh', 'Tạo bản nháp biên bản', '2026-11-14 15:27:01'),
(507, 406, 10, 1, 'biểu quyết chưa load đc nên ko có kết quả biểu quyết  , cần tạo thêm lối về từ calendar sang cuộc họp', 'Tạo bản nháp biên bản', '2026-11-17 23:17:49'),
(508, 406, 10, 2, 'biểu quyết chưa load đc nên ko có kết quả biểu quyết  , cần tạo thêm lối về từ calendar sang cuộc họp', 'ko thay đổi', '2026-11-17 23:17:58'),
(509, 407, 13, 1, 'aaaaaaaaa', 'Tạo bản nháp biên bản', '2026-11-18 00:05:56'),
(510, 407, 13, 2, 'aaaaaaaaa', 'aaaaaaaaaaaaaaa', '2026-11-18 00:18:29'),
(511, 407, 13, 3, 'aaaaaaaaa', 'Cập nhật nội dung biên bản', '2026-11-18 00:18:34'),
(512, 407, 13, 4, 'aaaaaaaaa', 'aa', '2026-11-18 00:54:57'),
(513, 408, 6, 1, 'tạm thời chưa có ai nên chưa dùng để hỗ trợ tạo biên bản đc', 'Tạo bản nháp biên bản', '2026-11-18 02:21:46'),
(514, 408, 6, 2, 'tạm thời chưa có ai nên chưa dùng để hỗ trợ tạo biên bản đc\n\nnếu bổ sung thêm file thì sao', 'Cập nhật nội dung biên bản', '2026-11-18 02:23:56'),
(515, 409, 10, 1, 'áaaaaa', 'Tạo bản nháp biên bản', '2026-11-18 15:50:29'),
(516, 410, 12, 1, 'aaaaaaaaaaaaaaaaaaa', 'Tạo bản nháp biên bản', '2026-11-18 16:39:21'),
(517, 411, 5, 1, 'aaaaaaaaaaa', 'Tạo bản nháp biên bản', '2026-11-18 17:14:29'),
(518, 412, 10, 1, 'aaaaaa', 'Tạo bản nháp biên bản', '2026-11-18 20:23:41'),
(519, 413, 10, 1, 'haaihhi tnashd', 'Tạo bản nháp biên bản', '2026-11-18 21:10:16'),
(520, 413, 10, 2, 'haaihhi tnashdaaaaaaaaaaaaa', 'Cập nhật nội dung biên bản', '2026-11-18 21:10:47'),
(521, 414, 15, 1, 'aaaaaaaaaaaa', 'Tạo bản nháp biên bản', '2026-11-20 22:06:33'),
(522, 415, 13, 1, 'aaaaaaaa', 'Tạo bản nháp biên bản', '2026-11-21 14:15:26'),
(523, 416, 6, 1, 'GHI CHÚ CUỘC HỌP\n\na\nNgười phát biểu — thanh\nÝ kiến chính — hihhi\nNội dung chủ trì chốt — abcde fgh\n\ntest ghi chú\nNgười phát biểu — thu kí\nÝ kiến chính — test ghi chú trên tab\nNội dung chủ trì chốt — cần thiết kế hoàn thiện hơn\n\nhihi\nNội dung chủ trì chốt — hihahaha nếu ko fill các ô trên thì sao\n\nĐIỂM DANH THÀNH VIÊN NỘI BỘ\n- Nguyen Van Test Updated — Có mặt\n- Nguyễn Thị Lan — Có mặt\n- luchithanh — Chưa điểm danh\n\nKẾT QUẢ BIỂU QUYẾT\nChưa có biểu quyết đã đóng.', 'Tạo bản nháp biên bản', '2026-11-25 21:58:17'),
(524, 417, 6, 1, '.', 'Tạo bản nháp biên bản', '2026-11-28 00:20:21'),
(525, 418, 13, 1, 'aaaaaaa', 'Tạo bản nháp biên bản', '2026-11-30 01:51:45'),
(526, 419, 10, 1, 'aaaaaa', 'Tạo bản nháp biên bản', '2026-11-30 02:15:44');

-- --------------------------------------------------------

--
-- Table structure for table `phieu_bau`
--

DROP TABLE IF EXISTS `phieu_bau`;
CREATE TABLE IF NOT EXISTS `phieu_bau` (
  `vong_bau_id` int NOT NULL,
  `nguoi_bo_phieu_id` int NOT NULL,
  `thoi_gian_gui` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`vong_bau_id`,`nguoi_bo_phieu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `phieu_bau`
--

INSERT INTO `phieu_bau` (`vong_bau_id`, `nguoi_bo_phieu_id`, `thoi_gian_gui`) VALUES
(2, 17, '2026-11-22 23:06:20'),
(2, 18, '2026-11-22 23:06:32'),
(2, 19, '2026-11-22 23:06:46'),
(2, 20, '2026-11-22 23:06:57'),
(2, 21, '2026-11-22 23:07:23'),
(2, 22, '2026-11-22 23:04:43'),
(2, 23, '2026-11-22 23:05:02'),
(2, 24, '2026-11-22 23:05:18'),
(2, 25, '2026-11-22 23:05:31'),
(2, 26, '2026-11-22 23:05:46'),
(4, 17, '2026-11-22 23:09:05'),
(4, 19, '2026-11-22 23:09:11'),
(4, 20, '2026-11-22 23:09:15'),
(4, 21, '2026-11-22 23:09:21'),
(4, 23, '2026-11-22 23:08:45'),
(4, 26, '2026-11-22 23:09:00'),
(6, 17, '2026-11-23 00:19:00'),
(6, 18, '2026-11-23 00:19:04'),
(6, 19, '2026-11-23 00:19:09'),
(6, 20, '2026-11-23 00:19:16'),
(6, 21, '2026-11-23 00:19:20'),
(6, 22, '2026-11-23 00:19:28'),
(6, 23, '2026-11-23 00:19:33'),
(6, 24, '2026-11-23 00:19:37'),
(6, 25, '2026-11-23 00:19:41'),
(6, 26, '2026-11-23 00:18:53'),
(7, 17, '2026-11-23 00:21:10'),
(7, 18, '2026-11-23 00:21:12'),
(7, 19, '2026-11-23 00:21:17'),
(7, 20, '2026-11-23 00:21:19'),
(7, 21, '2026-11-23 00:21:22'),
(7, 22, '2026-11-23 00:21:25'),
(7, 23, '2026-11-23 00:21:28'),
(7, 24, '2026-11-23 00:21:30'),
(7, 25, '2026-11-23 00:21:33'),
(7, 26, '2026-11-23 00:21:35'),
(8, 17, '2026-11-23 00:22:41'),
(8, 18, '2026-11-23 00:22:43'),
(8, 19, '2026-11-23 00:22:47'),
(8, 20, '2026-11-23 00:22:49'),
(8, 21, '2026-11-23 00:22:52'),
(8, 22, '2026-11-23 00:22:54'),
(8, 23, '2026-11-23 00:22:56'),
(8, 24, '2026-11-23 00:22:59'),
(8, 25, '2026-11-23 00:23:01'),
(8, 26, '2026-11-23 00:22:39'),
(9, 17, '2026-11-23 00:24:15'),
(9, 18, '2026-11-23 00:24:18'),
(9, 19, '2026-11-23 00:24:21'),
(9, 20, '2026-11-23 00:24:25'),
(9, 21, '2026-11-23 00:24:28'),
(9, 22, '2026-11-23 00:24:31'),
(9, 23, '2026-11-23 00:24:33'),
(9, 24, '2026-11-23 00:24:36'),
(9, 25, '2026-11-23 00:24:39'),
(9, 26, '2026-11-23 00:24:11'),
(10, 17, '2026-11-23 00:25:30'),
(10, 18, '2026-11-23 00:25:34'),
(10, 19, '2026-11-23 00:25:37'),
(10, 20, '2026-11-23 00:25:40'),
(10, 21, '2026-11-23 00:25:42'),
(10, 22, '2026-11-23 00:25:46'),
(10, 23, '2026-11-23 00:25:50'),
(10, 24, '2026-11-23 00:25:54'),
(10, 25, '2026-11-23 00:25:58'),
(10, 26, '2026-11-23 00:25:27'),
(11, 17, '2026-11-23 00:26:47'),
(11, 18, '2026-11-23 00:26:52'),
(11, 19, '2026-11-23 00:26:56'),
(11, 20, '2026-11-23 00:26:59'),
(11, 21, '2026-11-23 00:27:03'),
(11, 22, '2026-11-23 00:27:06'),
(11, 23, '2026-11-23 00:27:09'),
(11, 24, '2026-11-23 00:27:12'),
(11, 25, '2026-11-23 00:27:16'),
(11, 26, '2026-11-23 00:26:42'),
(12, 17, '2026-11-24 23:18:43'),
(12, 18, '2026-11-24 23:18:47'),
(12, 19, '2026-11-24 23:18:51'),
(13, 5, '2026-11-25 23:58:18'),
(13, 8, '2026-11-25 23:58:27'),
(13, 11, '2026-11-25 23:58:33'),
(13, 13, '2026-11-25 23:58:23'),
(14, 5, '2026-11-26 17:17:46'),
(14, 8, '2026-11-26 17:17:51'),
(14, 11, '2026-11-26 17:17:54'),
(14, 13, '2026-11-26 17:17:48'),
(17, 5, '2026-11-27 00:45:29'),
(17, 8, '2026-11-27 00:44:55'),
(17, 11, '2026-11-26 23:16:46'),
(17, 13, '2026-11-27 01:06:47'),
(19, 5, '2026-11-27 00:20:03'),
(19, 8, '2026-11-27 00:20:06'),
(19, 10, '2026-11-27 00:20:46'),
(19, 13, '2026-11-27 00:19:57'),
(20, 5, '2026-11-27 00:23:44'),
(20, 8, '2026-11-27 00:23:48'),
(20, 10, '2026-11-27 00:23:51'),
(20, 11, '2026-11-27 00:23:38'),
(20, 13, '2026-11-27 00:23:35'),
(21, 5, '2026-11-27 01:08:05'),
(21, 8, '2026-11-27 01:08:39'),
(21, 13, '2026-11-27 01:08:43'),
(22, 5, '2026-11-27 01:52:54'),
(22, 8, '2026-11-27 01:52:49'),
(22, 11, '2026-11-27 01:52:58'),
(22, 13, '2026-11-27 01:52:43'),
(23, 10, '2026-11-27 21:56:36'),
(23, 11, '2026-11-27 21:56:33'),
(23, 16, '2026-11-27 21:56:41'),
(24, 13, '2026-11-28 02:57:19'),
(26, 5, '2026-11-28 02:57:45'),
(26, 8, '2026-11-28 02:58:07'),
(26, 10, '2026-11-28 02:58:15'),
(26, 13, '2026-11-28 02:57:48'),
(27, 5, '2026-11-28 02:58:29'),
(27, 8, '2026-11-28 02:58:43'),
(27, 10, '2026-11-28 02:58:40'),
(27, 11, '2026-11-28 02:58:38'),
(27, 13, '2026-11-28 02:58:32'),
(28, 4, '2026-11-30 01:48:24'),
(28, 6, '2026-11-30 01:48:26'),
(28, 8, '2026-11-30 01:48:51'),
(28, 10, '2026-11-30 01:48:48'),
(28, 11, '2026-11-30 01:48:30'),
(28, 13, '2026-11-30 01:48:39'),
(29, 4, '2026-11-30 01:49:13'),
(29, 6, '2026-11-30 01:49:15'),
(29, 8, '2026-11-30 01:49:22'),
(29, 10, '2026-11-30 01:49:26'),
(29, 11, '2026-11-30 01:49:17'),
(29, 13, '2026-11-30 01:49:28'),
(30, 6, '2026-11-30 02:11:50'),
(30, 8, '2026-11-30 02:11:42'),
(30, 10, '2026-11-30 02:11:32'),
(30, 13, '2026-11-30 02:11:35'),
(30, 14, '2026-11-30 02:11:47'),
(31, 5, '2026-11-30 02:46:10'),
(31, 8, '2026-11-30 02:46:37'),
(31, 10, '2026-11-30 02:46:03'),
(31, 11, '2026-11-30 02:45:55'),
(31, 13, '2026-11-30 02:45:48');

-- --------------------------------------------------------

--
-- Table structure for table `phieu_bieu_quyet`
--

DROP TABLE IF EXISTS `phieu_bieu_quyet`;
CREATE TABLE IF NOT EXISTS `phieu_bieu_quyet` (
  `phieu_bieu_quyet_id` int NOT NULL AUTO_INCREMENT,
  `bieu_quyet_id` int NOT NULL,
  `lua_chon_id` int NOT NULL,
  `nguoi_dung_id` int DEFAULT NULL,
  `ma_phieu` char(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thoi_gian_bieu_quyet` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ly_do_khong_dong_y` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`phieu_bieu_quyet_id`),
  UNIQUE KEY `uk_phieu_bieu_quyet_ma_phieu` (`bieu_quyet_id`,`ma_phieu`),
  KEY `idx_phieu_bieu_quyet_lua_chon` (`lua_chon_id`),
  KEY `idx_phieu_bieu_quyet_nguoi_dung` (`bieu_quyet_id`,`nguoi_dung_id`),
  KEY `fk_phieu_bieu_quyet_lua_chon` (`lua_chon_id`,`bieu_quyet_id`),
  KEY `fk_phieu_bieu_quyet_nguoi_dung` (`nguoi_dung_id`)
) ENGINE=InnoDB AUTO_INCREMENT=137 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `phieu_bieu_quyet`
--

INSERT INTO `phieu_bieu_quyet` (`phieu_bieu_quyet_id`, `bieu_quyet_id`, `lua_chon_id`, `nguoi_dung_id`, `ma_phieu`, `thoi_gian_bieu_quyet`, `ly_do_khong_dong_y`) VALUES
(1, 701, 801, 8, NULL, '2026-11-11 16:10:26', NULL),
(2, 705, 813, 13, NULL, '2026-11-13 14:38:59', NULL),
(3, 709, 825, 13, NULL, '2026-11-13 15:19:50', NULL),
(4, 709, 825, 8, NULL, '2026-11-13 15:20:49', NULL),
(5, 710, 828, 8, NULL, '2026-11-13 15:23:12', NULL),
(6, 710, 828, 13, NULL, '2026-11-13 15:23:28', NULL),
(7, 711, 831, 13, NULL, '2026-11-13 15:26:01', NULL),
(8, 711, 831, 8, NULL, '2026-11-13 15:26:21', NULL),
(9, 712, 835, 8, NULL, '2026-11-13 15:43:54', NULL),
(10, 718, 852, 14, NULL, '2026-11-13 16:07:14', NULL),
(11, 720, 858, 4, NULL, '2026-11-14 00:32:24', NULL),
(12, 720, 859, 5, NULL, '2026-11-14 00:32:56', NULL),
(13, 720, 858, 6, NULL, '2026-11-14 00:33:12', NULL),
(14, 720, 860, 11, NULL, '2026-11-14 00:33:45', NULL),
(15, 721, 863, 4, NULL, '2026-11-14 00:37:21', NULL),
(16, 721, 862, 5, NULL, '2026-11-14 00:37:44', NULL),
(17, 721, 861, 11, NULL, '2026-11-14 00:38:33', NULL),
(18, 724, 870, 14, NULL, '2026-11-18 00:02:26', NULL),
(19, 724, 872, 12, NULL, '2026-11-18 00:02:48', NULL),
(20, 724, 870, 11, NULL, '2026-11-18 00:03:07', NULL),
(21, 724, 870, 8, NULL, '2026-11-18 00:04:14', NULL),
(22, 725, 873, 14, NULL, '2026-11-18 02:18:26', NULL),
(23, 725, 874, 12, NULL, '2026-11-18 02:18:40', NULL),
(24, 725, 875, 11, NULL, '2026-11-18 02:18:58', NULL),
(25, 725, 873, 10, NULL, '2026-11-18 02:19:22', NULL),
(26, 725, 874, 9, NULL, '2026-11-18 02:19:44', NULL),
(27, 726, 877, 14, NULL, '2026-11-18 15:48:02', NULL),
(28, 726, 876, 13, NULL, '2026-11-18 15:48:17', NULL),
(29, 726, 876, 12, NULL, '2026-11-18 15:48:39', NULL),
(30, 727, 879, 6, NULL, '2026-11-18 17:04:12', NULL),
(31, 727, 881, 14, NULL, '2026-11-18 17:04:17', NULL),
(32, 727, 880, 13, NULL, '2026-11-18 17:04:21', NULL),
(33, 729, 885, 10, NULL, '2026-11-18 21:07:19', NULL),
(34, 729, 885, 13, NULL, '2026-11-18 21:07:22', NULL),
(35, 729, 886, 14, NULL, '2026-11-18 21:07:27', NULL),
(36, 729, 887, 11, NULL, '2026-11-18 21:07:39', NULL),
(37, 730, 889, 13, NULL, '2026-11-18 21:08:54', NULL),
(38, 730, 888, 14, NULL, '2026-11-18 21:08:57', NULL),
(39, 731, 891, 16, NULL, '2026-11-20 22:05:23', NULL),
(40, 731, 893, 6, NULL, '2026-11-20 22:05:27', NULL),
(41, 731, 891, 15, NULL, '2026-11-20 22:05:32', NULL),
(42, 731, 893, 10, NULL, '2026-11-20 22:05:36', NULL),
(43, 732, 894, 13, NULL, '2026-11-21 14:08:48', NULL),
(44, 733, 897, 22, NULL, '2026-11-22 22:53:37', NULL),
(45, 733, 897, 23, NULL, '2026-11-22 22:53:45', NULL),
(46, 733, 897, 24, NULL, '2026-11-22 22:53:49', NULL),
(47, 733, 897, 25, NULL, '2026-11-22 22:53:52', NULL),
(48, 733, 897, 26, NULL, '2026-11-22 22:53:57', NULL),
(49, 733, 898, 17, NULL, '2026-11-22 22:54:01', NULL),
(50, 733, 898, 18, NULL, '2026-11-22 22:54:05', NULL),
(51, 733, 898, 19, NULL, '2026-11-22 22:54:09', NULL),
(52, 733, 898, 20, NULL, '2026-11-22 22:54:13', NULL),
(53, 733, 898, 21, NULL, '2026-11-22 22:54:17', NULL),
(54, 734, 900, 21, NULL, '2026-11-22 22:58:44', NULL),
(55, 734, 900, 23, NULL, '2026-11-22 22:58:48', NULL),
(56, 734, 901, 24, NULL, '2026-11-22 22:58:52', NULL),
(57, 734, 901, 25, NULL, '2026-11-22 22:58:55', NULL),
(58, 734, 901, 26, NULL, '2026-11-22 22:58:58', NULL),
(59, 734, 901, 17, NULL, '2026-11-22 22:59:02', NULL),
(60, 734, 901, 18, NULL, '2026-11-22 22:59:05', NULL),
(61, 734, 901, 19, NULL, '2026-11-22 22:59:10', NULL),
(62, 734, 901, 20, NULL, '2026-11-22 22:59:14', NULL),
(63, 734, 901, 22, NULL, '2026-11-22 22:59:22', NULL),
(64, 735, 904, 26, NULL, '2026-11-23 00:33:55', 'ko đồng ý , ngị quyết trống'),
(65, 735, 903, 17, NULL, '2026-11-23 00:34:05', NULL),
(66, 735, 904, 18, NULL, '2026-11-23 00:34:18', 'a'),
(67, 735, 905, 19, NULL, '2026-11-23 00:34:24', NULL),
(68, 735, 905, 20, NULL, '2026-11-23 00:34:28', NULL),
(69, 735, 904, 21, NULL, '2026-11-23 00:34:41', 'ko dồng ý  tôi ko thấy đc nội dung'),
(70, 735, 903, 22, NULL, '2026-11-23 00:34:47', NULL),
(71, 735, 904, 23, NULL, '2026-11-23 00:34:54', 'ko oke'),
(72, 735, 905, 24, NULL, '2026-11-23 00:34:59', NULL),
(73, 735, 904, 25, NULL, '2026-11-23 00:35:03', 'aaaaa'),
(74, 737, 909, 26, NULL, '2026-11-23 00:38:18', NULL),
(75, 737, 909, 17, NULL, '2026-11-23 00:38:21', NULL),
(76, 737, 909, 18, NULL, '2026-11-23 00:38:23', NULL),
(77, 737, 909, 19, NULL, '2026-11-23 00:38:27', NULL),
(78, 737, 909, 20, NULL, '2026-11-23 00:38:31', NULL),
(79, 737, 910, 21, NULL, '2026-11-23 00:38:43', 'ko đồng ý tbale thiếu ròi'),
(80, 737, 910, 22, NULL, '2026-11-23 00:38:50', 'tôi cũng dậy'),
(81, 737, 911, 23, NULL, '2026-11-23 00:38:54', NULL),
(82, 737, 911, 24, NULL, '2026-11-23 00:38:56', NULL),
(83, 737, 911, 25, NULL, '2026-11-23 00:38:58', NULL),
(84, 738, 912, 17, NULL, '2026-11-23 00:42:10', NULL),
(85, 738, 912, 18, NULL, '2026-11-23 00:42:12', NULL),
(86, 738, 913, 19, NULL, '2026-11-23 00:42:21', 'ko dồng ý'),
(87, 739, 916, 25, NULL, '2026-11-23 00:44:01', 'ko'),
(88, 739, 916, 26, NULL, '2026-11-23 00:44:13', 'v'),
(89, 739, 915, 24, NULL, '2026-11-23 00:44:17', NULL),
(90, 740, 918, 19, NULL, '2026-11-24 23:17:42', NULL),
(91, 740, 919, 18, NULL, '2026-11-24 23:17:47', NULL),
(92, 740, 918, 17, NULL, '2026-11-24 23:17:51', NULL),
(93, 741, 921, 17, NULL, '2026-11-24 23:20:00', NULL),
(94, 741, 921, 18, NULL, '2026-11-24 23:20:05', NULL),
(95, 741, 922, 19, NULL, '2026-11-24 23:20:13', 'ko đồng ý'),
(96, 742, 924, 17, NULL, '2026-11-25 00:10:13', NULL),
(97, 743, 928, 19, NULL, '2026-11-25 00:23:21', NULL),
(98, 743, 928, 18, NULL, '2026-11-25 00:23:24', NULL),
(99, 743, 927, 17, NULL, '2026-11-25 00:23:27', NULL),
(100, 745, 932, 11, NULL, '2026-11-25 23:59:28', NULL),
(101, 745, 932, 8, NULL, '2026-11-25 23:59:37', NULL),
(102, 745, 933, 13, NULL, '2026-11-25 23:59:43', NULL),
(103, 745, 934, 5, NULL, '2026-11-25 23:59:47', NULL),
(104, 746, 935, 10, NULL, '2026-11-27 21:55:04', NULL),
(105, 746, 936, 16, NULL, '2026-11-27 21:55:21', NULL),
(106, 747, 938, 10, NULL, '2026-11-27 21:55:55', NULL),
(107, 747, 938, 16, NULL, '2026-11-27 21:55:59', NULL),
(108, 748, 940, 10, NULL, '2026-11-27 21:58:21', NULL),
(109, 748, 941, 16, NULL, '2026-11-27 21:58:39', 'ko đồng ý đây là danh sách sv ,à'),
(110, 749, 944, 10, NULL, '2026-11-27 21:59:48', NULL),
(111, 749, 944, 16, NULL, '2026-11-27 21:59:54', NULL),
(112, 750, 945, 13, NULL, '2026-11-28 02:53:48', NULL),
(113, 750, 945, 11, NULL, '2026-11-28 02:53:52', NULL),
(114, 750, 945, 10, NULL, '2026-11-28 02:53:59', NULL),
(115, 750, 946, 8, NULL, '2026-11-28 02:54:03', NULL),
(116, 751, 948, 13, NULL, '2026-11-28 02:54:42', NULL),
(117, 751, 949, 11, NULL, '2026-11-28 02:54:45', NULL),
(118, 751, 948, 8, NULL, '2026-11-28 02:54:49', NULL),
(119, 751, 948, 10, NULL, '2026-11-28 02:54:51', NULL),
(120, 752, 952, 10, NULL, '2026-11-28 02:56:10', NULL),
(121, 752, 950, 8, NULL, '2026-11-28 02:56:14', NULL),
(122, 752, 952, 13, NULL, '2026-11-28 02:56:18', NULL),
(123, 752, 951, 11, NULL, '2026-11-28 02:56:23', 'ko chịu'),
(124, 753, 953, 6, NULL, '2026-11-30 01:46:06', NULL),
(125, 753, 953, 4, NULL, '2026-11-30 01:46:13', NULL),
(126, 753, 953, 11, NULL, '2026-11-30 01:46:16', NULL),
(127, 753, 953, 13, NULL, '2026-11-30 01:46:23', NULL),
(128, 753, 954, 10, NULL, '2026-11-30 01:46:31', NULL),
(129, 753, 953, 8, NULL, '2026-11-30 01:46:34', NULL),
(130, 754, 955, 11, NULL, '2026-11-30 02:09:34', NULL),
(131, 754, 955, 13, NULL, '2026-11-30 02:09:39', NULL),
(132, 754, 955, 10, NULL, '2026-11-30 02:09:50', NULL),
(133, 754, 955, 8, NULL, '2026-11-30 02:09:53', NULL),
(134, 754, 957, 6, NULL, '2026-11-30 02:10:01', NULL),
(135, 754, 956, 4, NULL, '2026-11-30 02:10:06', 'aaaaa'),
(136, 754, 956, 14, NULL, '2026-11-30 02:10:10', 'aaaaa');

-- --------------------------------------------------------

--
-- Table structure for table `phong_ban`
--

DROP TABLE IF EXISTS `phong_ban`;
CREATE TABLE IF NOT EXISTS `phong_ban` (
  `phong_ban_id` int NOT NULL AUTO_INCREMENT,
  `ten_phong_ban` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `truong_phong_id` int DEFAULT NULL COMMENT 'Nguoi dung duoc phan cong lam truong phong',
  `mo_ta` text COLLATE utf8mb4_unicode_ci,
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOAT_DONG',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`phong_ban_id`),
  UNIQUE KEY `uk_phong_ban_ten` (`ten_phong_ban`),
  UNIQUE KEY `uk_phong_ban_truong_phong` (`truong_phong_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `phong_ban`
--

INSERT INTO `phong_ban` (`phong_ban_id`, `ten_phong_ban`, `truong_phong_id`, `mo_ta`, `trang_thai`, `ngay_tao`) VALUES
(1, 'Văn phòng', 5, 'Phòng ban quản lý và điều phối công việc', 'HOAT_DONG', '2026-10-31 02:21:02'),
(2, 'Phòng Hành chính - Tổng hợp', 8, 'Phòng ban mẫu phục vụ kiểm thử hệ thống', 'HOAT_DONG', '2026-10-31 02:22:04'),
(3, 'Phòng Nội vụ', 11, 'Tham mưu và thực hiện công tác nội vụ', 'HOAT_DONG', '2026-10-31 23:17:01');

-- --------------------------------------------------------

--
-- Table structure for table `phong_hop`
--

DROP TABLE IF EXISTS `phong_hop`;
CREATE TABLE IF NOT EXISTS `phong_hop` (
  `phong_hop_id` int NOT NULL AUTO_INCREMENT,
  `ten_phong_hop` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vi_tri` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `suc_chua` int NOT NULL DEFAULT '1',
  `mo_ta` text COLLATE utf8mb4_unicode_ci,
  `trang_thai` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SAN_SANG',
  PRIMARY KEY (`phong_hop_id`),
  UNIQUE KEY `uk_phong_hop_ten` (`ten_phong_hop`)
) ;

--
-- Dumping data for table `phong_hop`
--

INSERT INTO `phong_hop` (`phong_hop_id`, `ten_phong_hop`, `vi_tri`, `suc_chua`, `mo_ta`, `trang_thai`) VALUES
(1, 'Phòng họp A2', 'Tầng 2', 24, NULL, 'SAN_SANG'),
(2, 'Hội trường B', 'Tầng 1', 80, NULL, 'SAN_SANG'),
(3, 'Phòng họp C', 'Tầng 3', 12, NULL, 'BAO_TRI');

-- --------------------------------------------------------

--
-- Table structure for table `quyen_tai_lieu_khach`
--

DROP TABLE IF EXISTS `quyen_tai_lieu_khach`;
CREATE TABLE IF NOT EXISTS `quyen_tai_lieu_khach` (
  `khach_moi_cuoc_hop_id` int NOT NULL,
  `tai_lieu_id` int NOT NULL,
  PRIMARY KEY (`khach_moi_cuoc_hop_id`,`tai_lieu_id`),
  KEY `fk_qtlk_tai_lieu` (`tai_lieu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `quyen_tai_lieu_khach`
--

INSERT INTO `quyen_tai_lieu_khach` (`khach_moi_cuoc_hop_id`, `tai_lieu_id`) VALUES
(17, 1091),
(18, 1097);

-- --------------------------------------------------------

--
-- Table structure for table `tai_lieu_chia_se_khach`
--

DROP TABLE IF EXISTS `tai_lieu_chia_se_khach`;
CREATE TABLE IF NOT EXISTS `tai_lieu_chia_se_khach` (
  `tai_lieu_id` int NOT NULL,
  PRIMARY KEY (`tai_lieu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tai_lieu_cuoc_hop`
--

DROP TABLE IF EXISTS `tai_lieu_cuoc_hop`;
CREATE TABLE IF NOT EXISTS `tai_lieu_cuoc_hop` (
  `tai_lieu_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_hop_id` int NOT NULL,
  `nguoi_tai_len_id` int NOT NULL,
  `ten_tai_lieu` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `loai_tai_lieu` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TAI_LIEU_DAU_VAO',
  `ten_file_goc` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duong_dan_file` varchar(700) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dinh_dang_file` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dung_luong_byte` bigint DEFAULT NULL,
  `noi_dung_van_ban` longtext COLLATE utf8mb4_unicode_ci,
  `trang_thai_xu_ly` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHUA_XU_LY',
  `mo_ta` text COLLATE utf8mb4_unicode_ci,
  `ngay_tai_len` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `de_xuat_id` int DEFAULT NULL,
  PRIMARY KEY (`tai_lieu_id`),
  KEY `idx_tai_lieu_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_tai_lieu_loai` (`loai_tai_lieu`),
  KEY `idx_tai_lieu_nguoi_tai` (`nguoi_tai_len_id`),
  KEY `idx_tai_lieu_de_xuat` (`de_xuat_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1102 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tai_lieu_cuoc_hop`
--

INSERT INTO `tai_lieu_cuoc_hop` (`tai_lieu_id`, `cuoc_hop_id`, `nguoi_tai_len_id`, `ten_tai_lieu`, `loai_tai_lieu`, `ten_file_goc`, `duong_dan_file`, `dinh_dang_file`, `dung_luong_byte`, `noi_dung_van_ban`, `trang_thai_xu_ly`, `mo_ta`, `ngay_tai_len`, `de_xuat_id`) VALUES
(1001, 107, 6, 'Ghi chú tổng kết', 'TAI_LIEU_DAU_VAO', NULL, NULL, NULL, NULL, 'Thống nhất lập bảng theo dõi hồ sơ và cập nhật hằng tuần.', 'CHUA_XU_LY', NULL, '2026-11-12 15:45:26', NULL),
(1002, 103, 6, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'KET_LUAN_CUOC_HOP', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-7759979654954865229.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-12 17:20:41', NULL),
(1003, 103, 6, 'Chuong_1_2_3_Quan_ly_cuoc_hop.docx', 'KET_LUAN_CUOC_HOP', 'Chuong_1_2_3_Quan_ly_cuoc_hop.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-16138866217488685999.docx', 'docx', 77579, NULL, 'CHUA_XU_LY', NULL, '2026-11-12 17:21:03', NULL),
(1004, 111, 10, 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'KE_HOACH_CUOC_HOP', 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\8d0d281c-d91c-459f-84b5-cfbaeb87095a10852525514031625659.docx', 'docx', 60231, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 00:20:24', NULL),
(1005, 111, 10, 'CV_Lu_Chi_Thanh_dieu_chinh.pdf', 'KE_HOACH_CUOC_HOP', 'CV_Lu_Chi_Thanh_dieu_chinh.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\770a243a-9b4b-49c2-b06c-2963417f2a897266605652216838456.pdf', 'pdf', 75757, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 00:21:36', NULL),
(1006, 111, 10, 'Lu-Chi-Thanh-Tester.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-Tester.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-10923677748166360871.pdf', 'pdf', 244344, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 00:40:30', NULL),
(1007, 112, 10, 'Lư Chí Thanh.docx', 'KE_HOACH_CUOC_HOP', 'Lư Chí Thanh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\10eae722-cac3-4864-af30-39c04771aa7c5881491298879340202.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 11:31:54', NULL),
(1008, 101, 6, 'Lư Chí Thanh.docx', 'KE_HOACH_CUOC_HOP', 'Lư Chí Thanh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\994b07c8-b4ed-4356-a753-2a2c2e5142e515908223125421366848.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 11:34:24', NULL),
(1009, 113, 10, 'Lư Chí Thanh.docx', 'KE_HOACH_CUOC_HOP', 'Lư Chí Thanh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\28d6bbb8-6ade-4dfa-918d-2df33f2fd3e39736216004346378734.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 13:14:48', NULL),
(1010, 114, 10, 'post_dslvtn_4.xlsx', 'KE_HOACH_CUOC_HOP', 'post_dslvtn_4.xlsx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\31b4d93a-1f9f-4ff1-bca1-43f5729e58f014019084596093799721.xlsx', 'xlsx', 32095, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 15:16:07', NULL),
(1011, 114, 10, 'Lư Chí Thanh.docx', 'KE_HOACH_CUOC_HOP', 'Lư Chí Thanh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\46cec961-f1ad-4e08-b221-e04be8abcdf8982040069513927085.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 15:16:12', NULL),
(1012, 114, 10, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\72482155-40e3-4e68-853e-1d9a7b588e9f4725848971966105208.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 15:18:40', NULL),
(1013, 105, 6, 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-4238731256343833722.pdf', 'pdf', 249321, NULL, 'CHUA_XU_LY', NULL, '2026-11-14 15:28:04', NULL),
(1014, 114, 10, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\26829553-b411-490b-bf35-0b791425f059421691585514436564.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-16 01:31:39', NULL),
(1015, 115, 10, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\b5f8a16d-f14f-4d8e-abbf-102b5ee9b05416687042681495234053.docx', 'docx', 19291, NULL, 'CHUA_XU_LY', NULL, '2026-11-17 23:05:36', NULL),
(1016, 116, 10, 'TLANDROID (1).docx', 'KE_HOACH_CUOC_HOP', 'TLANDROID (1).docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\50df5fb6-dbfb-4f6c-8e2e-94df497f25017050623534463325422.docx', 'docx', 1390386, NULL, 'CHUA_XU_LY', NULL, '2026-11-17 23:48:24', NULL),
(1017, 116, 10, 'post_dslvtn_4.xlsx', 'KE_HOACH_CUOC_HOP', 'post_dslvtn_4.xlsx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\65aa2644-3a87-47ac-bc28-87d32bebbbd612439478237404941872.xlsx', 'xlsx', 32095, NULL, 'CHUA_XU_LY', NULL, '2026-11-17 23:48:29', NULL),
(1018, 116, 13, 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'KET_LUAN_CUOC_HOP', 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-15561491042811805944.docx', 'docx', 60231, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 00:18:14', NULL),
(1019, 116, 13, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-15827031500240071523.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 00:18:23', NULL),
(1020, 116, 13, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-3009926687446604433.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 00:25:35', NULL),
(1021, 116, 13, 'Lu-Chi-Thanh-BACKEND-.pdf', 'BIEN_BAN_CUOC_HOP', 'Lu-Chi-Thanh-BACKEND-.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-2883584812340626352.pdf', 'pdf', 138148, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 00:55:56', NULL),
(1022, 117, 6, 'Đặc Tả.docx', 'KE_HOACH_CUOC_HOP', 'Đặc Tả.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\d854f083-572e-47f3-9d78-088a6e7535c24995737970343542766.docx', 'docx', 38804, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 01:25:41', NULL),
(1023, 117, 6, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\a9c5f1f8-d9b2-4e9f-8e67-f8149549d19a8383017649146484341.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 01:43:29', NULL),
(1024, 117, 6, 'Diem.xlsx', 'KE_HOACH_CUOC_HOP', 'Diem.xlsx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\474991a7-25a5-4fa9-90c8-cac5bb3c080812453985543591823416.xlsx', 'xlsx', 44502, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 01:51:02', NULL),
(1025, 117, 6, 'lich-gap-gv-huong-dan-lvtn-t10_2026.xlsx', 'KE_HOACH_CUOC_HOP', 'lich-gap-gv-huong-dan-lvtn-t10_2026.xlsx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\4e71438e-ca0f-4d3b-a9de-1b8fe1a2f34e16942346525675568362.xlsx', 'xlsx', 12784, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 01:58:30', NULL),
(1026, 117, 6, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\1e1ff6e2-afb5-4592-b24f-c853e0bc8ff812279515472182919266.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 02:00:32', NULL),
(1027, 117, 6, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'BIEN_BAN_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-7664683340893020044.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 02:23:32', NULL),
(1028, 115, 10, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KET_LUAN_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-469966755935427224.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 15:36:21', NULL),
(1029, 114, 10, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'BIEN_BAN_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-12423436035692137027.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 15:50:36', NULL),
(1030, 114, 10, 'Chuong_1_2_3_Quan_ly_cuoc_hop.docx', 'KET_LUAN_CUOC_HOP', 'Chuong_1_2_3_Quan_ly_cuoc_hop.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-11553751666757009824.docx', 'docx', 77579, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 15:51:18', NULL),
(1031, 113, 12, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'BIEN_BAN_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-10082317489106512763.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 16:39:27', NULL),
(1032, 113, 12, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'KET_LUAN_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-12133208924306190191.docx', 'docx', 19291, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 16:40:18', NULL),
(1033, 118, 10, 'Lu-Chi-Thanh-Backend.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-Backend.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\3c1faebb-9e82-4293-a3f2-455a80e68e6b12611370402280463401.pdf', 'pdf', 238194, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 16:56:54', NULL),
(1034, 118, 5, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'BIEN_BAN_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-8886065973774147964.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 17:14:34', NULL),
(1035, 118, 5, 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'BIEN_BAN_CUOC_HOP', 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-15026861958767629525.docx', 'docx', 60231, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 17:19:21', NULL),
(1036, 118, 5, 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-9020293947831556914.pdf', 'pdf', 249321, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 17:20:09', NULL),
(1037, 119, 10, 'TLANDROID (1).docx', 'KE_HOACH_CUOC_HOP', 'TLANDROID (1).docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\7b85bfe6-d289-40eb-9ee0-1754b18446b618397158512042015071.docx', 'docx', 1390386, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 20:10:37', NULL),
(1038, 119, 10, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-17556947170766347840.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 20:24:57', NULL),
(1039, 120, 10, 'Android.docx', 'KE_HOACH_CUOC_HOP', 'Android.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\f8117114-ed06-4a21-8104-fdc78a57238c11787276892665391883.docx', 'docx', 917791, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 20:49:44', NULL),
(1040, 120, 10, 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'BIEN_BAN_CUOC_HOP', 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-15144341366235430558.pdf', 'pdf', 249321, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 21:10:23', NULL),
(1041, 120, 10, 'Lu-Chi-Thanh-Tester.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-Tester.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-14258982599475036278.pdf', 'pdf', 244344, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 21:12:29', NULL),
(1042, 122, 10, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\34ab7b4a-e790-4ed0-9c27-a49751d7cc469740916820127800975.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-18 23:01:46', NULL),
(1043, 127, 10, 'Lu-Chi-Thanh-BACKEND-.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-BACKEND-.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\70d83c98-f025-4620-8a3e-27e94459ef9a17977517703675475861.pdf', 'pdf', 138148, NULL, 'CHUA_XU_LY', NULL, '2026-11-20 15:23:28', NULL),
(1044, 127, 15, 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'BIEN_BAN_CUOC_HOP', 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\bien-ban-cuoc-hop\\tai-lieu-2026975314473234960.pdf', 'pdf', 249321, NULL, 'CHUA_XU_LY', NULL, '2026-11-20 22:06:40', NULL),
(1045, 129, 6, 'Lu-Chi-Thanh-BACKEND-.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-BACKEND-.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\c0245c7f-4ede-4cb4-8647-14e49e7f4bb75292750747253243044.pdf', 'pdf', 138148, NULL, 'CHUA_XU_LY', NULL, '2026-11-21 00:08:37', NULL),
(1046, 130, 10, 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-TopCV.vn-helpdesk.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\8e97705e-65fa-45f3-a9ef-02bc2315853210255233085762785220.pdf', 'pdf', 249321, NULL, 'CHUA_XU_LY', NULL, '2026-11-21 13:52:41', NULL),
(1047, 132, 6, 'Lu-Chi-Thanh-Tester.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-Tester.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\d6921821-f214-4c1c-af1c-505b7c7c415e242434068853798456.pdf', 'pdf', 244344, NULL, 'CHUA_XU_LY', NULL, '2026-11-21 14:00:38', NULL),
(1048, 134, 6, 'Lư Chí Thanh.docx', 'KE_HOACH_CUOC_HOP', 'Lư Chí Thanh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\82d58dd6-6ba8-4729-84d7-a102c43e85068287484877387293638.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', NULL, '2026-11-22 23:12:33', NULL),
(1049, 135, 6, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\d3447564-6b14-4190-bd12-8076ff6a7c2c12781148100788242482.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:12:10', NULL),
(1050, 135, 4, 'Unnamed1.PDF', 'NGHI_QUYET', 'Unnamed1.PDF', 'uploads\\nghi-quyet\\tai-lieu-13223465865414485152.pdf', 'pdf', 1203, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:15:42', NULL),
(1051, 135, 6, 'Unnamed1.PDF', 'NGHI_QUYET', 'Unnamed1.PDF', 'uploads\\nghi-quyet\\tai-lieu-8305982190862303205.pdf', 'pdf', 1203, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:32:30', NULL),
(1052, 135, 6, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'NGHI_QUYET', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\nghi-quyet\\tai-lieu-865591087896741190.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:36:36', NULL),
(1053, 135, 6, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'NGHI_QUYET', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\nghi-quyet\\tai-lieu-15047699125329772080.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:37:40', NULL),
(1054, 135, 6, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'NGHI_QUYET', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\nghi-quyet\\tai-lieu-8014788748171396209.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:42:52', NULL),
(1055, 136, 6, 'Lu-Chi-Thanh-BACKEND-.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-BACKEND-.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\e86d1eb1-27ee-4a38-91e7-ef71f9e7225f2680731866649039273.pdf', 'pdf', 138148, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:46:57', NULL),
(1056, 136, 6, 'Lư Chí Thanh- DH52201447.doc', 'CHIA_SE_KHACH_NGOAI', 'Lư Chí Thanh- DH52201447.doc', 'uploads\\chia-se-khach-ngoai\\tai-lieu-17297457611976333183.doc', 'doc', 35328, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:47:54', NULL),
(1057, 136, 6, 'Lư Chí Thanh.docx', 'KE_HOACH_CUOC_HOP', 'Lư Chí Thanh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\e37408b3-653c-47ea-9905-ad5ad4785a6217653218660398044056.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:49:14', NULL),
(1058, 136, 6, 'Lu-Chi-Thanh-Tester.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-Tester.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\dd661385-13b9-4b1d-ad52-f5ff679e2df97323626964798922373.pdf', 'pdf', 244344, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:49:23', NULL),
(1059, 136, 6, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'CHIA_SE_KHACH_NGOAI', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'uploads\\chia-se-khach-ngoai\\tai-lieu-11192700011731466127.docx', 'docx', 19291, NULL, 'CHUA_XU_LY', NULL, '2026-11-23 00:51:07', NULL),
(1060, 136, 4, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'NGHI_QUYET', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\nghi-quyet\\tai-lieu-113686853017132824.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-24 23:06:17', NULL),
(1061, 136, 17, 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'TAI_LIEU_TRONG_CUOC_HOP', 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-18288760637925276586.docx', 'docx', 60231, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 00:41:25', NULL),
(1062, 136, 4, 'Unnamed1.PDF', 'TAI_LIEU_TRONG_CUOC_HOP', 'Unnamed1.PDF', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-11326692977503696373.pdf', 'pdf', 1203, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 00:42:42', NULL),
(1063, 136, 18, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'TAI_LIEU_TRONG_CUOC_HOP', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-16250408027723954868.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 00:42:53', NULL),
(1064, 136, 17, 'Diem.xlsx', 'TAI_LIEU_TRONG_CUOC_HOP', 'Diem.xlsx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-9729370345422936390.xlsx', 'xlsx', 44502, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 00:43:13', NULL),
(1065, 136, 4, 'Lư Chí Thanh.docx', 'TAI_LIEU_TRONG_CUOC_HOP', 'Lư Chí Thanh.docx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-2557547318899281706.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', 'abc die', '2026-11-25 00:55:29', NULL),
(1066, 136, 4, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'NGHI_QUYET', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\nghi-quyet\\tai-lieu-15135586351225275524.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 00:59:56', NULL),
(1067, 136, 6, 'Diem.xlsx', 'TAI_LIEU_TRONG_CUOC_HOP', 'Diem.xlsx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-13356150909813321730.xlsx', 'xlsx', 44502, NULL, 'CHUA_XU_LY', 'danh sách excel', '2026-11-25 01:34:54', NULL),
(1068, 137, 6, 'Lu-Chi-Thanh-Tester.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-Tester.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\28c3bb4c-34d0-497d-8fcb-7816fff1f37714535337696356544478.pdf', 'pdf', 244344, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 19:54:08', NULL),
(1069, 137, 6, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'CHIA_SE_KHACH_NGOAI', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'uploads\\chia-se-khach-ngoai\\tai-lieu-8402126226538063080.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 20:02:45', NULL),
(1070, 138, 6, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\fb1628e4-a56d-46f8-817c-7a7d748494a68777801715301118755.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 20:32:50', NULL),
(1071, 138, 6, 'Android.docx', 'CHIA_SE_KHACH_NGOAI', 'Android.docx', 'uploads\\chia-se-khach-ngoai\\tai-lieu-6642863192963980413.docx', 'docx', 917791, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 20:35:57', NULL),
(1072, 139, 13, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\7dc1dfb4-d34f-4b24-a815-34a30b894f8d12655470584576223740.docx', 'docx', 19291, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 23:52:49', NULL),
(1073, 139, 13, 'CV_Lu_Chi_Thanh_dieu_chinh.pdf', 'NGHI_QUYET', 'CV_Lu_Chi_Thanh_dieu_chinh.pdf', 'uploads\\nghi-quyet\\tai-lieu-1606178301166141948.pdf', 'pdf', 75757, NULL, 'CHUA_XU_LY', NULL, '2026-11-25 23:56:03', NULL),
(1074, 139, 11, 'Lư Chí Thanh- DH52201447.doc', 'TAI_LIEU_TRONG_CUOC_HOP', 'Lư Chí Thanh- DH52201447.doc', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-1201455788253322565.doc', 'doc', 35328, NULL, 'CHUA_XU_LY', NULL, '2026-11-26 00:00:22', NULL),
(1075, 139, 11, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'TAI_LIEU_TRONG_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-2877538071970492253.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-26 00:00:38', NULL),
(1076, 139, 11, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'TAI_LIEU_TRONG_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh.docx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-5052854790336300417.docx', 'docx', 19291, NULL, 'CHUA_XU_LY', NULL, '2026-11-26 00:00:53', NULL),
(1077, 139, 5, 'TLANDROID (1).docx', 'TAI_LIEU_TRONG_CUOC_HOP', 'TLANDROID (1).docx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-7897550707007048064.docx', 'docx', 1390386, NULL, 'CHUA_XU_LY', NULL, '2026-11-26 00:01:15', NULL),
(1078, 141, 13, 'Danh sach cac de tai LV.pdf', 'KE_HOACH_CUOC_HOP', 'Danh sach cac de tai LV.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\d5db62f4-fc5a-4ed3-9577-e922aaf271601154255910408944836.pdf', 'pdf', 296083, NULL, 'CHUA_XU_LY', NULL, '2026-11-26 16:35:04', NULL),
(1079, 141, 11, 'Danh sach cac de tai LV.pdf', 'TAI_LIEU_TRONG_CUOC_HOP', 'Danh sach cac de tai LV.pdf', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-11643821628950142964.pdf', 'pdf', 296083, NULL, 'CHUA_XU_LY', NULL, '2026-11-26 17:18:04', NULL),
(1080, 142, 10, 'Danh sach cac de tai LV.pdf', 'KE_HOACH_CUOC_HOP', 'Danh sach cac de tai LV.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\fcfdbe7d-639e-49bf-bcbe-5c85bd451cf913571720205254196789.pdf', 'pdf', 296083, NULL, 'CHUA_XU_LY', NULL, '2026-11-27 21:49:19', NULL),
(1081, 142, 11, 'Danh sach cac de tai LV.pdf', 'NGHI_QUYET', 'Danh sach cac de tai LV.pdf', 'uploads\\nghi-quyet\\tai-lieu-12166796777099993273.pdf', 'pdf', 296083, NULL, 'CHUA_XU_LY', NULL, '2026-11-27 21:57:06', NULL),
(1082, 142, 11, 'Unnamed1.PDF', 'NGHI_QUYET', 'Unnamed1.PDF', 'uploads\\nghi-quyet\\tai-lieu-14140988662908221554.pdf', 'pdf', 1203, NULL, 'CHUA_XU_LY', NULL, '2026-11-27 21:57:33', NULL),
(1083, 142, 10, 'Lư Chí Thanh- DH52201447.doc', 'TAI_LIEU_TRONG_CUOC_HOP', 'Lư Chí Thanh- DH52201447.doc', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-11438982914328312041.doc', 'doc', 35328, NULL, 'CHUA_XU_LY', NULL, '2026-11-27 22:00:38', NULL),
(1084, 142, 10, 'Lư Chí Thanh.docx', 'TAI_LIEU_TRONG_CUOC_HOP', 'Lư Chí Thanh.docx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-7902591256667765090.docx', 'docx', 62122, NULL, 'CHUA_XU_LY', NULL, '2026-11-27 22:00:48', NULL),
(1085, 143, 6, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\a0bcca2b-49ca-48cd-ae50-d20128c892f4901126846049465939.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-28 00:14:12', NULL),
(1086, 143, 6, 'Lu-Chi-Thanh-BACKEND-.pdf', 'CHIA_SE_KHACH_NGOAI', 'Lu-Chi-Thanh-BACKEND-.pdf', 'uploads\\chia-se-khach-ngoai\\tai-lieu-14679106027733315089.pdf', 'pdf', 138148, NULL, 'CHUA_XU_LY', NULL, '2026-11-28 00:15:59', NULL),
(1087, 143, 6, 'TLANDROID (1).docx', 'CHIA_SE_KHACH_NGOAI', 'TLANDROID (1).docx', 'uploads\\chia-se-khach-ngoai\\tai-lieu-9672526817747449115.docx', 'docx', 1390386, NULL, 'CHUA_XU_LY', NULL, '2026-11-28 00:17:22', NULL),
(1088, 143, 6, 'Lu-Chi-Thanh-Backend.pdf', 'KET_LUAN_CUOC_HOP', 'Lu-Chi-Thanh-Backend.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ket-luan-cuoc-hop\\tai-lieu-2691293689359127290.pdf', 'pdf', 238194, NULL, 'CHUA_XU_LY', NULL, '2026-11-28 00:20:58', NULL),
(1089, 145, 5, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'NGHI_QUYET', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\nghi-quyet\\tai-lieu-5233166780483458588.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-28 02:55:23', NULL),
(1090, 146, 4, 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'DE_XUAT_CUOC_HOP', 'he_thong_quan_ly_va_to_chuc_cuoc_hop_cho_co_quan_hanh_chinh.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\de-xuat-cuoc-hop\\tai-lieu-18020412166220975442.docx', 'docx', 60231, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 01:08:30', 73),
(1091, 146, 6, 'Lu-Chi-Thanh-BACKEND-.pdf', 'CHIA_SE_KHACH_NGOAI', 'Lu-Chi-Thanh-BACKEND-.pdf', 'uploads\\chia-se-khach-ngoai\\tai-lieu-12734052703841830815.pdf', 'pdf', 138148, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 01:13:24', NULL),
(1092, 146, 6, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\1f933732-b211-45a0-9a5a-1b6b7c58d2cf10847233005513493817.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 01:40:42', NULL),
(1093, 146, 4, 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'NGHI_QUYET', 'ERD_quan_ly_cuoc_hop_24_bang.drawio.pdf', 'uploads\\nghi-quyet\\tai-lieu-1496256558004756728.pdf', 'pdf', 84231, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 01:42:06', NULL),
(1094, 146, 8, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'TAI_LIEU_TRONG_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'uploads\\tai-lieu-trong-cuoc-hop\\tai-lieu-4514941631751677738.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 01:47:31', NULL),
(1095, 147, 11, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'DE_XUAT_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\de-xuat-cuoc-hop\\tai-lieu-4188214577698095624.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 02:02:17', 74),
(1096, 147, 10, 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'KE_HOACH_CUOC_HOP', 'Đề cương đề tài – Hệ thống quản lý và hỗ trợ tổ chức cuộc họp thông minh - Copy.docx', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\e5ce12cf-3c72-4338-9f15-eaee6782152916444319119370686717.docx', 'docx', 20703, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 02:03:50', NULL),
(1097, 147, 10, 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'CHIA_SE_KHACH_NGOAI', 'Lu-Chi-Thanh-FULL-STACKpdf.pdf', 'uploads\\chia-se-khach-ngoai\\tai-lieu-10461130741980427999.pdf', 'pdf', 243988, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 02:06:22', NULL),
(1098, 147, 11, 'CV_Lu_Chi_Thanh_dieu_chinh.pdf', 'NGHI_QUYET', 'CV_Lu_Chi_Thanh_dieu_chinh.pdf', 'uploads\\nghi-quyet\\tai-lieu-15770606095308235968.pdf', 'pdf', 75757, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 02:09:10', NULL),
(1099, 148, 13, 'Lu-Chi-Thanh-Backend.pdf', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-Backend.pdf', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\bd21f0e6-04f0-47c0-a322-e0db9458314817600368466529852033.pdf', 'pdf', 238194, NULL, 'CHUA_XU_LY', NULL, '2026-11-30 02:22:03', NULL),
(1100, 152, 4, 'Lư Chí Thanh- DH52201447.doc', 'DE_XUAT_CUOC_HOP', 'Lư Chí Thanh- DH52201447.doc', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\de-xuat-cuoc-hop\\tai-lieu-10276953997331942990.doc', 'doc', 35328, NULL, 'CHUA_XU_LY', NULL, '2026-12-02 16:41:58', 79),
(1101, 152, 6, 'Lu-Chi-Thanh-Tester.PDF', 'KE_HOACH_CUOC_HOP', 'Lu-Chi-Thanh-Tester.PDF', 'D:\\HE_THONG_QUAN_LY_VA_HO_TRO_TO_CHUC_CUOC_HOP\\BE\\uploads\\ke-hoach-cuoc-hop\\70559dd2-9441-4296-b361-c294a842469d14589911599672431938.pdf', 'pdf', 244344, NULL, 'CHUA_XU_LY', NULL, '2026-12-02 16:42:51', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `thanh_vien_bieu_quyet`
--

DROP TABLE IF EXISTS `thanh_vien_bieu_quyet`;
CREATE TABLE IF NOT EXISTS `thanh_vien_bieu_quyet` (
  `bieu_quyet_id` int NOT NULL,
  `nguoi_dung_id` int NOT NULL,
  PRIMARY KEY (`bieu_quyet_id`,`nguoi_dung_id`),
  KEY `fk_tvbq_nguoi_dung` (`nguoi_dung_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `thanh_vien_bieu_quyet`
--

INSERT INTO `thanh_vien_bieu_quyet` (`bieu_quyet_id`, `nguoi_dung_id`) VALUES
(720, 4),
(721, 4),
(731, 4),
(753, 4),
(754, 4),
(720, 5),
(721, 5),
(726, 5),
(745, 5),
(750, 5),
(720, 6),
(721, 6),
(727, 6),
(731, 6),
(753, 6),
(754, 6),
(701, 8),
(704, 8),
(705, 8),
(706, 8),
(707, 8),
(708, 8),
(709, 8),
(710, 8),
(711, 8),
(712, 8),
(713, 8),
(714, 8),
(715, 8),
(716, 8),
(717, 8),
(718, 8),
(722, 8),
(723, 8),
(724, 8),
(726, 8),
(745, 8),
(750, 8),
(751, 8),
(752, 8),
(753, 8),
(754, 8),
(725, 9),
(722, 10),
(725, 10),
(727, 10),
(728, 10),
(729, 10),
(731, 10),
(746, 10),
(747, 10),
(748, 10),
(749, 10),
(750, 10),
(751, 10),
(752, 10),
(753, 10),
(754, 10),
(720, 11),
(721, 11),
(724, 11),
(725, 11),
(729, 11),
(730, 11),
(732, 11),
(745, 11),
(746, 11),
(748, 11),
(750, 11),
(751, 11),
(752, 11),
(753, 11),
(754, 11),
(724, 12),
(725, 12),
(726, 12),
(704, 13),
(705, 13),
(706, 13),
(707, 13),
(708, 13),
(709, 13),
(710, 13),
(711, 13),
(712, 13),
(713, 13),
(714, 13),
(715, 13),
(716, 13),
(717, 13),
(718, 13),
(722, 13),
(723, 13),
(726, 13),
(727, 13),
(729, 13),
(730, 13),
(732, 13),
(745, 13),
(750, 13),
(751, 13),
(752, 13),
(753, 13),
(754, 13),
(716, 14),
(717, 14),
(718, 14),
(722, 14),
(723, 14),
(724, 14),
(725, 14),
(726, 14),
(727, 14),
(729, 14),
(730, 14),
(754, 14),
(731, 15),
(731, 16),
(732, 16),
(746, 16),
(747, 16),
(748, 16),
(749, 16),
(733, 17),
(734, 17),
(735, 17),
(736, 17),
(737, 17),
(738, 17),
(740, 17),
(741, 17),
(742, 17),
(743, 17),
(733, 18),
(734, 18),
(735, 18),
(736, 18),
(737, 18),
(738, 18),
(740, 18),
(741, 18),
(742, 18),
(743, 18),
(733, 19),
(734, 19),
(735, 19),
(736, 19),
(737, 19),
(738, 19),
(740, 19),
(741, 19),
(742, 19),
(743, 19),
(733, 20),
(734, 20),
(735, 20),
(736, 20),
(737, 20),
(733, 21),
(734, 21),
(735, 21),
(736, 21),
(737, 21),
(733, 22),
(734, 22),
(735, 22),
(736, 22),
(737, 22),
(733, 23),
(734, 23),
(735, 23),
(736, 23),
(737, 23),
(733, 24),
(734, 24),
(735, 24),
(736, 24),
(737, 24),
(739, 24),
(733, 25),
(734, 25),
(735, 25),
(736, 25),
(737, 25),
(739, 25),
(733, 26),
(734, 26),
(735, 26),
(736, 26),
(737, 26),
(739, 26);

-- --------------------------------------------------------

--
-- Table structure for table `thanh_vien_cuoc_hop`
--

DROP TABLE IF EXISTS `thanh_vien_cuoc_hop`;
CREATE TABLE IF NOT EXISTS `thanh_vien_cuoc_hop` (
  `cuoc_hop_id` int NOT NULL,
  `nguoi_dung_id` int NOT NULL,
  `vai_tro_tai_cuoc_hop` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'THAM_DU',
  `trang_thai_moi` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHO_PHAN_HOI',
  `trang_thai_tham_du` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHUA_DIEM_DANH',
  `thoi_gian_diem_danh` datetime DEFAULT NULL,
  `thoi_gian_roi_cuoc_hop` datetime DEFAULT NULL,
  `ghi_chu` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thoi_gian_tu_diem_danh` datetime(6) DEFAULT NULL,
  `thoi_gian_doi_chieu_diem_danh` datetime(6) DEFAULT NULL,
  `ngay_moi` datetime DEFAULT NULL,
  PRIMARY KEY (`cuoc_hop_id`,`nguoi_dung_id`),
  KEY `idx_tvc_hop_nguoi_dung` (`nguoi_dung_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `thanh_vien_cuoc_hop`
--

INSERT INTO `thanh_vien_cuoc_hop` (`cuoc_hop_id`, `nguoi_dung_id`, `vai_tro_tai_cuoc_hop`, `trang_thai_moi`, `trang_thai_tham_du`, `thoi_gian_diem_danh`, `thoi_gian_roi_cuoc_hop`, `ghi_chu`, `thoi_gian_tu_diem_danh`, `thoi_gian_doi_chieu_diem_danh`, `ngay_moi`) VALUES
(101, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(102, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(103, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(103, 10, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-12 16:51:00', NULL, NULL, NULL, NULL, NULL),
(103, 11, 'THAM_DU', 'CHO_PHAN_HOI', 'VANG_MAT', '2026-11-12 16:51:09', NULL, NULL, NULL, NULL, NULL),
(103, 12, 'THAM_DU', 'CHO_PHAN_HOI', 'CO_MAT', '2026-11-12 16:51:11', NULL, NULL, NULL, NULL, NULL),
(103, 13, 'THAM_DU', 'CHO_PHAN_HOI', 'VANG_MAT', '2026-11-12 16:51:20', NULL, NULL, NULL, NULL, NULL),
(104, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(105, 1, 'THAM_DU', 'CHO_PHAN_HOI', 'VANG_MAT', '2026-11-12 17:59:42', NULL, NULL, NULL, NULL, NULL),
(105, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(105, 8, 'THAM_DU', 'TU_CHOI', 'CO_MAT', '2026-11-12 17:59:43', NULL, NULL, NULL, NULL, NULL),
(105, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-12 17:59:46', NULL, NULL, NULL, NULL, NULL),
(105, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-13 15:59:35', NULL, NULL, NULL, NULL, NULL),
(106, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(107, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(107, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-11 15:45:26', NULL, NULL, NULL, NULL, NULL),
(108, 5, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-11 17:45:26', NULL, NULL, NULL, NULL, NULL),
(108, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(109, 1, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(109, 6, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(109, 8, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(109, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(109, 13, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(110, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(111, 4, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-14 00:28:58', NULL, NULL, NULL, NULL, NULL),
(111, 5, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-14 00:29:08', NULL, NULL, NULL, NULL, NULL),
(111, 6, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-14 00:29:07', '2026-11-14 00:37:01', NULL, NULL, NULL, NULL),
(111, 9, 'THAM_DU', 'TU_CHOI', 'VANG_MAT', '2026-11-14 00:29:03', NULL, NULL, NULL, NULL, NULL),
(111, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(111, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-14 00:29:18', NULL, NULL, NULL, NULL, NULL),
(112, 6, 'THU_KY_LANH_DAO', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(112, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(113, 6, 'THU_KY_LANH_DAO', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(113, 8, 'THAM_DU', 'CHO_PHAN_HOI', 'VANG_MAT', '2026-11-18 16:35:22', NULL, NULL, NULL, NULL, NULL),
(113, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(113, 13, 'THAM_DU', 'CHO_PHAN_HOI', 'CO_MAT', '2026-11-18 16:35:27', NULL, NULL, NULL, NULL, NULL),
(113, 14, 'THAM_DU', 'CHO_PHAN_HOI', 'CO_MAT', '2026-11-18 16:35:23', NULL, NULL, NULL, NULL, NULL),
(114, 5, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 15:46:25', NULL, NULL, NULL, NULL, NULL),
(114, 6, 'THU_KY_LANH_DAO', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(114, 8, 'THAM_DU', 'TU_CHOI', 'CO_MAT', '2026-11-18 15:46:26', NULL, NULL, NULL, NULL, NULL),
(114, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(114, 12, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 15:46:26', NULL, NULL, NULL, NULL, NULL),
(114, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 15:46:27', NULL, NULL, NULL, NULL, NULL),
(114, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 15:46:27', NULL, NULL, NULL, NULL, NULL),
(115, 1, 'THAM_DU', 'CHO_PHAN_HOI', 'VANG_MAT', '2026-11-17 23:11:15', NULL, NULL, NULL, NULL, NULL),
(115, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-17 23:11:22', NULL, NULL, NULL, NULL, NULL),
(115, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(115, 12, 'THAM_DU', 'TU_CHOI', 'VANG_MAT', '2026-11-17 23:11:18', NULL, NULL, NULL, NULL, NULL),
(115, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-17 23:11:23', NULL, NULL, NULL, NULL, NULL),
(115, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-17 23:11:24', NULL, NULL, NULL, NULL, NULL),
(116, 1, 'THAM_DU', 'CHO_PHAN_HOI', 'VANG_MAT', '2026-11-18 00:00:56', NULL, NULL, NULL, NULL, NULL),
(116, 6, 'THU_KY_LANH_DAO', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(116, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 00:01:01', NULL, NULL, NULL, NULL, NULL),
(116, 9, 'THAM_DU', 'DA_XAC_NHAN', 'VANG_MAT', '2026-11-18 00:01:02', NULL, NULL, NULL, NULL, NULL),
(116, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(116, 11, 'THAM_DU', 'TU_CHOI', 'CO_MAT', '2026-11-18 00:01:03', NULL, NULL, NULL, NULL, NULL),
(116, 12, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 00:01:04', NULL, NULL, NULL, NULL, NULL),
(116, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 00:01:05', NULL, NULL, NULL, NULL, NULL),
(117, 5, 'THAM_DU', 'DA_XAC_NHAN', 'VANG_MAT', '2026-11-18 02:16:55', NULL, NULL, NULL, NULL, NULL),
(117, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(117, 9, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 02:16:57', '2026-11-18 02:20:55', NULL, NULL, NULL, NULL),
(117, 10, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 02:16:58', NULL, NULL, NULL, NULL, NULL),
(117, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 02:21:01', '2026-11-18 02:21:06', NULL, NULL, NULL, NULL),
(117, 12, 'THAM_DU', 'DA_XAC_NHAN', 'VANG_MAT', '2026-11-18 02:21:04', NULL, NULL, NULL, NULL, NULL),
(117, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 02:17:00', NULL, NULL, NULL, NULL, NULL),
(118, 6, 'THU_KY_LANH_DAO', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 17:03:27', NULL, NULL, NULL, NULL, NULL),
(118, 10, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 17:03:16', NULL, NULL, NULL, NULL, NULL),
(118, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 17:02:19', NULL, NULL, NULL, NULL, NULL),
(118, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 17:02:49', NULL, NULL, NULL, NULL, NULL),
(119, 10, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 20:11:49', NULL, NULL, NULL, NULL, NULL),
(120, 8, 'THAM_DU', 'TU_CHOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(120, 10, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 20:52:39', NULL, NULL, NULL, NULL, NULL),
(120, 11, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 21:05:29', NULL, NULL, NULL, NULL, NULL),
(120, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 20:52:44', NULL, NULL, NULL, NULL, NULL),
(120, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-18 20:52:48', NULL, NULL, NULL, NULL, NULL),
(121, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(122, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(122, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(122, 15, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(122, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(123, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(124, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(124, 16, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(125, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(125, 16, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(126, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(126, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(127, 4, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-20 22:03:10', NULL, NULL, '2026-11-20 22:03:09.971959', NULL, NULL),
(127, 6, 'THU_KY_LANH_DAO', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-20 22:03:42', NULL, NULL, '2026-11-20 22:03:41.516200', NULL, NULL),
(127, 10, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-20 22:04:11', NULL, NULL, '2026-11-20 22:04:10.802008', NULL, NULL),
(127, 14, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(127, 15, 'THU_KY_CUOC_HOP', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-20 22:04:05', NULL, NULL, '2026-11-20 22:04:04.804818', NULL, NULL),
(127, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-20 22:04:31', NULL, NULL, '2026-11-20 22:04:31.254342', NULL, NULL),
(128, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(128, 15, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-11-20 22:56:03'),
(128, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-11-20 22:56:03'),
(129, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(129, 16, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-11-21 00:10:08'),
(130, 6, 'THU_KY_LANH_DAO', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-21 14:07:10', NULL, NULL, '2026-11-21 14:07:09.723804', NULL, NULL),
(130, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(130, 11, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-21 14:07:01', NULL, NULL, '2026-11-21 14:07:00.852511', NULL, NULL),
(130, 13, 'THU_KY_CUOC_HOP', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-21 14:06:56', NULL, NULL, '2026-11-21 14:06:55.659466', NULL, NULL),
(130, 14, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-11-21 14:06:12'),
(130, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-21 14:07:28', NULL, NULL, '2026-11-21 14:07:28.113728', NULL, '2026-11-21 13:55:43'),
(131, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(132, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(133, 4, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:31', NULL, NULL, '2026-11-22 22:51:31.018719', '2026-11-22 22:52:40.400522', NULL),
(133, 6, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:30', NULL, NULL, '2026-11-22 22:51:29.835278', '2026-11-22 22:52:41.173403', NULL),
(133, 17, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:50', NULL, NULL, '2026-11-22 22:51:50.002381', '2026-11-22 22:52:41.625144', '2026-11-22 22:46:07'),
(133, 18, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:51', NULL, NULL, '2026-11-22 22:51:50.912781', '2026-11-22 22:52:42.425181', '2026-11-22 22:46:07'),
(133, 19, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:59', NULL, NULL, '2026-11-22 22:51:59.342210', '2026-11-22 22:52:43.112963', '2026-11-22 22:46:07'),
(133, 20, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:52:10', NULL, NULL, '2026-11-22 22:52:10.336288', '2026-11-22 22:52:43.716187', '2026-11-22 22:46:07'),
(133, 21, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:52:20', NULL, NULL, '2026-11-22 22:52:19.584458', '2026-11-22 22:52:44.123397', '2026-11-22 22:46:07'),
(133, 22, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:52:35', NULL, NULL, '2026-11-22 22:52:35.154063', '2026-11-22 22:52:45.053508', '2026-11-22 22:46:07'),
(133, 23, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:44', NULL, NULL, '2026-11-22 22:51:44.164022', '2026-11-22 22:52:45.377025', '2026-11-22 22:46:07'),
(133, 24, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:46', NULL, NULL, '2026-11-22 22:51:45.938346', '2026-11-22 22:52:45.901480', '2026-11-22 22:46:07'),
(133, 25, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:47', NULL, NULL, '2026-11-22 22:51:47.426938', '2026-11-22 22:52:46.366077', '2026-11-22 22:46:07'),
(133, 26, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-22 22:51:49', NULL, NULL, '2026-11-22 22:51:48.785637', '2026-11-22 22:52:46.657196', '2026-11-22 22:46:07'),
(134, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(135, 4, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:27', NULL, NULL, '2026-11-23 00:16:27.344347', '2026-11-23 00:17:02.540616', NULL),
(135, 6, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:33', NULL, NULL, '2026-11-23 00:16:33.328434', '2026-11-23 00:17:03.473760', NULL),
(135, 17, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:40', NULL, NULL, '2026-11-23 00:16:39.945667', '2026-11-23 00:17:04.008652', '2026-11-23 00:12:51'),
(135, 18, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:44', NULL, NULL, '2026-11-23 00:16:44.359928', '2026-11-23 00:17:04.421253', '2026-11-23 00:12:51'),
(135, 19, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:46', NULL, NULL, '2026-11-23 00:16:45.857357', '2026-11-23 00:17:05.224885', '2026-11-23 00:12:51'),
(135, 20, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:47', NULL, NULL, '2026-11-23 00:16:47.078048', '2026-11-23 00:17:05.854878', '2026-11-23 00:12:51'),
(135, 21, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:48', NULL, NULL, '2026-11-23 00:16:48.330827', '2026-11-23 00:17:06.820458', '2026-11-23 00:12:51'),
(135, 22, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:50', NULL, NULL, '2026-11-23 00:16:49.910372', '2026-11-23 00:17:07.233676', '2026-11-23 00:12:51'),
(135, 23, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:51', NULL, NULL, '2026-11-23 00:16:51.249060', '2026-11-23 00:17:07.545409', '2026-11-23 00:12:51'),
(135, 24, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:53', NULL, NULL, '2026-11-23 00:16:52.608961', '2026-11-23 00:17:07.904390', '2026-11-23 00:12:51'),
(135, 25, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:54', NULL, NULL, '2026-11-23 00:16:54.326412', '2026-11-23 00:17:08.977785', '2026-11-23 00:12:51'),
(135, 26, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-23 00:16:37', NULL, NULL, '2026-11-23 00:16:37.313335', '2026-11-23 00:17:09.249580', '2026-11-23 00:12:51'),
(136, 4, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-24 23:06:33', NULL, NULL, '2026-11-24 23:06:32.754453', '2026-11-24 23:08:39.214752', NULL),
(136, 6, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-24 23:06:38', NULL, NULL, '2026-11-24 23:06:37.576152', '2026-11-24 23:08:39.596761', NULL),
(136, 17, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-24 23:07:52', NULL, NULL, '2026-11-24 23:07:52.421423', '2026-11-24 23:08:40.143420', '2026-11-24 23:05:56'),
(136, 18, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-24 23:07:54', NULL, NULL, '2026-11-24 23:07:54.115581', '2026-11-24 23:08:40.460530', '2026-11-24 23:05:56'),
(136, 19, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-24 23:08:33', '2026-11-25 01:34:16', NULL, '2026-11-24 23:08:32.934937', '2026-11-24 23:08:40.741588', '2026-11-24 23:05:56'),
(137, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(138, 4, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-25 21:54:32', NULL, NULL, '2026-11-25 21:54:31.747616', '2026-11-25 21:55:41.058490', NULL),
(138, 6, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-25 21:55:47', NULL, NULL, '2026-11-25 21:55:46.754551', '2026-11-25 21:55:56.869328', NULL),
(138, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-11-25 20:34:49'),
(139, 5, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-25 23:56:22', NULL, NULL, '2026-11-25 23:56:22.241428', '2026-11-25 23:57:22.383301', '2026-11-25 23:55:18'),
(139, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-25 23:56:26', NULL, NULL, '2026-11-25 23:56:26.464789', '2026-11-25 23:57:22.743011', '2026-11-25 23:55:18'),
(139, 10, 'THAM_DU', 'CHO_PHAN_HOI', 'VANG_MAT', '2026-11-25 23:57:24', NULL, NULL, NULL, '2026-11-25 23:57:24.311952', '2026-11-25 23:55:18'),
(139, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-25 23:56:18', NULL, NULL, '2026-11-25 23:56:18.143261', '2026-11-25 23:57:23.396442', '2026-11-25 23:55:18'),
(139, 13, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-25 23:56:21', NULL, NULL, '2026-11-25 23:56:20.948366', '2026-11-25 23:57:23.825797', NULL),
(141, 5, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-26 17:16:58', NULL, NULL, '2026-11-26 17:16:58.215824', '2026-11-26 17:17:11.297021', '2026-11-26 17:15:33'),
(141, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-26 17:17:02', NULL, NULL, '2026-11-26 17:17:01.526865', '2026-11-26 17:17:11.656365', '2026-11-26 17:15:33'),
(141, 10, 'THAM_DU', 'DA_XAC_NHAN', 'VANG_MAT', '2026-11-26 17:17:20', NULL, NULL, '2026-11-27 00:45:04.239908', '2026-11-26 17:17:19.984744', '2026-11-26 17:15:33'),
(141, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-26 17:17:18', NULL, NULL, '2026-11-26 23:12:03.078741', '2026-11-26 17:17:17.935064', '2026-11-26 17:15:33'),
(141, 13, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-26 17:17:01', NULL, NULL, '2026-11-26 17:17:00.591144', '2026-11-26 17:17:13.440951', NULL),
(142, 10, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-27 21:54:02', NULL, NULL, '2026-11-27 21:54:22.104901', '2026-11-27 21:54:01.596074', NULL),
(142, 11, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-27 21:54:01', NULL, NULL, '2026-11-27 21:54:30.920811', '2026-11-27 21:54:00.952913', NULL),
(142, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-27 21:53:53', NULL, NULL, '2026-11-27 21:53:53.432273', '2026-11-27 21:54:00.145655', '2026-11-27 21:50:34'),
(143, 4, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-28 00:18:57', NULL, NULL, '2026-11-28 00:18:56.871211', NULL, NULL),
(143, 6, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-28 00:18:59', NULL, NULL, '2026-11-28 00:18:58.668921', NULL, NULL),
(144, 13, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(145, 5, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-28 02:50:04', NULL, NULL, '2026-11-28 02:50:04.065616', '2026-11-28 02:53:26.964888', '2026-11-28 02:49:52'),
(145, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-28 02:53:22', NULL, NULL, '2026-11-28 02:53:22.274777', '2026-11-28 02:53:23.797359', '2026-11-28 02:49:52'),
(145, 10, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-28 02:52:11', NULL, NULL, '2026-11-28 02:52:10.785677', '2026-11-28 02:52:14.892588', '2026-11-28 02:49:52'),
(145, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-28 02:52:21', NULL, NULL, '2026-11-28 02:52:52.857887', '2026-11-28 02:52:21.024719', '2026-11-28 02:49:52'),
(145, 13, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-28 02:50:08', NULL, NULL, '2026-11-28 02:50:07.564400', '2026-11-28 02:53:05.720496', NULL),
(146, 4, 'CHU_TRI', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 01:43:12', NULL, NULL, '2026-11-30 01:43:11.537898', '2026-11-30 01:44:40.200411', NULL),
(146, 5, 'THAM_DU', 'DA_XAC_NHAN', 'VANG_MAT', '2026-11-30 01:45:20', NULL, NULL, NULL, '2026-11-30 01:45:19.559666', '2026-11-30 01:12:58'),
(146, 6, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 01:43:06', NULL, NULL, '2026-11-30 01:43:05.981540', '2026-11-30 01:44:40.735232', NULL),
(146, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 01:45:11', NULL, NULL, '2026-11-30 01:45:10.949476', '2026-11-30 01:45:14.975968', '2026-11-30 01:12:58'),
(146, 10, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 01:44:54', NULL, NULL, '2026-11-30 01:44:53.812874', '2026-11-30 01:44:57.529232', '2026-11-30 01:12:58'),
(146, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 01:43:07', NULL, NULL, '2026-11-30 01:43:07.380603', '2026-11-30 01:44:20.075839', '2026-11-30 01:12:58'),
(146, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 01:43:19', NULL, NULL, '2026-11-30 01:43:18.996638', '2026-11-30 01:44:31.048780', '2026-11-30 01:12:58'),
(146, 17, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-11-30 01:12:58'),
(147, 4, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:08:45', NULL, NULL, '2026-11-30 02:08:44.540977', '2026-11-30 02:09:44.716050', '2026-11-30 02:06:10'),
(147, 6, 'THU_KY_LANH_DAO', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:08:47', NULL, NULL, '2026-11-30 02:08:47.356549', '2026-11-30 02:09:45.003420', NULL),
(147, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:08:39', NULL, NULL, '2026-11-30 02:08:39.443816', '2026-11-30 02:09:45.598232', '2026-11-30 02:06:10'),
(147, 10, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:08:37', NULL, NULL, '2026-11-30 02:08:37.044784', '2026-11-30 02:09:45.858386', NULL),
(147, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:08:38', NULL, NULL, '2026-11-30 02:08:38.156362', '2026-11-30 02:09:46.286449', '2026-11-30 02:06:10'),
(147, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:08:41', NULL, NULL, '2026-11-30 02:08:40.871144', '2026-11-30 02:09:46.814456', '2026-11-30 02:06:10'),
(147, 14, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:08:46', NULL, NULL, '2026-11-30 02:08:46.042924', '2026-11-30 02:09:47.149623', '2026-11-30 02:06:10'),
(148, 5, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:23:30', NULL, NULL, '2026-11-30 02:23:29.667585', '2026-11-30 02:23:37.482965', '2026-11-30 02:22:56'),
(148, 8, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:23:31', NULL, NULL, '2026-11-30 02:23:31.236264', '2026-11-30 02:23:38.065097', '2026-11-30 02:22:56'),
(148, 10, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:23:33', NULL, NULL, '2026-11-30 02:23:33.211241', '2026-11-30 02:23:39.278129', '2026-11-30 02:22:56'),
(148, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:23:34', NULL, NULL, '2026-11-30 02:23:34.460492', '2026-11-30 02:23:38.661426', '2026-11-30 02:22:56'),
(148, 13, 'THU_KY', 'DA_XAC_NHAN', 'CO_MAT', '2026-11-30 02:23:40', NULL, NULL, '2026-11-30 02:23:40.468534', '2026-11-30 02:23:41.406730', NULL),
(149, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(150, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(151, 6, 'THU_KY_LANH_DAO', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(151, 10, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(152, 6, 'THU_KY', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, NULL),
(152, 8, 'THAM_DU', 'TU_CHOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-12-02 16:44:01'),
(152, 9, 'THAM_DU', 'CHO_PHAN_HOI', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-12-02 16:44:01'),
(152, 11, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-12-02 16:44:01'),
(152, 12, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-12-02 16:44:01'),
(152, 13, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-12-02 16:44:01'),
(152, 16, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-12-02 16:44:11'),
(152, 17, 'THAM_DU', 'DA_XAC_NHAN', 'CHUA_DIEM_DANH', NULL, NULL, NULL, NULL, NULL, '2026-12-02 16:44:01');

-- --------------------------------------------------------

--
-- Table structure for table `thiet_bi`
--

DROP TABLE IF EXISTS `thiet_bi`;
CREATE TABLE IF NOT EXISTS `thiet_bi` (
  `thiet_bi_id` int NOT NULL AUTO_INCREMENT,
  `phong_hop_id` int DEFAULT NULL,
  `ten_thiet_bi` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ma_thiet_bi` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `so_luong` int NOT NULL DEFAULT '1',
  `tinh_trang` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TOT',
  `ghi_chu` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`thiet_bi_id`),
  UNIQUE KEY `uk_thiet_bi_ma` (`ma_thiet_bi`),
  KEY `idx_thiet_bi_phong` (`phong_hop_id`)
) ;

--
-- Dumping data for table `thiet_bi`
--

INSERT INTO `thiet_bi` (`thiet_bi_id`, `phong_hop_id`, `ten_thiet_bi`, `ma_thiet_bi`, `so_luong`, `tinh_trang`, `ghi_chu`) VALUES
(5, 1, 'Máy chiếu', 'MAU-TB-01', 1, 'TOT', NULL),
(6, 1, 'Micro không dây', 'MAU-TB-02', 2, 'TOT', NULL),
(7, 2, 'Màn hình hội trường', 'MAU-TB-03', 1, 'TOT', ''),
(8, 3, 'Camera hội nghị', 'MAU-TB-04', 2, 'BAO_TRI', '');

-- --------------------------------------------------------

--
-- Table structure for table `thong_bao`
--

DROP TABLE IF EXISTS `thong_bao`;
CREATE TABLE IF NOT EXISTS `thong_bao` (
  `thong_bao_id` int NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` int NOT NULL,
  `cuoc_hop_id` int DEFAULT NULL,
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `noi_dung` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `loai_thong_bao` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HE_THONG',
  `da_doc` tinyint(1) NOT NULL DEFAULT '0',
  `thoi_gian_doc` datetime DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `nhom_id` int DEFAULT NULL,
  `bau_lai_yeu_cau_id` int DEFAULT NULL,
  PRIMARY KEY (`thong_bao_id`),
  KEY `idx_thong_bao_nguoi_doc` (`nguoi_dung_id`,`da_doc`),
  KEY `idx_thong_bao_cuoc_hop` (`cuoc_hop_id`),
  KEY `idx_thong_bao_nguoi_nhom` (`nguoi_dung_id`,`nhom_id`,`thong_bao_id`)
) ENGINE=InnoDB AUTO_INCREMENT=703 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `thong_bao`
--

INSERT INTO `thong_bao` (`thong_bao_id`, `nguoi_dung_id`, `cuoc_hop_id`, `tieu_de`, `noi_dung`, `loai_thong_bao`, `da_doc`, `thoi_gian_doc`, `ngay_tao`, `nhom_id`, `bau_lai_yeu_cau_id`) VALUES
(1, 6, 101, 'Đề xuất mới', 'Có đề xuất nội bộ chờ thư ký tiếp nhận.', 'HE_THONG', 0, NULL, '2026-11-12 15:45:26', NULL, NULL),
(2, 5, 103, 'Kế hoạch chờ duyệt', 'Có kế hoạch nội bộ chờ trưởng phòng duyệt.', 'HE_THONG', 0, NULL, '2026-11-12 15:45:26', NULL, NULL),
(3, 11, 114, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaa', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-16 01:26:48', NULL, NULL),
(4, 10, 114, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'aaa', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-16 01:28:23', NULL, NULL),
(5, 6, 114, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'aaa', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-16 01:29:10', NULL, NULL),
(6, 4, 114, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'aaa', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-16 01:29:10', NULL, NULL),
(7, 10, 114, 'Kế hoạch cần được chỉnh sửa', 'ko đc toàn đơn vị phải do lãnh đạo chủ trì và nguyễn văn bảo làm thư kí', 'KE_HOACH_YEU_CAU_CHINH_SUA', 1, '2026-11-27 21:47:31', '2026-11-16 01:30:36', NULL, NULL),
(8, 11, 114, 'Kế hoạch cần được chỉnh sửa', 'ko đc toàn đơn vị phải do lãnh đạo chủ trì và nguyễn văn bảo làm thư kí', 'KE_HOACH_YEU_CAU_CHINH_SUA', 0, NULL, '2026-11-16 01:30:36', NULL, NULL),
(9, 11, 114, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaa', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-16 01:31:57', NULL, NULL),
(10, 10, 114, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'aaa', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-16 01:32:20', NULL, NULL),
(11, 6, 114, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'aaa', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-16 02:02:52', NULL, NULL),
(12, 4, 114, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'aaa', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-16 02:02:52', NULL, NULL),
(13, 4, 114, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'aaa', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-16 02:03:28', NULL, NULL),
(14, 11, 114, 'Kế hoạch cuộc họp đã được duyệt', 'aaa', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-16 02:03:36', NULL, NULL),
(15, 10, 114, 'Kế hoạch cuộc họp đã được duyệt', 'aaa', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-16 02:03:36', NULL, NULL),
(16, 13, 114, 'Kế hoạch cuộc họp đã được duyệt', 'aaa', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-16 02:03:36', NULL, NULL),
(17, 11, 114, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaa', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-16 02:04:48', NULL, NULL),
(18, 11, 115, 'Có kế hoạch cuộc họp cần bạn xem xét', 'họp bàn giao cuốii tuần', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-17 23:03:15', NULL, NULL),
(19, 10, 115, 'Kế hoạch cần được chỉnh sửa', 'file kế hoạch đâuu', 'KE_HOACH_YEU_CAU_CHINH_SUA', 1, '2026-11-27 21:47:31', '2026-11-17 23:05:00', NULL, NULL),
(20, 11, 115, 'Có kế hoạch cuộc họp cần bạn xem xét', 'họp bàn giao cuốii tuần', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-17 23:05:54', NULL, NULL),
(21, 10, 115, 'Kế hoạch và lịch họp đã được duyệt', 'họp bàn giao cuốii tuần', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-17 23:06:14', NULL, NULL),
(23, 11, 115, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-17 23:18:05', NULL, NULL),
(24, 10, 115, 'Biên bản đã được duyệt và chờ thư ký phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'BIEN_BAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-17 23:19:28', NULL, NULL),
(25, 1, 115, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-17 23:20:19', NULL, NULL),
(26, 8, 115, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-17 23:20:19', NULL, NULL),
(27, 12, 115, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-17 23:20:19', NULL, NULL),
(28, 13, 115, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-17 23:20:19', NULL, NULL),
(29, 14, 115, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-17 23:20:19', NULL, NULL),
(30, 13, 114, 'Kế hoạch cần được chỉnh sửa', 'Chọn lịch đề xuất còn hiệu lực và phù hợp với hình thức họp', 'KE_HOACH_YEU_CAU_CHINH_SUA', 0, NULL, '2026-11-17 23:43:57', NULL, NULL),
(31, 11, 116, 'Có kế hoạch cuộc họp cần bạn xem xét', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-17 23:48:41', NULL, NULL),
(32, 10, 116, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-17 23:52:27', NULL, NULL),
(33, 6, 116, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-17 23:53:10', NULL, NULL),
(34, 4, 116, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-17 23:53:10', NULL, NULL),
(35, 4, 116, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-17 23:54:28', NULL, NULL),
(36, 11, 116, 'Kế hoạch và lịch họp đã được duyệt', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-17 23:54:50', NULL, NULL),
(37, 10, 116, 'Kế hoạch và lịch họp đã được duyệt', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-17 23:54:50', NULL, NULL),
(38, 13, 116, 'Kế hoạch và lịch họp đã được duyệt', 'họp bàn giao cuốii tuần lần 2', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-17 23:54:50', NULL, NULL),
(39, 6, 105, 'Biên bản đã được duyệt và chờ thư ký phát hành', 'Biên bản cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-18 00:00:04', NULL, NULL),
(42, 4, 116, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 00:48:24', NULL, NULL),
(43, 10, 116, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 00:53:00', NULL, NULL),
(44, 1, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:53:02', NULL, NULL),
(45, 6, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:53:02', NULL, NULL),
(46, 8, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:53:02', NULL, NULL),
(47, 9, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:53:02', NULL, NULL),
(48, 10, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 00:53:02', NULL, NULL),
(49, 11, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:53:02', NULL, NULL),
(50, 12, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:53:02', NULL, NULL),
(51, 14, 116, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần lần 2', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:53:02', NULL, NULL),
(52, 4, 116, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 00:55:07', NULL, NULL),
(53, 13, 116, 'Biên bản cần được chỉnh sửa theo ý kiến duyệt', 'aaa', 'BIEN_BAN_TRA_LAI', 0, NULL, '2026-11-18 00:55:46', NULL, NULL),
(54, 4, 116, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 00:55:59', NULL, NULL),
(55, 13, 116, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-18 00:56:08', NULL, NULL),
(56, 1, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:56:10', NULL, NULL),
(57, 6, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:56:10', NULL, NULL),
(58, 8, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:56:10', NULL, NULL),
(59, 9, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:56:10', NULL, NULL),
(60, 10, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 00:56:10', NULL, NULL),
(61, 11, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:56:10', NULL, NULL),
(62, 12, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:56:10', NULL, NULL),
(63, 14, 116, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp bàn giao cuốii tuần lần 2', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 00:56:10', NULL, NULL),
(64, 4, 117, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Họp triển khai  dự án lần 1', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 02:00:53', NULL, NULL),
(65, 6, 117, 'Kế hoạch và lịch họp đã được duyệt', 'Họp triển khai  dự án lần 1', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-18 02:02:09', NULL, NULL),
(66, 4, 117, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 02:21:58', NULL, NULL),
(67, 6, 117, 'Biên bản cần được chỉnh sửa theo ý kiến duyệt', 'chưa đc làm lại đi  bucoocj phải có ai', 'BIEN_BAN_TRA_LAI', 0, NULL, '2026-11-18 02:22:42', NULL, NULL),
(68, 4, 117, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 02:25:00', NULL, NULL),
(69, 6, 117, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-18 02:25:24', NULL, NULL),
(70, 5, 117, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:25:39', NULL, NULL),
(71, 6, 117, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:25:39', NULL, NULL),
(72, 9, 117, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:25:39', NULL, NULL),
(73, 10, 117, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 02:25:39', NULL, NULL),
(74, 11, 117, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:25:39', NULL, NULL),
(75, 12, 117, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:25:39', NULL, NULL),
(76, 14, 117, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai  dự án lần 1', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:25:39', NULL, NULL),
(77, 4, 117, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 02:26:19', NULL, NULL),
(78, 6, 117, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_DUYET', 0, NULL, '2026-11-18 02:26:26', NULL, NULL),
(79, 5, 117, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:26:27', NULL, NULL),
(80, 6, 117, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:26:27', NULL, NULL),
(81, 9, 117, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:26:27', NULL, NULL),
(82, 10, 117, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 02:26:27', NULL, NULL),
(83, 11, 117, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:26:27', NULL, NULL),
(84, 12, 117, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:26:27', NULL, NULL),
(85, 14, 117, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai  dự án lần 1', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 02:26:27', NULL, NULL),
(86, 1, 105, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:30:45', NULL, NULL),
(87, 6, 105, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:30:45', NULL, NULL),
(88, 8, 105, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:30:45', NULL, NULL),
(89, 13, 105, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:30:45', NULL, NULL),
(90, 14, 105, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp toàn cơ quan chuẩn bị lập lịch', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:30:45', NULL, NULL),
(91, 10, 110, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai kế hoạch laafn 2', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 15:35:51', NULL, NULL),
(92, 11, 115, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 15:36:26', NULL, NULL),
(93, 10, 115, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 15:36:34', NULL, NULL),
(94, 1, 115, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:36:35', NULL, NULL),
(95, 8, 115, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:36:35', NULL, NULL),
(96, 10, 115, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 15:36:35', NULL, NULL),
(97, 12, 115, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:36:35', NULL, NULL),
(98, 13, 115, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:36:35', NULL, NULL),
(99, 14, 115, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp bàn giao cuốii tuần', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:36:35', NULL, NULL),
(100, 11, 114, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaa', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 15:38:28', NULL, NULL),
(101, 10, 114, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'aaa', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-18 15:42:06', NULL, NULL),
(102, 6, 114, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'aaa', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-18 15:42:35', NULL, NULL),
(103, 4, 114, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'aaa', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-18 15:42:35', NULL, NULL),
(104, 4, 114, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'aaa', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-18 15:43:03', NULL, NULL),
(105, 11, 114, 'Kế hoạch và lịch họp đã được duyệt', 'aaa', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-18 15:43:21', NULL, NULL),
(106, 10, 114, 'Kế hoạch và lịch họp đã được duyệt', 'aaa', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 15:43:21', NULL, NULL),
(107, 11, 114, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 15:50:39', NULL, NULL),
(108, 10, 114, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 15:50:54', NULL, NULL),
(109, 5, 114, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:50:55', NULL, NULL),
(110, 6, 114, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:50:55', NULL, NULL),
(111, 8, 114, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:50:55', NULL, NULL),
(112, 10, 114, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 15:50:55', NULL, NULL),
(113, 12, 114, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:50:55', NULL, NULL),
(114, 13, 114, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:50:55', NULL, NULL),
(115, 14, 114, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: aaa', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:50:55', NULL, NULL),
(116, 11, 114, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: aaa', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 15:51:19', NULL, NULL),
(117, 10, 114, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 15:51:28', NULL, NULL),
(118, 5, 114, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:51:30', NULL, NULL),
(119, 6, 114, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:51:30', NULL, NULL),
(120, 8, 114, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:51:30', NULL, NULL),
(121, 10, 114, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 15:51:30', NULL, NULL),
(122, 12, 114, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:51:30', NULL, NULL),
(123, 13, 114, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:51:30', NULL, NULL),
(124, 14, 114, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: aaa', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 15:51:30', NULL, NULL),
(125, 11, 113, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Họp triển khai kế hoạch lần 5', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 16:12:23', NULL, NULL),
(126, 12, 113, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'Họp triển khai kế hoạch lần 5', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-11-18 16:15:09', NULL, NULL),
(127, 6, 113, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'Họp triển khai kế hoạch lần 5', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-18 16:33:08', NULL, NULL),
(128, 4, 113, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'Họp triển khai kế hoạch lần 5', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-18 16:33:08', NULL, NULL),
(129, 4, 113, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'Họp triển khai kế hoạch lần 5', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-18 16:34:05', NULL, NULL),
(130, 11, 113, 'Kế hoạch và lịch họp đã được duyệt', 'Họp triển khai kế hoạch lần 5', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-18 16:34:24', NULL, NULL),
(131, 12, 113, 'Kế hoạch và lịch họp đã được duyệt', 'Họp triển khai kế hoạch lần 5', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-18 16:34:24', NULL, NULL),
(132, 11, 113, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 16:39:30', NULL, NULL),
(133, 12, 113, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-18 16:39:52', NULL, NULL),
(134, 6, 113, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:39:54', NULL, NULL),
(135, 8, 113, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:39:54', NULL, NULL),
(136, 10, 113, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 16:39:54', NULL, NULL),
(137, 13, 113, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:39:54', NULL, NULL),
(138, 14, 113, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: Họp triển khai kế hoạch lần 5', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:39:54', NULL, NULL),
(139, 11, 113, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 16:40:19', NULL, NULL),
(140, 12, 113, 'Kết luận cần được chỉnh sửa', 'sssss', 'KET_LUAN_TRA_LAI', 0, NULL, '2026-11-18 16:40:28', NULL, NULL),
(141, 11, 113, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 16:40:35', NULL, NULL),
(142, 10, 113, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 16:40:41', NULL, NULL),
(143, 6, 113, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:40:42', NULL, NULL),
(144, 8, 113, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:40:42', NULL, NULL),
(145, 10, 113, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 16:40:42', NULL, NULL),
(146, 13, 113, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:40:42', NULL, NULL),
(147, 14, 113, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: Họp triển khai kế hoạch lần 5', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 16:40:42', NULL, NULL),
(148, 11, 118, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 16:57:10', NULL, NULL),
(149, 10, 118, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-18 16:57:42', NULL, NULL),
(150, 6, 118, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-18 16:58:11', NULL, NULL),
(151, 4, 118, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-18 16:58:11', NULL, NULL),
(152, 4, 118, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-18 16:58:53', NULL, NULL),
(153, 11, 118, 'Kế hoạch và lịch họp đã được duyệt', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-18 16:59:23', NULL, NULL),
(154, 10, 118, 'Kế hoạch và lịch họp đã được duyệt', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 16:59:23', NULL, NULL),
(155, 5, 118, 'Kế hoạch và lịch họp đã được duyệt', 'test thử cấp 2 và tham gia cuộc họp', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-18 16:59:23', NULL, NULL),
(156, 4, 118, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 17:19:35', NULL, NULL),
(157, 4, 118, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 17:20:13', NULL, NULL),
(158, 5, 118, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-18 17:20:20', NULL, NULL),
(159, 10, 118, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'KET_LUAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 17:20:23', NULL, NULL),
(160, 6, 118, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 17:21:10', NULL, NULL),
(161, 10, 118, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 17:21:10', NULL, NULL),
(162, 13, 118, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 17:21:10', NULL, NULL),
(163, 14, 118, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 17:21:10', NULL, NULL),
(164, 6, 118, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 17:21:12', NULL, NULL),
(165, 10, 118, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 17:21:12', NULL, NULL),
(166, 13, 118, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 17:21:12', NULL, NULL),
(167, 14, 118, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test thử cấp 2 và tham gia cuộc họp', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 17:21:12', NULL, NULL),
(168, 11, 119, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test họp nội bộ', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 20:10:47', NULL, NULL),
(169, 10, 119, 'Kế hoạch và lịch họp đã được duyệt', 'test họp nội bộ', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 20:11:02', NULL, NULL),
(170, 11, 119, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: test họp nội bộ', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 20:24:03', NULL, NULL),
(171, 10, 119, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: test họp nội bộ', 'BIEN_BAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 20:24:14', NULL, NULL),
(172, 11, 119, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: test họp nội bộ', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 20:24:29', NULL, NULL),
(173, 10, 119, 'Kết luận cần được chỉnh sửa', 'aaaaaaa', 'KET_LUAN_TRA_LAI', 1, '2026-11-27 21:47:31', '2026-11-18 20:24:44', NULL, NULL),
(174, 11, 119, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: test họp nội bộ', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 20:25:03', NULL, NULL),
(175, 11, 120, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test websocket', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 20:49:59', NULL, NULL),
(176, 10, 120, 'Kế hoạch và lịch họp đã được duyệt', 'test websocket', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 20:50:17', NULL, NULL),
(177, 10, 119, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: test họp nội bộ', 'KET_LUAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 20:51:50', NULL, NULL),
(178, 11, 120, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: test websocket', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-18 21:11:00', NULL, NULL),
(179, 10, 120, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: test websocket', 'BIEN_BAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 21:11:17', NULL, NULL),
(180, 11, 120, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: test websocket', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 21:12:07', NULL, NULL),
(181, 10, 120, 'Kết luận cần được chỉnh sửa', 'oke chỉnh lại thử xem', 'KET_LUAN_TRA_LAI', 1, '2026-11-27 21:47:31', '2026-11-18 21:12:23', NULL, NULL),
(182, 11, 120, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: test websocket', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-18 21:12:42', NULL, NULL),
(183, 10, 120, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: test websocket', 'KET_LUAN_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 21:12:55', NULL, NULL),
(184, 8, 120, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test websocket', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 21:12:57', NULL, NULL),
(185, 10, 120, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test websocket', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 21:12:57', NULL, NULL),
(186, 13, 120, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test websocket', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 21:12:57', NULL, NULL),
(187, 14, 120, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test websocket', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 21:12:57', NULL, NULL),
(188, 8, 120, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test websocket', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 21:13:25', NULL, NULL),
(189, 10, 120, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test websocket', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-18 21:13:25', NULL, NULL),
(190, 13, 120, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test websocket', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 21:13:25', NULL, NULL),
(191, 14, 120, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test websocket', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-18 21:13:25', NULL, NULL),
(192, 11, 122, 'Có kế hoạch cuộc họp cần bạn xem xét', 'kiểm tra gmail', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 23:01:53', NULL, NULL),
(193, 10, 122, 'Kế hoạch cần được chỉnh sửa', 'đã duyệt cho kiểm tra mail', 'KE_HOACH_YEU_CAU_CHINH_SUA', 1, '2026-11-27 21:47:31', '2026-11-18 23:02:13', NULL, NULL),
(194, 11, 122, 'Có kế hoạch cuộc họp cần bạn xem xét', 'kiểm tra gmail', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 23:02:39', NULL, NULL),
(195, 10, 122, 'Kế hoạch và lịch họp đã được duyệt', 'kiểm tra gmail', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 23:02:58', NULL, NULL),
(196, 11, 124, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 23:37:55', NULL, NULL),
(197, 10, 124, 'Kế hoạch và lịch họp đã được duyệt', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 23:38:12', NULL, NULL),
(198, 11, 125, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaaaaa tetss', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 23:48:52', NULL, NULL),
(199, 10, 125, 'Kế hoạch và lịch họp đã được duyệt', 'aaaaaa tetss', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 23:49:03', NULL, NULL),
(200, 11, 126, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test hủy cuộc họp', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-18 23:53:51', NULL, NULL),
(201, 10, 126, 'Kế hoạch và lịch họp đã được duyệt', 'test hủy cuộc họp', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-18 23:54:00', NULL, NULL),
(202, 11, 125, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaaaaa tetss', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-19 00:07:30', NULL, NULL),
(203, 10, 125, 'Kế hoạch và lịch họp đã được duyệt', 'aaaaaa tetss', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-19 00:07:57', NULL, NULL),
(204, 11, 127, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test khách mời ngoài', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-20 15:24:33', NULL, NULL),
(205, 10, 127, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'test khách mời ngoài', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-20 15:41:39', NULL, NULL),
(206, 6, 127, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test khách mời ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-20 15:41:58', NULL, NULL),
(207, 4, 127, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test khách mời ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-20 15:41:58', NULL, NULL),
(208, 4, 127, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'test khách mời ngoài', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-20 15:42:21', NULL, NULL),
(209, 11, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 15:42:47', NULL, NULL),
(210, 10, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-20 15:42:47', NULL, NULL),
(211, 15, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 15:42:47', NULL, NULL),
(212, 11, 127, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test khách mời ngoài', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-20 15:50:13', NULL, NULL),
(213, 15, 127, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'test khách mời ngoài', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-11-20 15:51:34', NULL, NULL),
(214, 11, 127, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test khách mời ngoài', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-20 21:22:39', NULL, NULL),
(215, 10, 127, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'test khách mời ngoài', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-20 21:23:12', NULL, NULL),
(216, 6, 127, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test khách mời ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-20 21:23:59', NULL, NULL),
(217, 4, 127, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test khách mời ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-20 21:23:59', NULL, NULL),
(218, 4, 127, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'test khách mời ngoài', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-20 21:24:39', NULL, NULL),
(219, 11, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 21:24:56', NULL, NULL),
(220, 10, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-20 21:24:56', NULL, NULL),
(221, 15, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 21:24:56', NULL, NULL),
(222, 11, 127, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test khách mời ngoài', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-20 21:26:11', NULL, NULL),
(223, 10, 127, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'test khách mời ngoài', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-20 21:26:25', NULL, NULL),
(224, 15, 127, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'test khách mời ngoài', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-11-20 21:26:25', NULL, NULL),
(225, 6, 127, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test khách mời ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-20 21:27:03', NULL, NULL),
(226, 4, 127, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test khách mời ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-20 21:27:03', NULL, NULL),
(227, 4, 127, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'test khách mời ngoài', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-20 21:27:17', NULL, NULL),
(228, 11, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 21:27:22', NULL, NULL),
(229, 10, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-20 21:27:22', NULL, NULL),
(230, 15, 127, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mời ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 21:27:22', NULL, NULL),
(231, 4, 127, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: test khách mời ngoài', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-20 22:06:43', NULL, NULL),
(232, 15, 127, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: test khách mời ngoài', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-20 22:06:53', NULL, NULL),
(233, 6, 127, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test khách mời ngoài', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:06:54', NULL, NULL),
(234, 10, 127, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test khách mời ngoài', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-20 22:06:54', NULL, NULL),
(235, 14, 127, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test khách mời ngoài', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:06:54', NULL, NULL),
(236, 15, 127, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test khách mời ngoài', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:06:54', NULL, NULL),
(237, 16, 127, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test khách mời ngoài', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:06:54', NULL, NULL),
(238, 4, 127, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: test khách mời ngoài', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-20 22:07:09', NULL, NULL),
(239, 15, 127, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: test khách mời ngoài', 'KET_LUAN_DA_DUYET', 0, NULL, '2026-11-20 22:07:13', NULL, NULL),
(240, 6, 127, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test khách mời ngoài', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:07:14', NULL, NULL),
(241, 10, 127, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test khách mời ngoài', 'KET_LUAN_DA_PHAT_HANH', 1, '2026-11-27 21:47:31', '2026-11-20 22:07:14', NULL, NULL),
(242, 14, 127, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test khách mời ngoài', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:07:14', NULL, NULL),
(243, 15, 127, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test khách mời ngoài', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:07:14', NULL, NULL),
(244, 16, 127, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test khách mời ngoài', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-20 22:07:14', NULL, NULL),
(245, 4, 128, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test khách mail', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-20 22:55:09', NULL, NULL),
(246, 6, 128, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mail', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 22:55:22', NULL, NULL),
(247, 4, 128, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test khách mail', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-20 23:46:39', NULL, NULL),
(248, 6, 128, 'Kế hoạch và lịch họp đã được duyệt', 'test khách mail', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-20 23:46:47', NULL, NULL),
(249, 4, 129, 'Có kế hoạch cuộc họp cần bạn xem xét', 'ấccs', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-21 00:08:49', NULL, NULL),
(250, 6, 129, 'Kế hoạch và lịch họp đã được duyệt', 'ấccs', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-21 00:09:23', NULL, NULL),
(251, 11, 130, 'Có kế hoạch cuộc họp cần bạn xem xét', 'ggg', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-21 13:52:53', NULL, NULL),
(252, 10, 130, 'Trưởng phòng đã đồng ý trình kế hoạch lên cấp trên', 'ggg', 'KE_HOACH_DONG_Y_CAP_TREN', 1, '2026-11-27 21:47:31', '2026-11-21 13:53:13', NULL, NULL),
(253, 6, 130, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'ggg', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-21 13:53:42', NULL, NULL),
(254, 4, 130, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'ggg', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-21 13:53:42', NULL, NULL),
(255, 11, 130, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'ggg', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-21 13:53:42', NULL, NULL),
(256, 11, 130, 'Thư ký lãnh đạo đã tiếp nhận hồ sơ', 'ggg', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-11-21 13:54:09', NULL, NULL),
(257, 10, 130, 'Thư ký lãnh đạo đã tiếp nhận hồ sơ', 'ggg', 'KE_HOACH_DA_TIEP_NHAN', 1, '2026-11-27 21:47:31', '2026-11-21 13:54:09', NULL, NULL),
(258, 4, 130, 'Thư ký lãnh đạo đã tiếp nhận hồ sơ', 'ggg', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-11-21 13:54:09', NULL, NULL),
(259, 4, 130, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'ggg', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-21 13:54:12', NULL, NULL),
(260, 10, 130, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'ggg', 'KE_HOACH_CHO_LANH_DAO', 1, '2026-11-27 21:47:31', '2026-11-21 13:54:12', NULL, NULL),
(261, 11, 130, 'Kế hoạch cuộc họp đang chờ lãnh đạo phê duyệt', 'ggg', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-21 13:54:12', NULL, NULL),
(262, 11, 130, 'Kế hoạch và lịch họp đã được duyệt', 'ggg', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-21 13:54:28', NULL, NULL),
(263, 10, 130, 'Kế hoạch và lịch họp đã được duyệt', 'ggg', 'KE_HOACH_DA_DUYET', 1, '2026-11-27 21:47:31', '2026-11-21 13:54:28', NULL, NULL),
(264, 13, 130, 'Kế hoạch và lịch họp đã được duyệt', 'ggg', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-21 13:54:28', NULL, NULL),
(265, 6, 130, 'Kế hoạch và lịch họp đã được duyệt', 'ggg', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-21 13:54:28', NULL, NULL),
(266, 4, 132, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaaa', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-21 14:00:43', NULL, NULL),
(267, 6, 132, 'Kế hoạch và lịch họp đã được duyệt', 'aaaa', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-21 14:00:48', NULL, NULL),
(268, 11, 130, 'Cuộc họp đã bắt đầu', 'ggg', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-21 14:06:22', NULL, NULL),
(269, 6, 130, 'Cuộc họp đã bắt đầu', 'ggg', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-21 14:06:22', NULL, NULL),
(270, 10, 130, 'Cuộc họp đã bắt đầu', 'ggg', 'CUOC_HOP_BAT_DAU', 1, '2026-11-27 21:47:31', '2026-11-21 14:06:22', NULL, NULL),
(271, 14, 130, 'Cuộc họp đã bắt đầu', 'ggg', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-21 14:06:22', NULL, NULL),
(272, 16, 130, 'Cuộc họp đã bắt đầu', 'ggg', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-21 14:06:22', NULL, NULL),
(273, 4, 133, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Họp triển khai kế hoạch test bầu chọn', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-22 22:45:36', NULL, NULL),
(274, 6, 133, 'Kế hoạch và lịch họp đã được duyệt', 'Họp triển khai kế hoạch test bầu chọn', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-22 22:45:49', NULL, NULL),
(275, 6, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(276, 17, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(277, 18, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(278, 19, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(279, 20, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(280, 21, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(281, 22, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(282, 23, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(283, 24, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(284, 25, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(285, 26, 133, 'Cuộc họp đã bắt đầu', 'Họp triển khai kế hoạch test bầu chọn', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-22 22:51:21', NULL, NULL),
(286, 4, 134, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-22 23:12:52', NULL, NULL),
(287, 6, 134, 'Kế hoạch và lịch họp đã được duyệt', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-22 23:12:56', NULL, NULL),
(288, 4, 134, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-22 23:15:53', NULL, NULL),
(289, 6, 134, 'Kế hoạch và lịch họp đã được duyệt', 'Họp triển khai kế hoạch thông tin mail và dòi lịch', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-22 23:16:07', NULL, NULL),
(290, 4, 135, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-23 00:12:15', NULL, NULL),
(291, 6, 135, 'Kế hoạch và lịch họp đã được duyệt', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-23 00:12:25', NULL, NULL),
(292, 6, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(293, 17, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(294, 18, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(295, 19, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(296, 20, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(297, 21, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(298, 22, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(299, 23, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(300, 24, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(301, 25, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(302, 26, 135, 'Cuộc họp đã bắt đầu', 'Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-23 00:16:11', NULL, NULL),
(303, 4, 136, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-23 00:47:29', NULL, NULL),
(304, 6, 136, 'Kế hoạch và lịch họp đã được duyệt', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-23 00:47:35', NULL, NULL),
(305, 4, 136, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-23 00:49:32', NULL, NULL),
(306, 6, 136, 'Kế hoạch và lịch họp đã được duyệt', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-23 00:49:37', NULL, NULL),
(307, 6, 136, 'Cuộc họp đã bắt đầu', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-24 23:06:29', NULL, NULL),
(308, 17, 136, 'Cuộc họp đã bắt đầu', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-24 23:06:29', NULL, NULL),
(309, 18, 136, 'Cuộc họp đã bắt đầu', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-24 23:06:29', NULL, NULL),
(310, 19, 136, 'Cuộc họp đã bắt đầu', 'Tiếp tục test luồng 3 — Khách mời và cập nhật lịch', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-24 23:06:29', NULL, NULL),
(311, 4, 137, 'Có kế hoạch cuộc họp cần bạn xem xét', 'Họp triển khai kế hoạch', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-25 19:55:11', NULL, NULL),
(312, 6, 137, 'Kế hoạch và lịch họp đã được duyệt', 'Họp triển khai kế hoạch', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-25 20:02:02', NULL, NULL),
(313, 4, 137, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-25T22:04. triển khai gấp', 'DOI_LICH', 0, NULL, '2026-11-25 20:05:04', NULL, NULL),
(314, 4, 138, 'Có kế hoạch cuộc họp cần bạn xem xét', 'họpp test lịch', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-25 20:33:56', NULL, NULL),
(315, 6, 138, 'Kế hoạch và lịch họp đã được duyệt', 'họpp test lịch', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-25 20:34:14', NULL, NULL),
(316, 16, 138, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-25T22:36. triển khai dời lại 1 tiếng', 'DOI_LICH', 0, NULL, '2026-11-25 20:37:13', NULL, NULL);
INSERT INTO `thong_bao` (`thong_bao_id`, `nguoi_dung_id`, `cuoc_hop_id`, `tieu_de`, `noi_dung`, `loai_thong_bao`, `da_doc`, `thoi_gian_doc`, `ngay_tao`, `nhom_id`, `bau_lai_yeu_cau_id`) VALUES
(317, 4, 138, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-25T22:36. triển khai dời lại 1 tiếng', 'DOI_LICH', 0, NULL, '2026-11-25 20:37:13', NULL, NULL),
(318, 6, 138, 'Giữ lịch họp cũ', 'giữ lịch cũ đi', 'DOI_LICH', 0, NULL, '2026-11-25 20:38:57', NULL, NULL),
(319, 16, 138, 'Giữ lịch họp cũ', 'giữ lịch cũ đi', 'DOI_LICH', 0, NULL, '2026-11-25 20:38:57', NULL, NULL),
(320, 6, 138, 'Cuộc họp đã bắt đầu', 'họpp test lịch', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-25 21:54:17', NULL, NULL),
(321, 16, 138, 'Cuộc họp đã bắt đầu', 'họpp test lịch', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-25 21:54:17', NULL, NULL),
(322, 4, 138, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: họpp test lịch', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-25 21:58:20', NULL, NULL),
(323, 6, 138, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: họpp test lịch', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-25 21:58:31', NULL, NULL),
(324, 6, 138, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họpp test lịch', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-25 21:58:33', NULL, NULL),
(325, 16, 138, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họpp test lịch', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-25 21:58:33', NULL, NULL),
(326, 11, 139, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaa hihi', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-25 23:53:18', NULL, NULL),
(327, 13, 139, 'Đã đồng ý trình kế hoạch lên cấp duyệt tiếp theo', 'aaa hihi', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-11-25 23:53:57', NULL, NULL),
(328, 4, 139, 'Kế hoạch của nhóm đang chờ duyệt cuối', 'aaa hihi', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-25 23:54:20', NULL, NULL),
(329, 11, 139, 'Kế hoạch của nhóm đang chờ duyệt cuối', 'aaa hihi', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-25 23:54:20', NULL, NULL),
(330, 11, 139, 'Kế hoạch và lịch họp đã được duyệt', 'aaa hihi', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-25 23:55:00', NULL, NULL),
(331, 13, 139, 'Kế hoạch và lịch họp đã được duyệt', 'aaa hihi', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-25 23:55:00', NULL, NULL),
(332, 11, 139, 'Cuộc họp đã bắt đầu', 'aaa hihi', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-25 23:56:15', NULL, NULL),
(333, 5, 139, 'Cuộc họp đã bắt đầu', 'aaa hihi', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-25 23:56:15', NULL, NULL),
(334, 8, 139, 'Cuộc họp đã bắt đầu', 'aaa hihi', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-25 23:56:15', NULL, NULL),
(335, 10, 139, 'Cuộc họp đã bắt đầu', 'aaa hihi', 'CUOC_HOP_BAT_DAU', 1, '2026-11-27 21:47:31', '2026-11-25 23:56:15', NULL, NULL),
(336, 5, 141, 'Văn phòng có kế hoạch họp nhóm cần rà soát', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-26 16:35:19', NULL, NULL),
(337, 13, 141, 'Kế hoạch cần được chỉnh sửa', 'oke đã quyết định', 'KE_HOACH_YEU_CAU_CHINH_SUA', 0, NULL, '2026-11-26 17:14:28', NULL, NULL),
(338, 11, 141, 'Có kế hoạch cuộc họp cần bạn xem xét', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-26 17:15:17', NULL, NULL),
(339, 13, 141, 'Kế hoạch và lịch họp đã được duyệt', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-26 17:15:22', NULL, NULL),
(340, 5, 141, 'Lịch họp nhóm cần phối hợp', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng · 18:00 26/11/2026', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-26 17:15:22', NULL, NULL),
(341, 13, 141, 'Cuộc họp đã bắt đầu', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-26 17:16:55', NULL, NULL),
(342, 5, 141, 'Cuộc họp đã bắt đầu', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-26 17:16:55', NULL, NULL),
(343, 8, 141, 'Cuộc họp đã bắt đầu', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-26 17:16:55', NULL, NULL),
(344, 10, 141, 'Cuộc họp đã bắt đầu', 'chọn 3 trên 10 ng để có thể bầu làm trưởng phòng', 'CUOC_HOP_BAT_DAU', 1, '2026-11-27 21:47:31', '2026-11-26 17:16:55', NULL, NULL),
(345, 5, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Trần Văn Minh chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 00:24:14', NULL, NULL),
(346, 8, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Trần Văn Minh chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 00:24:14', NULL, NULL),
(347, 9, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Trần Văn Minh chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 00:24:14', NULL, NULL),
(348, 10, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Trần Văn Minh chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 1, '2026-11-27 21:47:31', '2026-11-27 00:24:14', NULL, NULL),
(349, 11, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Trần Văn Minh chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 00:24:14', NULL, NULL),
(350, 13, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Trần Văn Minh chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 00:24:14', NULL, NULL),
(351, 5, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyễn Quốc Bảo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 01:10:03', NULL, NULL),
(352, 8, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyễn Quốc Bảo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 01:10:04', NULL, NULL),
(353, 9, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyễn Quốc Bảo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 01:10:04', NULL, NULL),
(354, 10, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyễn Quốc Bảo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 1, '2026-11-27 21:47:31', '2026-11-27 01:10:04', NULL, NULL),
(355, 11, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyễn Quốc Bảo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 01:10:04', NULL, NULL),
(356, 13, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyễn Quốc Bảo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 01:10:04', NULL, NULL),
(357, 17, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyễn Quốc Bảo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 01:10:04', NULL, NULL),
(358, 10, 142, 'Có đề xuất cuộc họp cần tiếp nhận', 'NT-01 – Kiểm tra thông báo', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-11-27 21:48:33', NULL, NULL),
(359, 11, 142, 'Đề xuất đã được tiếp nhận', 'NT-01 – Kiểm tra thông báo', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-11-27 21:48:55', NULL, NULL),
(360, 11, 142, 'Có kế hoạch cuộc họp cần bạn xem xét', 'NT-01 – Kiểm tra thông báo', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-27 21:49:43', NULL, NULL),
(361, 10, 142, 'Kế hoạch và lịch họp đã được duyệt', 'NT-01 – Kiểm tra thông báo', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-27 21:50:10', NULL, NULL),
(362, 16, 142, 'Bạn có lời mời họp', 'NT-01 – Kiểm tra thông báo', 'LOI_MOI_HOP', 0, NULL, '2026-11-27 21:50:34', NULL, NULL),
(363, 16, 142, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-27T23:52. aaa', 'DOI_LICH', 0, NULL, '2026-11-27 21:52:47', NULL, NULL),
(364, 11, 142, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-27T23:52. aaa', 'DOI_LICH', 0, NULL, '2026-11-27 21:52:47', NULL, NULL),
(365, 10, 142, 'Giữ lịch họp cũ', 'ko', 'DOI_LICH', 0, NULL, '2026-11-27 21:53:39', NULL, NULL),
(366, 16, 142, 'Giữ lịch họp cũ', 'ko', 'DOI_LICH', 0, NULL, '2026-11-27 21:53:39', NULL, NULL),
(367, 10, 142, 'Cuộc họp đã bắt đầu', 'NT-01 – Kiểm tra thông báo', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-27 21:53:44', NULL, NULL),
(368, 16, 142, 'Cuộc họp đã bắt đầu', 'NT-01 – Kiểm tra thông báo', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-27 21:53:44', NULL, NULL),
(369, 10, 142, 'Đã mở phiên biểu quyết', 'Họp nội bộ chuẩn bị kế hoạch tuần', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:55:01', NULL, NULL),
(370, 16, 142, 'Đã mở phiên biểu quyết', 'Họp nội bộ chuẩn bị kế hoạch tuần', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:55:01', NULL, NULL),
(371, 10, 142, 'Đã mở phiên biểu quyết', 'aaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:55:48', NULL, NULL),
(372, 16, 142, 'Đã mở phiên biểu quyết', 'aaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:55:48', NULL, NULL),
(373, 10, 142, 'Đã mở lượt bầu chọn', 'NT-01 – Kiểm tra thông báo', 'BAU_CHON_MO', 0, NULL, '2026-11-27 21:56:31', NULL, NULL),
(374, 16, 142, 'Đã mở lượt bầu chọn', 'NT-01 – Kiểm tra thông báo', 'BAU_CHON_MO', 0, NULL, '2026-11-27 21:56:31', NULL, NULL),
(375, 10, 142, 'Đã công bố nghị quyết', 'nghị quyết thứ 2', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-27 21:57:34', NULL, NULL),
(376, 16, 142, 'Đã công bố nghị quyết', 'nghị quyết thứ 2', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-27 21:57:34', NULL, NULL),
(377, 10, 142, 'Đã công bố nghị quyết', 'danh sách nghị quyết', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-27 21:57:39', NULL, NULL),
(378, 16, 142, 'Đã công bố nghị quyết', 'danh sách nghị quyết', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-27 21:57:39', NULL, NULL),
(379, 10, 142, 'Đã mở phiên biểu quyết', 'danh sách nghị quyết', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:58:11', NULL, NULL),
(380, 16, 142, 'Đã mở phiên biểu quyết', 'danh sách nghị quyết', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:58:11', NULL, NULL),
(381, 10, 142, 'Đã mở phiên biểu quyết', 'nghị quyết thứ 2', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:59:42', NULL, NULL),
(382, 16, 142, 'Đã mở phiên biểu quyết', 'nghị quyết thứ 2', 'BIEU_QUYET_MO', 0, NULL, '2026-11-27 21:59:42', NULL, NULL),
(383, 11, 142, 'Cuộc họp đã kết thúc', 'NT-01 – Kiểm tra thông báo · Có thể soạn biên bản và kết luận.', 'CUOC_HOP_KET_THUC', 0, NULL, '2026-11-27 22:01:01', NULL, NULL),
(384, 11, NULL, 'Cần bàn giao chức danh', 'Mở hồ sơ bầu lại của nhóm để ghi nội dung bàn giao cho Nguyen Van Can Bo.', 'NHOM_BAN_GIAO', 0, NULL, '2026-11-27 22:16:32', NULL, NULL),
(385, 5, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyen Van Can Bo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 22:16:32', NULL, NULL),
(386, 8, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyen Van Can Bo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 22:16:32', NULL, NULL),
(387, 10, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyen Van Can Bo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 22:16:32', NULL, NULL),
(388, 11, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyen Van Can Bo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 22:16:32', NULL, NULL),
(389, 13, NULL, 'Đã xác nhận kết quả bầu Tổ trưởng', 'Lãnh đạo Nguyen Van Test Updated đã xác nhận kết quả bầu cử. Nguyen Van Can Bo chính thức giữ chức danh Tổ trưởng tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-27 22:16:32', NULL, NULL),
(390, 6, 143, 'Có đề xuất cuộc họp cần tiếp nhận', 'test đề xuất', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-11-28 00:13:35', NULL, NULL),
(391, 4, 143, 'Đề xuất đã được tiếp nhận', 'test đề xuất', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-11-28 00:14:01', NULL, NULL),
(392, 4, 143, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test đề xuất', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-28 00:15:21', NULL, NULL),
(393, 6, 143, 'Kế hoạch và lịch họp đã được duyệt', 'test đề xuất', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-28 00:15:29', NULL, NULL),
(394, 6, 143, 'Cuộc họp đã bắt đầu', 'test đề xuất', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-28 00:18:44', NULL, NULL),
(395, 4, 143, 'Cuộc họp đã kết thúc', 'test đề xuất · Có thể soạn biên bản và kết luận.', 'CUOC_HOP_KET_THUC', 0, NULL, '2026-11-28 00:19:47', NULL, NULL),
(396, 4, 143, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: test đề xuất', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-28 00:20:36', NULL, NULL),
(397, 6, 143, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: test đề xuất', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-28 00:20:38', NULL, NULL),
(398, 6, 143, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: test đề xuất', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-28 00:20:39', NULL, NULL),
(399, 4, 143, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: test đề xuất', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-28 00:20:59', NULL, NULL),
(400, 6, 143, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: test đề xuất', 'KET_LUAN_DA_DUYET', 0, NULL, '2026-11-28 00:21:09', NULL, NULL),
(401, 6, 143, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: test đề xuất', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-28 00:21:23', NULL, NULL),
(402, 13, 144, 'Có đề xuất cuộc họp cần tiếp nhận', 'dddddd', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-11-28 02:37:04', NULL, NULL),
(403, 13, 145, 'Có đề xuất cuộc họp cần tiếp nhận', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-11-28 02:41:11', NULL, NULL),
(404, 5, 145, 'Đề xuất đã được tiếp nhận', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-11-28 02:48:32', NULL, NULL),
(405, 5, 145, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-28 02:48:55', NULL, NULL),
(406, 13, 145, 'Đã đồng ý trình kế hoạch lên cấp duyệt tiếp theo', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-11-28 02:49:08', NULL, NULL),
(407, 4, 145, 'Hồ sơ cuộc họp nhóm đang chờ lãnh đạo phê duyệt', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-28 02:49:18', NULL, NULL),
(408, 5, 145, 'Hồ sơ cuộc họp nhóm đang chờ lãnh đạo phê duyệt', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-28 02:49:18', NULL, NULL),
(409, 5, 145, 'Kế hoạch và lịch họp đã được duyệt', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-28 02:49:36', NULL, NULL),
(410, 13, 145, 'Kế hoạch và lịch họp đã được duyệt', 'aaaaaaaaaaaaaa test mail', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-28 02:49:36', NULL, NULL),
(411, 5, 145, 'Bạn có lời mời họp', 'aaaaaaaaaaaaaa test mail', 'LOI_MOI_HOP', 0, NULL, '2026-11-28 02:49:51', NULL, NULL),
(412, 11, 145, 'Bạn có lời mời họp', 'aaaaaaaaaaaaaa test mail', 'LOI_MOI_HOP', 0, NULL, '2026-11-28 02:49:51', NULL, NULL),
(413, 10, 145, 'Bạn có lời mời họp', 'aaaaaaaaaaaaaa test mail', 'LOI_MOI_HOP', 0, NULL, '2026-11-28 02:49:51', NULL, NULL),
(414, 8, 145, 'Bạn có lời mời họp', 'aaaaaaaaaaaaaa test mail', 'LOI_MOI_HOP', 0, NULL, '2026-11-28 02:49:51', NULL, NULL),
(415, 13, 145, 'Cuộc họp đã bắt đầu', 'aaaaaaaaaaaaaa test mail', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-28 02:50:01', NULL, NULL),
(416, 8, 145, 'Cuộc họp đã bắt đầu', 'aaaaaaaaaaaaaa test mail', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-28 02:50:01', NULL, NULL),
(417, 10, 145, 'Cuộc họp đã bắt đầu', 'aaaaaaaaaaaaaa test mail', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-28 02:50:01', NULL, NULL),
(418, 11, 145, 'Cuộc họp đã bắt đầu', 'aaaaaaaaaaaaaa test mail', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-28 02:50:01', NULL, NULL),
(419, 8, 145, 'Đã mở phiên biểu quyết', 'aaaaaaaaaaaaaa test mailâ', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:53:43', NULL, NULL),
(420, 10, 145, 'Đã mở phiên biểu quyết', 'aaaaaaaaaaaaaa test mailâ', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:53:43', NULL, NULL),
(421, 11, 145, 'Đã mở phiên biểu quyết', 'aaaaaaaaaaaaaa test mailâ', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:53:43', NULL, NULL),
(422, 13, 145, 'Đã mở phiên biểu quyết', 'aaaaaaaaaaaaaa test mailâ', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:53:43', NULL, NULL),
(423, 8, 145, 'Đã mở phiên biểu quyết', 'Họp nội bộ chuẩn bị kế hoạch tuần', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:54:37', NULL, NULL),
(424, 10, 145, 'Đã mở phiên biểu quyết', 'Họp nội bộ chuẩn bị kế hoạch tuần', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:54:37', NULL, NULL),
(425, 11, 145, 'Đã mở phiên biểu quyết', 'Họp nội bộ chuẩn bị kế hoạch tuần', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:54:37', NULL, NULL),
(426, 13, 145, 'Đã mở phiên biểu quyết', 'Họp nội bộ chuẩn bị kế hoạch tuần', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:54:37', NULL, NULL),
(427, 8, 145, 'Đã công bố nghị quyết', 'aaaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-28 02:55:28', NULL, NULL),
(428, 10, 145, 'Đã công bố nghị quyết', 'aaaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-28 02:55:28', NULL, NULL),
(429, 11, 145, 'Đã công bố nghị quyết', 'aaaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-28 02:55:28', NULL, NULL),
(430, 13, 145, 'Đã công bố nghị quyết', 'aaaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-28 02:55:28', NULL, NULL),
(431, 8, 145, 'Đã mở phiên biểu quyết', 'aaaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:56:04', NULL, NULL),
(432, 10, 145, 'Đã mở phiên biểu quyết', 'aaaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:56:04', NULL, NULL),
(433, 11, 145, 'Đã mở phiên biểu quyết', 'aaaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:56:04', NULL, NULL),
(434, 13, 145, 'Đã mở phiên biểu quyết', 'aaaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-28 02:56:04', NULL, NULL),
(435, 10, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:57:12', NULL, NULL),
(436, 13, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:57:12', NULL, NULL),
(437, 8, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:57:40', NULL, NULL),
(438, 10, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:57:40', NULL, NULL),
(439, 11, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:57:40', NULL, NULL),
(440, 13, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:57:40', NULL, NULL),
(441, 8, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:58:25', NULL, NULL),
(442, 10, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:58:25', NULL, NULL),
(443, 11, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:58:25', NULL, NULL),
(444, 13, 145, 'Đã mở lượt bầu chọn', 'aaaaaaaaaaaaaa test mail', 'BAU_CHON_MO', 0, NULL, '2026-11-28 02:58:25', NULL, NULL),
(445, 6, 146, 'Có đề xuất cuộc họp cần tiếp nhận', 'ádsadas á', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-11-30 01:08:30', NULL, NULL),
(446, 4, 146, 'Đề xuất đã được tiếp nhận', 'ádsadas á', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-11-30 01:09:02', NULL, NULL),
(447, 4, 146, 'Có kế hoạch cuộc họp cần bạn xem xét', 'ádsadas á', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-30 01:10:23', NULL, NULL),
(448, 6, 146, 'Kế hoạch cần được chỉnh sửa', 'đổi phòng ,tôi yêu cầu phòng B mà', 'KE_HOACH_YEU_CAU_CHINH_SUA', 0, NULL, '2026-11-30 01:10:50', NULL, NULL),
(449, 4, 146, 'Có kế hoạch cuộc họp cần bạn xem xét', 'ádsadas á', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-30 01:12:29', NULL, NULL),
(450, 6, 146, 'Kế hoạch và lịch họp đã được duyệt', 'ádsadas á', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 01:12:36', NULL, NULL),
(451, 5, 146, 'Bạn có lời mời họp', 'ádsadas á', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 01:12:58', NULL, NULL),
(452, 11, 146, 'Bạn có lời mời họp', 'ádsadas á', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 01:12:58', NULL, NULL),
(453, 10, 146, 'Bạn có lời mời họp', 'ádsadas á', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 01:12:58', NULL, NULL),
(454, 8, 146, 'Bạn có lời mời họp', 'ádsadas á', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 01:12:58', NULL, NULL),
(455, 13, 146, 'Bạn có lời mời họp', 'ádsadas á', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 01:12:58', NULL, NULL),
(456, 17, 146, 'Bạn có lời mời họp', 'ádsadas á', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 01:12:58', NULL, NULL),
(457, 5, 146, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-30T10:15. dời lịch', 'DOI_LICH', 0, NULL, '2026-11-30 01:16:33', NULL, NULL),
(458, 8, 146, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-30T10:15. dời lịch', 'DOI_LICH', 0, NULL, '2026-11-30 01:16:33', NULL, NULL),
(459, 10, 146, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-30T10:15. dời lịch', 'DOI_LICH', 0, NULL, '2026-11-30 01:16:33', NULL, NULL),
(460, 11, 146, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-30T10:15. dời lịch', 'DOI_LICH', 0, NULL, '2026-11-30 01:16:33', NULL, NULL),
(461, 13, 146, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-30T10:15. dời lịch', 'DOI_LICH', 0, NULL, '2026-11-30 01:16:33', NULL, NULL),
(462, 17, 146, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-30T10:15. dời lịch', 'DOI_LICH', 0, NULL, '2026-11-30 01:16:33', NULL, NULL),
(463, 4, 146, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-11-30T10:15. dời lịch', 'DOI_LICH', 0, NULL, '2026-11-30 01:16:33', NULL, NULL),
(464, 13, 145, 'Cuộc họp đã kết thúc', 'aaaaaaaaaaaaaa test mail · Có thể soạn biên bản và kết luận.', 'CUOC_HOP_KET_THUC', 0, NULL, '2026-11-30 01:17:17', NULL, NULL),
(465, 5, 146, 'Giữ lịch họp cũ', 'giữ lịch cũ', 'DOI_LICH', 0, NULL, '2026-11-30 01:38:23', NULL, NULL),
(466, 6, 146, 'Giữ lịch họp cũ', 'giữ lịch cũ', 'DOI_LICH', 0, NULL, '2026-11-30 01:38:23', NULL, NULL),
(467, 8, 146, 'Giữ lịch họp cũ', 'giữ lịch cũ', 'DOI_LICH', 0, NULL, '2026-11-30 01:38:23', NULL, NULL),
(468, 10, 146, 'Giữ lịch họp cũ', 'giữ lịch cũ', 'DOI_LICH', 0, NULL, '2026-11-30 01:38:23', NULL, NULL),
(469, 11, 146, 'Giữ lịch họp cũ', 'giữ lịch cũ', 'DOI_LICH', 0, NULL, '2026-11-30 01:38:23', NULL, NULL),
(470, 13, 146, 'Giữ lịch họp cũ', 'giữ lịch cũ', 'DOI_LICH', 0, NULL, '2026-11-30 01:38:23', NULL, NULL),
(471, 17, 146, 'Giữ lịch họp cũ', 'giữ lịch cũ', 'DOI_LICH', 0, NULL, '2026-11-30 01:38:23', NULL, NULL),
(472, 4, 146, 'Có kế hoạch cuộc họp cần bạn xem xét', 'ádsadas á', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-30 01:40:53', NULL, NULL),
(473, 6, 146, 'Kế hoạch và lịch họp đã được duyệt', 'ádsadas á', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 01:41:01', NULL, NULL),
(474, 13, 146, 'Kế hoạch và lịch họp đã được duyệt', 'ádsadas á', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 01:41:01', NULL, NULL),
(475, 5, 146, 'Đã công bố nghị quyết', '46', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 01:42:08', NULL, NULL),
(476, 6, 146, 'Đã công bố nghị quyết', '46', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 01:42:08', NULL, NULL),
(477, 8, 146, 'Đã công bố nghị quyết', '46', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 01:42:08', NULL, NULL),
(478, 10, 146, 'Đã công bố nghị quyết', '46', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 01:42:08', NULL, NULL),
(479, 11, 146, 'Đã công bố nghị quyết', '46', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 01:42:08', NULL, NULL),
(480, 13, 146, 'Đã công bố nghị quyết', '46', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 01:42:08', NULL, NULL),
(481, 17, 146, 'Đã công bố nghị quyết', '46', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 01:42:08', NULL, NULL),
(482, 13, 146, 'Cuộc họp đã bắt đầu', 'ádsadas á', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 01:43:03', NULL, NULL),
(483, 5, 146, 'Cuộc họp đã bắt đầu', 'ádsadas á', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 01:43:03', NULL, NULL),
(484, 6, 146, 'Cuộc họp đã bắt đầu', 'ádsadas á', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 01:43:03', NULL, NULL),
(485, 8, 146, 'Cuộc họp đã bắt đầu', 'ádsadas á', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 01:43:03', NULL, NULL),
(486, 10, 146, 'Cuộc họp đã bắt đầu', 'ádsadas á', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 01:43:03', NULL, NULL),
(487, 11, 146, 'Cuộc họp đã bắt đầu', 'ádsadas á', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 01:43:03', NULL, NULL),
(488, 17, 146, 'Cuộc họp đã bắt đầu', 'ádsadas á', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 01:43:03', NULL, NULL),
(489, 6, 146, 'Đã mở phiên biểu quyết', '46', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 01:45:55', NULL, NULL),
(490, 8, 146, 'Đã mở phiên biểu quyết', '46', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 01:45:55', NULL, NULL),
(491, 10, 146, 'Đã mở phiên biểu quyết', '46', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 01:45:55', NULL, NULL),
(492, 11, 146, 'Đã mở phiên biểu quyết', '46', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 01:45:55', NULL, NULL),
(493, 13, 146, 'Đã mở phiên biểu quyết', '46', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 01:45:55', NULL, NULL),
(494, 6, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:48:21', NULL, NULL),
(495, 8, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:48:21', NULL, NULL),
(496, 10, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:48:21', NULL, NULL),
(497, 11, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:48:21', NULL, NULL),
(498, 13, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:48:21', NULL, NULL),
(499, 6, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:49:11', NULL, NULL),
(500, 8, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:49:11', NULL, NULL),
(501, 10, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:49:11', NULL, NULL),
(502, 11, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:49:11', NULL, NULL),
(503, 13, 146, 'Đã mở lượt bầu chọn', 'ádsadas á', 'BAU_CHON_MO', 0, NULL, '2026-11-30 01:49:11', NULL, NULL),
(504, 4, 146, 'Cuộc họp đã kết thúc', 'ádsadas á · Có thể soạn biên bản và kết luận.', 'CUOC_HOP_KET_THUC', 0, NULL, '2026-11-30 01:51:39', NULL, NULL),
(505, 4, 146, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-30 01:51:47', NULL, NULL),
(506, 4, 146, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-30 01:51:53', NULL, NULL),
(507, 13, 146, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(508, 5, 146, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(509, 6, 146, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(510, 8, 146, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(511, 10, 146, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(512, 11, 146, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(513, 13, 146, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(514, 17, 146, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: ádsadas á', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:51:59', NULL, NULL),
(515, 13, 146, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_DUYET', 0, NULL, '2026-11-30 01:52:01', NULL, NULL),
(516, 5, 146, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:52:02', NULL, NULL),
(517, 6, 146, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:52:02', NULL, NULL),
(518, 8, 146, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:52:02', NULL, NULL),
(519, 10, 146, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:52:02', NULL, NULL),
(520, 11, 146, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:52:02', NULL, NULL),
(521, 13, 146, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:52:02', NULL, NULL),
(522, 17, 146, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: ádsadas á', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 01:52:02', NULL, NULL),
(523, 10, 147, 'Có đề xuất cuộc họp cần tiếp nhận', 'họp kế hoạch 50%', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-11-30 02:02:17', NULL, NULL),
(524, 11, 147, 'Đề xuất đã được tiếp nhận', 'họp kế hoạch 50%', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-11-30 02:02:55', NULL, NULL),
(525, 11, 147, 'Có kế hoạch cuộc họp cần bạn xem xét', 'họp kế hoạch 50%', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-30 02:04:26', NULL, NULL),
(526, 10, 147, 'Đã đồng ý trình kế hoạch lên cấp duyệt tiếp theo', 'họp kế hoạch 50%', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-11-30 02:04:39', NULL, NULL),
(527, 6, 147, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'họp kế hoạch 50%', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-30 02:05:11', NULL, NULL),
(528, 4, 147, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'họp kế hoạch 50%', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-30 02:05:11', NULL, NULL),
(529, 11, 147, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'họp kế hoạch 50%', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-11-30 02:05:11', NULL, NULL),
(530, 11, 147, 'Hồ sơ đã được tiếp nhận để rà soát', 'họp kế hoạch 50%', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-11-30 02:05:24', NULL, NULL),
(531, 10, 147, 'Hồ sơ đã được tiếp nhận để rà soát', 'họp kế hoạch 50%', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-11-30 02:05:24', NULL, NULL),
(532, 4, 147, 'Hồ sơ đã được tiếp nhận để rà soát', 'họp kế hoạch 50%', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-11-30 02:05:24', NULL, NULL),
(533, 4, 147, 'Kế hoạch cuộc họp đang chờ phê duyệt', 'họp kế hoạch 50%', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-30 02:05:25', NULL, NULL),
(534, 10, 147, 'Kế hoạch cuộc họp đang chờ phê duyệt', 'họp kế hoạch 50%', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-30 02:05:25', NULL, NULL),
(535, 11, 147, 'Kế hoạch cuộc họp đang chờ phê duyệt', 'họp kế hoạch 50%', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-11-30 02:05:25', NULL, NULL),
(536, 11, 147, 'Kế hoạch và lịch họp đã được duyệt', 'họp kế hoạch 50%', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 02:05:32', NULL, NULL),
(537, 10, 147, 'Kế hoạch và lịch họp đã được duyệt', 'họp kế hoạch 50%', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 02:05:32', NULL, NULL),
(538, 6, 147, 'Kế hoạch và lịch họp đã được duyệt', 'họp kế hoạch 50%', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 02:05:32', NULL, NULL),
(539, 4, 147, 'Bạn có lời mời họp', 'họp kế hoạch 50%', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:06:10', NULL, NULL),
(540, 11, 147, 'Bạn có lời mời họp', 'họp kế hoạch 50%', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:06:10', NULL, NULL),
(541, 8, 147, 'Bạn có lời mời họp', 'họp kế hoạch 50%', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:06:10', NULL, NULL),
(542, 13, 147, 'Bạn có lời mời họp', 'họp kế hoạch 50%', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:06:10', NULL, NULL),
(543, 14, 147, 'Bạn có lời mời họp', 'họp kế hoạch 50%', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:06:10', NULL, NULL),
(544, 10, 147, 'Cuộc họp đã bắt đầu', 'họp kế hoạch 50%', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:08:34', NULL, NULL),
(545, 4, 147, 'Cuộc họp đã bắt đầu', 'họp kế hoạch 50%', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:08:34', NULL, NULL),
(546, 6, 147, 'Cuộc họp đã bắt đầu', 'họp kế hoạch 50%', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:08:34', NULL, NULL),
(547, 8, 147, 'Cuộc họp đã bắt đầu', 'họp kế hoạch 50%', 'CUOC_HOP_BAT_DAU', 1, '2026-12-01 09:01:52', '2026-11-30 02:08:34', NULL, NULL),
(548, 13, 147, 'Cuộc họp đã bắt đầu', 'họp kế hoạch 50%', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:08:34', NULL, NULL),
(549, 14, 147, 'Cuộc họp đã bắt đầu', 'họp kế hoạch 50%', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:08:34', NULL, NULL),
(550, 4, 147, 'Đã công bố nghị quyết', 'aaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 02:09:12', NULL, NULL),
(551, 6, 147, 'Đã công bố nghị quyết', 'aaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 02:09:12', NULL, NULL),
(552, 8, 147, 'Đã công bố nghị quyết', 'aaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 02:09:12', NULL, NULL),
(553, 10, 147, 'Đã công bố nghị quyết', 'aaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 02:09:12', NULL, NULL),
(554, 13, 147, 'Đã công bố nghị quyết', 'aaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 02:09:12', NULL, NULL),
(555, 14, 147, 'Đã công bố nghị quyết', 'aaaaa', 'NGHI_QUYET_CONG_BO', 0, NULL, '2026-11-30 02:09:12', NULL, NULL),
(556, 4, 147, 'Đã mở phiên biểu quyết', 'aaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 02:09:30', NULL, NULL),
(557, 6, 147, 'Đã mở phiên biểu quyết', 'aaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 02:09:30', NULL, NULL),
(558, 8, 147, 'Đã mở phiên biểu quyết', 'aaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 02:09:30', NULL, NULL),
(559, 10, 147, 'Đã mở phiên biểu quyết', 'aaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 02:09:30', NULL, NULL),
(560, 13, 147, 'Đã mở phiên biểu quyết', 'aaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 02:09:30', NULL, NULL),
(561, 14, 147, 'Đã mở phiên biểu quyết', 'aaaaa', 'BIEU_QUYET_MO', 0, NULL, '2026-11-30 02:09:30', NULL, NULL),
(562, 4, 147, 'Đã mở lượt bầu chọn', 'họp kế hoạch 50%', 'BAU_CHON_MO', 0, NULL, '2026-11-30 02:11:27', NULL, NULL),
(563, 6, 147, 'Đã mở lượt bầu chọn', 'họp kế hoạch 50%', 'BAU_CHON_MO', 0, NULL, '2026-11-30 02:11:27', NULL, NULL),
(564, 8, 147, 'Đã mở lượt bầu chọn', 'họp kế hoạch 50%', 'BAU_CHON_MO', 0, NULL, '2026-11-30 02:11:27', NULL, NULL),
(565, 10, 147, 'Đã mở lượt bầu chọn', 'họp kế hoạch 50%', 'BAU_CHON_MO', 0, NULL, '2026-11-30 02:11:27', NULL, NULL),
(566, 13, 147, 'Đã mở lượt bầu chọn', 'họp kế hoạch 50%', 'BAU_CHON_MO', 0, NULL, '2026-11-30 02:11:27', NULL, NULL),
(567, 14, 147, 'Đã mở lượt bầu chọn', 'họp kế hoạch 50%', 'BAU_CHON_MO', 0, NULL, '2026-11-30 02:11:27', NULL, NULL),
(568, 11, 147, 'Cuộc họp đã kết thúc', 'họp kế hoạch 50% · Có thể soạn biên bản và kết luận.', 'CUOC_HOP_KET_THUC', 0, NULL, '2026-11-30 02:15:39', NULL, NULL),
(569, 11, 147, 'Biên bản cuộc họp cần được duyệt', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_CHO_DUYET', 0, NULL, '2026-11-30 02:15:45', NULL, NULL),
(570, 11, 147, 'Kết luận cuộc họp cần được duyệt', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_CHO_DUYET', 0, NULL, '2026-11-30 02:15:49', NULL, NULL),
(571, 10, 147, 'Biên bản đã được duyệt và chờ chủ trì phát hành', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_DA_DUYET', 0, NULL, '2026-11-30 02:15:53', NULL, NULL),
(572, 4, 147, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:54', NULL, NULL),
(573, 6, 147, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:54', NULL, NULL),
(574, 8, 147, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_DA_PHAT_HANH', 1, '2026-12-01 09:01:42', '2026-11-30 02:15:54', NULL, NULL),
(575, 10, 147, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:54', NULL, NULL),
(576, 13, 147, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:54', NULL, NULL),
(577, 14, 147, 'Biên bản cuộc họp đã được phát hành', 'Biên bản cuộc họp: họp kế hoạch 50%', 'BIEN_BAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:54', NULL, NULL),
(578, 10, 147, 'Kết luận đã được duyệt và chờ chủ trì phát hành', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_DA_DUYET', 0, NULL, '2026-11-30 02:15:56', NULL, NULL),
(579, 4, 147, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:57', NULL, NULL),
(580, 6, 147, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:57', NULL, NULL),
(581, 8, 147, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:57', NULL, NULL),
(582, 10, 147, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:57', NULL, NULL),
(583, 13, 147, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:57', NULL, NULL),
(584, 14, 147, 'Kết luận cuộc họp đã được phát hành', 'Kết luận cuộc họp: họp kế hoạch 50%', 'KET_LUAN_DA_PHAT_HANH', 0, NULL, '2026-11-30 02:15:57', NULL, NULL),
(585, 13, NULL, 'Có yêu cầu bầu lại cần tiếp nhận', 'bầu lại thư kí', 'NHOM_BAU_LAI', 0, NULL, '2026-11-30 02:18:02', NULL, NULL),
(586, 11, NULL, 'Yêu cầu bầu lại đã được tiếp nhận', 'bầu lại thư kí', 'NHOM_BAU_LAI', 0, NULL, '2026-11-30 02:18:25', NULL, NULL),
(587, 5, NULL, 'Kế hoạch bầu lại chờ duyệt', 'bầu lại thư kí', 'NHOM_BAU_LAI', 0, NULL, '2026-11-30 02:18:46', NULL, NULL),
(588, 11, NULL, 'Đã duyệt kế hoạch bầu lại', 'bầu lại thư kí', 'NHOM_BAU_LAI', 0, NULL, '2026-11-30 02:18:56', NULL, NULL),
(589, 13, NULL, 'Đã duyệt kế hoạch bầu lại', 'bầu lại thư kí', 'NHOM_BAU_LAI', 0, NULL, '2026-11-30 02:18:56', NULL, NULL),
(590, 5, NULL, 'Có yêu cầu thay đổi nhân sự nhóm', 'NHÓM LIÊN BAN · a', 'NHOM_THANH_VIEN', 0, NULL, '2026-11-30 02:20:44', NULL, NULL),
(591, 11, NULL, 'Yêu cầu đổi nhân sự đã bị từ chối', 'NHÓM LIÊN BAN', 'NHOM_THANH_VIEN', 0, NULL, '2026-11-30 02:20:56', NULL, NULL),
(592, 13, 148, 'Có đề xuất cuộc họp cần tiếp nhận', 'aa', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-11-30 02:21:22', NULL, NULL),
(593, 5, 148, 'Đề xuất đã được tiếp nhận', 'aa', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-11-30 02:21:56', NULL, NULL),
(594, 5, 148, 'Có kế hoạch cuộc họp cần bạn xem xét', 'aa', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-11-30 02:22:21', NULL, NULL),
(595, 13, 148, 'Kế hoạch và lịch họp đã được duyệt', 'aa', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 02:22:44', NULL, NULL),
(596, 11, 148, 'Lịch họp nhóm cần phối hợp', 'aa · 08:00 30/11/2026', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-11-30 02:22:44', NULL, NULL),
(597, 5, 148, 'Bạn có lời mời họp', 'aa', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:22:55', NULL, NULL),
(598, 11, 148, 'Bạn có lời mời họp', 'aa', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:22:55', NULL, NULL),
(599, 10, 148, 'Bạn có lời mời họp', 'aa', 'LOI_MOI_HOP', 0, NULL, '2026-11-30 02:22:55', NULL, NULL),
(600, 8, 148, 'Bạn có lời mời họp', 'aa', 'LOI_MOI_HOP', 1, '2026-12-01 09:01:37', '2026-11-30 02:22:55', NULL, NULL),
(601, 13, 148, 'Có phản hồi lời mời họp', 'Nguyễn Quốc Bảo đã xác nhận tham dự aa', 'PHAN_HOI_LOI_MOI', 0, NULL, '2026-11-30 02:23:09', NULL, NULL),
(602, 13, 148, 'Có phản hồi lời mời họp', 'Phạm Mai Anh đã xác nhận tham dự aa', 'PHAN_HOI_LOI_MOI', 0, NULL, '2026-11-30 02:23:14', NULL, NULL),
(603, 13, 148, 'Có phản hồi lời mời họp', 'Trần Văn Minh đã xác nhận tham dự aa', 'PHAN_HOI_LOI_MOI', 0, NULL, '2026-11-30 02:23:18', NULL, NULL),
(604, 13, 148, 'Có phản hồi lời mời họp', 'Nguyen Van Can Bo đã xác nhận tham dự aa', 'PHAN_HOI_LOI_MOI', 0, NULL, '2026-11-30 02:23:22', NULL, NULL),
(605, 5, 148, 'Cuộc họp đã bắt đầu', 'aa', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:23:27', NULL, NULL),
(606, 8, 148, 'Cuộc họp đã bắt đầu', 'aa', 'CUOC_HOP_BAT_DAU', 1, '2026-12-01 09:01:33', '2026-11-30 02:23:27', NULL, NULL),
(607, 10, 148, 'Cuộc họp đã bắt đầu', 'aa', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:23:27', NULL, NULL),
(608, 11, 148, 'Cuộc họp đã bắt đầu', 'aa', 'CUOC_HOP_BAT_DAU', 0, NULL, '2026-11-30 02:23:27', NULL, NULL),
(609, 5, 148, 'Cuộc họp đã kết thúc', 'aa · Có thể soạn biên bản và kết luận.', 'CUOC_HOP_KET_THUC', 0, NULL, '2026-11-30 02:45:31', NULL, NULL),
(610, 5, NULL, 'Đã mở lượt bầu lại', 'Mở hồ sơ bầu lại để xem ứng viên và gửi phiếu.', 'NHOM_BAU_LAI_MO', 0, NULL, '2026-11-30 02:45:43', 2, 5),
(611, 8, NULL, 'Đã mở lượt bầu lại', 'Mở hồ sơ bầu lại để xem ứng viên và gửi phiếu.', 'NHOM_BAU_LAI_MO', 0, NULL, '2026-11-30 02:45:43', 2, 5),
(612, 10, NULL, 'Đã mở lượt bầu lại', 'Mở hồ sơ bầu lại để xem ứng viên và gửi phiếu.', 'NHOM_BAU_LAI_MO', 0, NULL, '2026-11-30 02:45:43', 2, 5),
(613, 11, NULL, 'Đã mở lượt bầu lại', 'Mở hồ sơ bầu lại để xem ứng viên và gửi phiếu.', 'NHOM_BAU_LAI_MO', 0, NULL, '2026-11-30 02:45:43', 2, 5),
(614, 4, NULL, 'Đã kiểm phiếu lượt bầu lại', 'Mở hồ sơ để xem kết quả kiểm phiếu.', 'NHOM_BAU_LAI', 0, NULL, '2026-11-30 02:46:46', 2, 5),
(615, 5, NULL, 'Đã kiểm phiếu lượt bầu lại', 'Mở hồ sơ để xem kết quả kiểm phiếu.', 'NHOM_BAU_LAI', 0, NULL, '2026-11-30 02:46:46', 2, 5),
(616, 13, NULL, 'Cần bàn giao chức danh', 'Mở hồ sơ bầu lại của nhóm để ghi nội dung bàn giao cho Phạm Mai Anh.', 'NHOM_BAN_GIAO', 0, NULL, '2026-11-30 02:46:55', 2, 5),
(617, 8, NULL, 'Đã xác nhận kết quả bầu Thư ký nhóm', 'Tổ trưởng Nguyen Van Can Bo đã xác nhận kết quả bầu cử. Phạm Mai Anh chính thức giữ chức danh Thư ký nhóm tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 1, '2026-12-01 09:01:22', '2026-11-30 02:46:55', 2, 5),
(618, 10, NULL, 'Đã xác nhận kết quả bầu Thư ký nhóm', 'Tổ trưởng Nguyen Van Can Bo đã xác nhận kết quả bầu cử. Phạm Mai Anh chính thức giữ chức danh Thư ký nhóm tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-30 02:46:55', 2, 5),
(619, 11, NULL, 'Đã xác nhận kết quả bầu Thư ký nhóm', 'Tổ trưởng Nguyen Van Can Bo đã xác nhận kết quả bầu cử. Phạm Mai Anh chính thức giữ chức danh Thư ký nhóm tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-30 02:46:55', 2, 5),
(620, 13, NULL, 'Đã xác nhận kết quả bầu Thư ký nhóm', 'Tổ trưởng Nguyen Van Can Bo đã xác nhận kết quả bầu cử. Phạm Mai Anh chính thức giữ chức danh Thư ký nhóm tại nhóm NHÓM LIÊN BAN.', 'NHOM_XAC_NHAN_KET_QUA_BAU', 0, NULL, '2026-11-30 02:46:55', 2, 5),
(621, 10, NULL, 'Có hồ sơ bàn giao cần tiếp nhận', 'Xem nội dung và thời gian xác nhận trong hồ sơ bầu lại của nhóm.', 'NHOM_BAN_GIAO', 0, NULL, '2026-11-30 02:47:06', 2, 5),
(622, 13, NULL, 'Đã xác nhận tiếp nhận bàn giao', 'Xem nội dung và thời gian xác nhận trong hồ sơ bầu lại của nhóm.', 'NHOM_BAN_GIAO', 0, NULL, '2026-11-30 02:47:13', 2, 5),
(623, 10, 149, 'Có đề xuất cuộc họp cần tiếp nhận', 'test họp nhóm', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-12-01 09:39:29', NULL, NULL),
(624, 5, 149, 'Đề xuất đã được tiếp nhận', 'test họp nhóm', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-12-01 09:39:51', NULL, NULL),
(625, 5, 149, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test họp nhóm', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-12-01 09:40:32', NULL, NULL),
(626, 10, 149, 'Kế hoạch và lịch họp đã được duyệt', 'test họp nhóm', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 09:40:55', NULL, NULL),
(627, 11, 149, 'Lịch họp nhóm cần phối hợp', 'test họp nhóm · 10:00 01/12/2026', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 09:40:55', NULL, NULL),
(628, 5, 149, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-01T11:00. hhhh', 'DOI_LICH', 0, NULL, '2026-12-01 09:42:13', NULL, NULL),
(629, 10, 149, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-01T11:00', 'DOI_LICH', 0, NULL, '2026-12-01 09:43:34', NULL, NULL),
(630, 10, 150, 'Có đề xuất cuộc họp cần tiếp nhận', 'test nhóm khách ngoài', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-12-01 09:44:41', NULL, NULL),
(631, 5, 150, 'Đề xuất đã được tiếp nhận', 'test nhóm khách ngoài', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-12-01 09:44:55', NULL, NULL),
(632, 5, 150, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test nhóm khách ngoài', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-12-01 09:46:19', NULL, NULL),
(633, 10, 150, 'Đã đồng ý trình kế hoạch lên cấp duyệt tiếp theo', 'test nhóm khách ngoài', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-12-01 09:46:43', NULL, NULL),
(634, 4, 150, 'Hồ sơ cuộc họp nhóm đang chờ lãnh đạo phê duyệt', 'test nhóm khách ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 1, '2026-12-01 09:47:19', '2026-12-01 09:47:00', NULL, NULL),
(635, 5, 150, 'Hồ sơ cuộc họp nhóm đang chờ lãnh đạo phê duyệt', 'test nhóm khách ngoài', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-12-01 09:47:00', NULL, NULL),
(636, 5, 150, 'Kế hoạch và lịch họp đã được duyệt', 'test nhóm khách ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 09:47:57', NULL, NULL),
(637, 10, 150, 'Kế hoạch và lịch họp đã được duyệt', 'test nhóm khách ngoài', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 09:47:57', NULL, NULL),
(638, 5, 150, 'Lịch họp nhóm cần phối hợp', 'test nhóm khách ngoài · 12:00 01/12/2026', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 09:47:57', NULL, NULL),
(639, 11, 150, 'Lịch họp nhóm cần phối hợp', 'test nhóm khách ngoài · 12:00 01/12/2026', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 09:47:57', NULL, NULL),
(640, 10, 151, 'Có đề xuất cuộc họp cần tiếp nhận', 'test luồng nhóm', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-12-01 10:01:33', NULL, NULL),
(641, 5, 151, 'Đề xuất đã được tiếp nhận', 'test luồng nhóm', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-12-01 10:01:44', NULL, NULL),
(642, 5, 151, 'Có kế hoạch cuộc họp cần bạn xem xét', 'test luồng nhóm', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-12-01 10:02:12', NULL, NULL),
(643, 10, 151, 'Đã đồng ý trình kế hoạch lên cấp duyệt tiếp theo', 'test luồng nhóm', 'KE_HOACH_DONG_Y_CAP_TREN', 0, NULL, '2026-12-01 10:02:21', NULL, NULL),
(644, 6, 151, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test luồng nhóm', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-12-01 10:02:37', NULL, NULL),
(645, 5, 151, 'Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận', 'test luồng nhóm', 'KE_HOACH_CHUYEN_CAP_TREN', 0, NULL, '2026-12-01 10:02:37', NULL, NULL),
(646, 5, 151, 'Hồ sơ đã được tiếp nhận để rà soát', 'test luồng nhóm', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-12-01 10:03:03', NULL, NULL),
(647, 10, 151, 'Hồ sơ đã được tiếp nhận để rà soát', 'test luồng nhóm', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-12-01 10:03:03', NULL, NULL),
(648, 4, 151, 'Hồ sơ đã được tiếp nhận để rà soát', 'test luồng nhóm', 'KE_HOACH_DA_TIEP_NHAN', 0, NULL, '2026-12-01 10:03:03', NULL, NULL),
(649, 4, 151, 'Kế hoạch cuộc họp đang chờ phê duyệt', 'test luồng nhóm', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-12-01 10:03:06', NULL, NULL),
(650, 10, 151, 'Kế hoạch cuộc họp đang chờ phê duyệt', 'test luồng nhóm', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-12-01 10:03:06', NULL, NULL),
(651, 5, 151, 'Kế hoạch cuộc họp đang chờ phê duyệt', 'test luồng nhóm', 'KE_HOACH_CHO_LANH_DAO', 0, NULL, '2026-12-01 10:03:06', NULL, NULL),
(652, 5, 151, 'Kế hoạch và lịch họp đã được duyệt', 'test luồng nhóm', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 10:03:35', NULL, NULL),
(653, 10, 151, 'Kế hoạch và lịch họp đã được duyệt', 'test luồng nhóm', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 10:03:35', NULL, NULL),
(654, 6, 151, 'Kế hoạch và lịch họp đã được duyệt', 'test luồng nhóm', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 10:03:35', NULL, NULL),
(655, 5, 151, 'Lịch họp nhóm cần phối hợp', 'test luồng nhóm · 13:00 01/12/2026', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 10:03:35', NULL, NULL),
(656, 11, 151, 'Lịch họp nhóm cần phối hợp', 'test luồng nhóm · 13:00 01/12/2026', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-01 10:03:35', NULL, NULL),
(657, 27, NULL, 'Bạn đã được rút khỏi nhóm', 'hihi lập nhóm nội bổ thử xem sao · a', 'NHOM_THANH_VIEN', 0, NULL, '2026-12-02 16:07:58', 3, NULL),
(658, 17, NULL, 'Đã cập nhật nhân sự nhóm', 'hihi lập nhóm nội bổ thử xem sao', 'NHOM_THANH_VIEN', 0, NULL, '2026-12-02 16:08:35', 3, NULL),
(659, 16, NULL, 'Đã cập nhật nhân sự nhóm', 'NHÓM LIÊN BAN', 'NHOM_THANH_VIEN', 1, '2026-12-02 16:23:44', '2026-12-02 16:23:37', 2, NULL),
(660, 6, 152, 'Có đề xuất cuộc họp cần tiếp nhận', 'họp test dời lịch họp', 'KE_HOACH_DE_XUAT_MOI', 0, NULL, '2026-12-02 16:41:58', NULL, NULL),
(661, 4, 152, 'Đề xuất đã được tiếp nhận', 'họp test dời lịch họp', 'KE_HOACH_TIEP_NHAN', 0, NULL, '2026-12-02 16:42:09', NULL, NULL),
(662, 4, 152, 'Có kế hoạch cuộc họp cần bạn xem xét', 'họp test dời lịch họp', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-12-02 16:42:53', NULL, NULL),
(663, 6, 152, 'Kế hoạch cần được chỉnh sửa', 'ấdsa', 'KE_HOACH_YEU_CAU_CHINH_SUA', 0, NULL, '2026-12-02 16:43:07', NULL, NULL),
(664, 4, 152, 'Có kế hoạch cuộc họp cần bạn xem xét', 'họp test dời lịch họp', 'KE_HOACH_CHO_DUYET', 0, NULL, '2026-12-02 16:43:23', NULL, NULL),
(665, 6, 152, 'Kế hoạch và lịch họp đã được duyệt', 'họp test dời lịch họp', 'KE_HOACH_DA_DUYET', 0, NULL, '2026-12-02 16:43:28', NULL, NULL),
(666, 17, 152, 'Bạn có lời mời họp', 'họp test dời lịch họp', 'LOI_MOI_HOP', 0, NULL, '2026-12-02 16:44:00', NULL, NULL),
(667, 9, 152, 'Bạn có lời mời họp', 'họp test dời lịch họp', 'LOI_MOI_HOP', 0, NULL, '2026-12-02 16:44:00', NULL, NULL),
(668, 11, 152, 'Bạn có lời mời họp', 'họp test dời lịch họp', 'LOI_MOI_HOP', 0, NULL, '2026-12-02 16:44:00', NULL, NULL);
INSERT INTO `thong_bao` (`thong_bao_id`, `nguoi_dung_id`, `cuoc_hop_id`, `tieu_de`, `noi_dung`, `loai_thong_bao`, `da_doc`, `thoi_gian_doc`, `ngay_tao`, `nhom_id`, `bau_lai_yeu_cau_id`) VALUES
(669, 12, 152, 'Bạn có lời mời họp', 'họp test dời lịch họp', 'LOI_MOI_HOP', 0, NULL, '2026-12-02 16:44:00', NULL, NULL),
(670, 8, 152, 'Bạn có lời mời họp', 'họp test dời lịch họp', 'LOI_MOI_HOP', 0, NULL, '2026-12-02 16:44:00', NULL, NULL),
(671, 13, 152, 'Bạn có lời mời họp', 'họp test dời lịch họp', 'LOI_MOI_HOP', 0, NULL, '2026-12-02 16:44:00', NULL, NULL),
(672, 16, 152, 'Bạn có lời mời họp', 'họp test dời lịch họp', 'LOI_MOI_HOP', 0, NULL, '2026-12-02 16:44:11', NULL, NULL),
(673, 4, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(674, 9, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(675, 11, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(676, 12, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(677, 13, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(678, 16, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(679, 17, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(680, 4, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T19:00. abc', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:46:45', NULL, NULL),
(681, 6, 152, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-02T19:00', 'DOI_LICH', 0, NULL, '2026-12-02 16:47:48', NULL, NULL),
(682, 9, 152, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-02T19:00', 'DOI_LICH', 0, NULL, '2026-12-02 16:47:48', NULL, NULL),
(683, 11, 152, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-02T19:00', 'DOI_LICH', 0, NULL, '2026-12-02 16:47:48', NULL, NULL),
(684, 12, 152, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-02T19:00', 'DOI_LICH', 0, NULL, '2026-12-02 16:47:48', NULL, NULL),
(685, 13, 152, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-02T19:00', 'DOI_LICH', 0, NULL, '2026-12-02 16:47:48', NULL, NULL),
(686, 16, 152, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-02T19:00', 'DOI_LICH', 0, NULL, '2026-12-02 16:47:48', NULL, NULL),
(687, 17, 152, 'Đã xác nhận giờ họp mới', 'Giờ họp mới: 2026-12-02T19:00', 'DOI_LICH', 0, NULL, '2026-12-02 16:47:48', NULL, NULL),
(688, 4, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(689, 9, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(690, 11, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(691, 12, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(692, 13, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(693, 16, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(694, 17, 152, 'Chờ xác nhận dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(695, 4, 152, 'Có đề xuất dời lịch', 'Giờ đề xuất: 2026-12-02T20:00. dời lịch test', 'DOI_LICH_CAP_NHAT', 0, NULL, '2026-12-02 16:48:21', NULL, NULL),
(696, 6, 152, 'Giữ lịch họp cũ', 'giư lịch cũ', 'DOI_LICH', 0, NULL, '2026-12-02 16:53:23', NULL, NULL),
(697, 9, 152, 'Giữ lịch họp cũ', 'giư lịch cũ', 'DOI_LICH', 0, NULL, '2026-12-02 16:53:23', NULL, NULL),
(698, 11, 152, 'Giữ lịch họp cũ', 'giư lịch cũ', 'DOI_LICH', 1, '2026-12-02 18:14:31', '2026-12-02 16:53:23', NULL, NULL),
(699, 12, 152, 'Giữ lịch họp cũ', 'giư lịch cũ', 'DOI_LICH', 0, NULL, '2026-12-02 16:53:23', NULL, NULL),
(700, 13, 152, 'Giữ lịch họp cũ', 'giư lịch cũ', 'DOI_LICH', 0, NULL, '2026-12-02 16:53:23', NULL, NULL),
(701, 16, 152, 'Giữ lịch họp cũ', 'giư lịch cũ', 'DOI_LICH', 0, NULL, '2026-12-02 16:53:23', NULL, NULL),
(702, 17, 152, 'Giữ lịch họp cũ', 'giư lịch cũ', 'DOI_LICH', 0, NULL, '2026-12-02 16:53:23', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `ung_vien_vong_bau`
--

DROP TABLE IF EXISTS `ung_vien_vong_bau`;
CREATE TABLE IF NOT EXISTS `ung_vien_vong_bau` (
  `vong_bau_id` int NOT NULL,
  `nguoi_dung_id` int NOT NULL,
  `ho_ten` varchar(255) NOT NULL,
  `so_luot_chon` int DEFAULT NULL,
  `ket_qua` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`vong_bau_id`,`nguoi_dung_id`),
  KEY `nguoi_dung_id` (`nguoi_dung_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `ung_vien_vong_bau`
--

INSERT INTO `ung_vien_vong_bau` (`vong_bau_id`, `nguoi_dung_id`, `ho_ten`, `so_luot_chon`, `ket_qua`) VALUES
(1, 17, 'Cán bộ kiểm thử 01', NULL, NULL),
(1, 18, 'Cán bộ kiểm thử 02', NULL, NULL),
(1, 19, 'Cán bộ kiểm thử 03', NULL, NULL),
(1, 20, 'Cán bộ kiểm thử 04', NULL, NULL),
(1, 21, 'Cán bộ kiểm thử 05', NULL, NULL),
(1, 22, 'Cán bộ kiểm thử 06', NULL, NULL),
(1, 23, 'Cán bộ kiểm thử 07', NULL, NULL),
(1, 24, 'Cán bộ kiểm thử 08', NULL, NULL),
(1, 25, 'Cán bộ kiểm thử 09', NULL, NULL),
(1, 26, 'Cán bộ kiểm thử 10', NULL, NULL),
(2, 17, 'Cán bộ kiểm thử 01', 5, 'DONG_PHIEU'),
(2, 18, 'Cán bộ kiểm thử 02', 3, 'LOAI'),
(2, 19, 'Cán bộ kiểm thử 03', 5, 'DONG_PHIEU'),
(2, 20, 'Cán bộ kiểm thử 04', 6, 'DUOC_CHON'),
(2, 21, 'Cán bộ kiểm thử 05', 8, 'DUOC_CHON'),
(2, 22, 'Cán bộ kiểm thử 06', 3, 'LOAI'),
(2, 23, 'Cán bộ kiểm thử 07', 8, 'DUOC_CHON'),
(2, 24, 'Cán bộ kiểm thử 08', 3, 'LOAI'),
(2, 25, 'Cán bộ kiểm thử 09', 4, 'LOAI'),
(2, 26, 'Cán bộ kiểm thử 10', 5, 'DONG_PHIEU'),
(3, 17, 'Cán bộ kiểm thử 01', NULL, NULL),
(3, 19, 'Cán bộ kiểm thử 03', NULL, NULL),
(3, 26, 'Cán bộ kiểm thử 10', NULL, NULL),
(4, 17, 'Cán bộ kiểm thử 01', 5, 'DUOC_CHON'),
(4, 19, 'Cán bộ kiểm thử 03', 4, 'LOAI'),
(4, 20, 'Cán bộ kiểm thử 04', 5, 'DUOC_CHON'),
(4, 21, 'Cán bộ kiểm thử 05', 5, 'DUOC_CHON'),
(4, 23, 'Cán bộ kiểm thử 07', 6, 'DUOC_CHON'),
(4, 26, 'Cán bộ kiểm thử 10', 5, 'DUOC_CHON'),
(5, 17, 'Cán bộ kiểm thử 01', NULL, NULL),
(5, 20, 'Cán bộ kiểm thử 04', NULL, NULL),
(5, 21, 'Cán bộ kiểm thử 05', NULL, NULL),
(5, 23, 'Cán bộ kiểm thử 07', NULL, NULL),
(5, 26, 'Cán bộ kiểm thử 10', NULL, NULL),
(6, 17, 'Cán bộ kiểm thử 01', 3, 'LOAI'),
(6, 18, 'Cán bộ kiểm thử 02', 3, 'LOAI'),
(6, 19, 'Cán bộ kiểm thử 03', 3, 'LOAI'),
(6, 20, 'Cán bộ kiểm thử 04', 3, 'LOAI'),
(6, 21, 'Cán bộ kiểm thử 05', 3, 'LOAI'),
(6, 22, 'Cán bộ kiểm thử 06', 3, 'LOAI'),
(6, 23, 'Cán bộ kiểm thử 07', 3, 'DUOC_CHON'),
(6, 24, 'Cán bộ kiểm thử 08', 3, 'LOAI'),
(6, 25, 'Cán bộ kiểm thử 09', 3, 'LOAI'),
(6, 26, 'Cán bộ kiểm thử 10', 3, 'LOAI'),
(7, 17, 'Cán bộ kiểm thử 01', 1, 'LOAI'),
(7, 18, 'Cán bộ kiểm thử 02', 0, 'LOAI'),
(7, 19, 'Cán bộ kiểm thử 03', 1, 'LOAI'),
(7, 20, 'Cán bộ kiểm thử 04', 0, 'LOAI'),
(7, 21, 'Cán bộ kiểm thử 05', 1, 'LOAI'),
(7, 22, 'Cán bộ kiểm thử 06', 1, 'LOAI'),
(7, 23, 'Cán bộ kiểm thử 07', 3, 'DUOC_CHON'),
(7, 24, 'Cán bộ kiểm thử 08', 2, 'LOAI'),
(7, 25, 'Cán bộ kiểm thử 09', 1, 'LOAI'),
(7, 26, 'Cán bộ kiểm thử 10', 0, 'LOAI'),
(8, 17, 'Cán bộ kiểm thử 01', 1, 'LOAI'),
(8, 18, 'Cán bộ kiểm thử 02', 2, 'LOAI'),
(8, 19, 'Cán bộ kiểm thử 03', 2, 'LOAI'),
(8, 20, 'Cán bộ kiểm thử 04', 3, 'LOAI'),
(8, 21, 'Cán bộ kiểm thử 05', 3, 'LOAI'),
(8, 22, 'Cán bộ kiểm thử 06', 2, 'LOAI'),
(8, 23, 'Cán bộ kiểm thử 07', 4, 'DUOC_CHON'),
(8, 24, 'Cán bộ kiểm thử 08', 0, 'LOAI'),
(8, 25, 'Cán bộ kiểm thử 09', 1, 'LOAI'),
(8, 26, 'Cán bộ kiểm thử 10', 2, 'LOAI'),
(9, 4, 'Nguyen Van Test Updated', 2, 'LOAI'),
(9, 6, 'Nguyễn Thị Lan', 1, 'LOAI'),
(9, 17, 'Cán bộ kiểm thử 01', 0, 'LOAI'),
(9, 18, 'Cán bộ kiểm thử 02', 2, 'LOAI'),
(9, 19, 'Cán bộ kiểm thử 03', 4, 'DUOC_CHON'),
(9, 20, 'Cán bộ kiểm thử 04', 1, 'LOAI'),
(9, 21, 'Cán bộ kiểm thử 05', 3, 'LOAI'),
(9, 22, 'Cán bộ kiểm thử 06', 4, 'LOAI'),
(9, 23, 'Cán bộ kiểm thử 07', 3, 'LOAI'),
(9, 24, 'Cán bộ kiểm thử 08', 2, 'LOAI'),
(9, 25, 'Cán bộ kiểm thử 09', 4, 'DUOC_CHON'),
(9, 26, 'Cán bộ kiểm thử 10', 4, 'DUOC_CHON'),
(10, 19, 'Cán bộ kiểm thử 03', 7, 'DUOC_CHON'),
(10, 22, 'Cán bộ kiểm thử 06', 7, 'LOAI'),
(10, 25, 'Cán bộ kiểm thử 09', 9, 'DUOC_CHON'),
(10, 26, 'Cán bộ kiểm thử 10', 7, 'DUOC_CHON'),
(11, 19, 'Cán bộ kiểm thử 03', 9, 'DUOC_CHON'),
(11, 22, 'Cán bộ kiểm thử 06', 3, 'LOAI'),
(11, 26, 'Cán bộ kiểm thử 10', 8, 'DUOC_CHON'),
(12, 17, 'Cán bộ kiểm thử 01', 2, 'DUOC_CHON'),
(12, 18, 'Cán bộ kiểm thử 02', 1, 'LOAI'),
(12, 19, 'Cán bộ kiểm thử 03', 0, 'LOAI'),
(13, 5, 'Nguyen Van Can Bo', 0, 'LOAI'),
(13, 8, 'Trần Văn Minh', 1, 'LOAI'),
(13, 11, 'Nguyễn Quốc Bảo', 3, 'DUOC_CHON'),
(13, 13, 'Võ Minh Đức', 0, 'LOAI'),
(14, 5, 'Nguyen Van Can Bo', 0, 'LOAI'),
(14, 8, 'Trần Văn Minh', 1, 'LOAI'),
(14, 11, 'Nguyễn Quốc Bảo', 3, 'DUOC_CHON'),
(14, 13, 'Võ Minh Đức', 0, 'LOAI'),
(15, 8, 'Trần Văn Minh', NULL, NULL),
(15, 11, 'Nguyễn Quốc Bảo', NULL, NULL),
(15, 13, 'Võ Minh Đức', NULL, NULL),
(16, 5, 'Nguyen Van Can Bo', NULL, NULL),
(16, 8, 'Trần Văn Minh', NULL, NULL),
(17, 5, 'Nguyen Van Can Bo', 3, 'DUOC_CHON'),
(17, 8, 'Trần Văn Minh', 1, 'LOAI'),
(18, 5, 'Nguyen Van Can Bo', NULL, NULL),
(19, 5, 'Nguyen Van Can Bo', NULL, NULL),
(19, 8, 'Trần Văn Minh', NULL, NULL),
(20, 5, 'Nguyen Van Can Bo', NULL, NULL),
(20, 8, 'Trần Văn Minh', NULL, NULL),
(21, 5, 'Nguyen Van Can Bo', NULL, NULL),
(21, 11, 'Nguyễn Quốc Bảo', NULL, NULL),
(22, 5, 'Nguyen Van Can Bo', NULL, NULL),
(22, 8, 'Trần Văn Minh', NULL, NULL),
(23, 10, 'Phạm Mai Anh', 3, 'DUOC_CHON'),
(23, 11, 'Nguyễn Quốc Bảo', 0, 'LOAI'),
(23, 16, 'luchithanh', 0, 'LOAI'),
(24, 8, 'Trần Văn Minh', 1, 'DONG_PHIEU'),
(24, 11, 'Nguyễn Quốc Bảo', 1, 'DONG_PHIEU'),
(25, 8, 'Trần Văn Minh', NULL, NULL),
(25, 11, 'Nguyễn Quốc Bảo', NULL, NULL),
(26, 5, 'Nguyen Van Can Bo', 1, 'LOAI'),
(26, 8, 'Trần Văn Minh', 2, 'LOAI'),
(26, 10, 'Phạm Mai Anh', 2, 'LOAI'),
(26, 11, 'Nguyễn Quốc Bảo', 2, 'DUOC_CHON'),
(26, 13, 'Võ Minh Đức', 1, 'LOAI'),
(27, 8, 'Trần Văn Minh', 1, 'LOAI'),
(27, 10, 'Phạm Mai Anh', 1, 'LOAI'),
(27, 11, 'Nguyễn Quốc Bảo', 3, 'DUOC_CHON'),
(28, 6, 'Nguyễn Thị Lan', 1, 'LOAI'),
(28, 8, 'Trần Văn Minh', 0, 'LOAI'),
(28, 10, 'Phạm Mai Anh', 5, 'DUOC_CHON'),
(28, 11, 'Nguyễn Quốc Bảo', 3, 'DUOC_CHON'),
(28, 13, 'Võ Minh Đức', 3, 'LOAI'),
(29, 11, 'Nguyễn Quốc Bảo', 4, 'DUOC_CHON'),
(29, 13, 'Võ Minh Đức', 2, 'LOAI'),
(30, 4, 'Nguyen Van Test Updated', 3, 'DUOC_CHON'),
(30, 6, 'Nguyễn Thị Lan', 0, 'LOAI'),
(30, 14, 'Đặng Hoàng Nam', 2, 'LOAI'),
(31, 8, 'Trần Văn Minh', NULL, NULL),
(31, 10, 'Phạm Mai Anh', NULL, NULL),
(31, 11, 'Nguyễn Quốc Bảo', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `vai_tro`
--

DROP TABLE IF EXISTS `vai_tro`;
CREATE TABLE IF NOT EXISTS `vai_tro` (
  `vai_tro_id` int NOT NULL AUTO_INCREMENT,
  `ma_vai_tro` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_vai_tro` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mo_ta` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOAT_DONG',
  PRIMARY KEY (`vai_tro_id`),
  UNIQUE KEY `uk_vai_tro_ma` (`ma_vai_tro`),
  UNIQUE KEY `uk_vai_tro_ten` (`ten_vai_tro`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `vai_tro`
--

INSERT INTO `vai_tro` (`vai_tro_id`, `ma_vai_tro`, `ten_vai_tro`, `mo_ta`, `trang_thai`) VALUES
(1, 'ADMIN', 'Quản trị hệ thống', 'Quản lý tài khoản và cấu hình hệ thống', 'HOAT_DONG'),
(2, 'THU_KY', 'Thư ký', 'Tổ chức cuộc họp, quản lý tài liệu và biên bản', 'HOAT_DONG'),
(3, 'LANH_DAO', 'Lãnh đạo', 'Phê duyệt cuộc họp, lịch họp và biên bản', 'HOAT_DONG'),
(4, 'CAN_BO', 'Cán bộ', 'Tham dự cuộc họp và cập nhật nhiệm vụ', 'HOAT_DONG');

-- --------------------------------------------------------

--
-- Table structure for table `vai_tro_chuc_vu`
--

DROP TABLE IF EXISTS `vai_tro_chuc_vu`;
CREATE TABLE IF NOT EXISTS `vai_tro_chuc_vu` (
  `vai_tro_id` int NOT NULL,
  `chuc_vu_id` int NOT NULL,
  PRIMARY KEY (`vai_tro_id`,`chuc_vu_id`),
  KEY `fk_vtcv_chuc_vu` (`chuc_vu_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `vong_bau`
--

DROP TABLE IF EXISTS `vong_bau`;
CREATE TABLE IF NOT EXISTS `vong_bau` (
  `vong_bau_id` int NOT NULL AUTO_INCREMENT,
  `cuoc_bau_id` int NOT NULL,
  `vong_truoc_id` int DEFAULT NULL,
  `so_vong` int NOT NULL,
  `so_lua_chon_moi_phieu` int NOT NULL,
  `so_nguoi_duoc_chon` int NOT NULL,
  `trang_thai` varchar(25) NOT NULL DEFAULT 'NHAP',
  `ngay_mo_nhom` datetime DEFAULT NULL,
  `ngay_dong_nhom` datetime DEFAULT NULL,
  `nguoi_trung_cu_nhom_id` int DEFAULT NULL,
  `nguoi_xac_nhan_nhom_id` int DEFAULT NULL,
  `ngay_xac_nhan_nhom` datetime DEFAULT NULL,
  `vong_bau_lai_cu_id` int DEFAULT NULL,
  PRIMARY KEY (`vong_bau_id`),
  UNIQUE KEY `vong_truoc_id` (`vong_truoc_id`,`so_vong`),
  UNIQUE KEY `uk_vb_bau_lai_cu` (`vong_bau_lai_cu_id`),
  KEY `cuoc_bau_id` (`cuoc_bau_id`),
  KEY `fk_vb_trung_cu_nhom` (`nguoi_trung_cu_nhom_id`),
  KEY `fk_vb_xac_nhan_nhom` (`nguoi_xac_nhan_nhom_id`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `vong_bau`
--

INSERT INTO `vong_bau` (`vong_bau_id`, `cuoc_bau_id`, `vong_truoc_id`, `so_vong`, `so_lua_chon_moi_phieu`, `so_nguoi_duoc_chon`, `trang_thai`, `ngay_mo_nhom`, `ngay_dong_nhom`, `nguoi_trung_cu_nhom_id`, `nguoi_xac_nhan_nhom_id`, `ngay_xac_nhan_nhom`, `vong_bau_lai_cu_id`) VALUES
(1, 1, NULL, 1, 5, 5, 'DA_HUY', NULL, NULL, NULL, NULL, NULL, NULL),
(2, 2, NULL, 1, 5, 5, 'CHO_PHAN_DINH', NULL, NULL, NULL, NULL, NULL, NULL),
(3, 2, 2, 1, 2, 2, 'NHAP', NULL, NULL, NULL, NULL, NULL, NULL),
(4, 3, NULL, 1, 5, 5, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(5, 3, 4, 2, 3, 3, 'NHAP', NULL, NULL, NULL, NULL, NULL, NULL),
(6, 4, NULL, 1, 3, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(7, 4, 6, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(8, 5, NULL, 1, 2, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(9, 6, NULL, 1, 3, 3, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(10, 6, 9, 1, 3, 3, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(11, 6, 10, 1, 2, 2, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(12, 7, NULL, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(13, 8, NULL, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(14, 9, NULL, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(15, 10, NULL, 1, 1, 1, 'DA_HUY', NULL, NULL, NULL, NULL, NULL, NULL),
(16, 11, NULL, 1, 1, 1, 'DA_HUY', NULL, NULL, NULL, NULL, NULL, NULL),
(17, 12, NULL, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(18, 13, NULL, 1, 1, 1, 'BAU_LAI', '2026-11-27 00:19:21', '2026-11-27 00:19:26', NULL, NULL, NULL, NULL),
(19, 14, NULL, 1, 1, 1, 'BAU_LAI', '2026-11-27 00:19:54', '2026-11-27 00:20:49', NULL, NULL, NULL, NULL),
(20, 14, 19, 2, 1, 1, 'DA_XAC_NHAN', '2026-11-27 00:23:33', '2026-11-27 00:23:57', 8, 4, '2026-11-27 00:24:13', NULL),
(21, 15, NULL, 1, 1, 1, 'DA_XAC_NHAN', '2026-11-27 01:07:50', '2026-11-27 01:08:47', 11, 4, '2026-11-27 01:10:03', NULL),
(22, 16, NULL, 1, 1, 1, 'DA_XAC_NHAN', '2026-11-27 01:52:41', '2026-11-27 22:15:43', 5, 4, '2026-11-27 22:16:32', NULL),
(23, 17, NULL, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(24, 18, NULL, 1, 2, 1, 'CHO_PHAN_DINH', NULL, NULL, NULL, NULL, NULL, NULL),
(25, 18, 24, 1, 1, 1, 'NHAP', NULL, NULL, NULL, NULL, NULL, NULL),
(26, 19, NULL, 1, 2, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(27, 19, 26, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(28, 20, NULL, 1, 2, 2, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(29, 20, 28, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(30, 21, NULL, 1, 1, 1, 'DA_CHOT', NULL, NULL, NULL, NULL, NULL, NULL),
(31, 22, NULL, 1, 1, 1, 'DA_XAC_NHAN', '2026-11-30 02:45:43', '2026-11-30 02:46:46', 10, 5, '2026-11-30 02:46:55', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `yeu_cau_phe_duyet`
--

DROP TABLE IF EXISTS `yeu_cau_phe_duyet`;
CREATE TABLE IF NOT EXISTS `yeu_cau_phe_duyet` (
  `yeu_cau_phe_duyet_id` int NOT NULL AUTO_INCREMENT,
  `loai_yeu_cau` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cuoc_hop_id` int NOT NULL,
  `lich_hop_id` int DEFAULT NULL,
  `phien_ban_id` int DEFAULT NULL,
  `nguoi_trinh_id` int NOT NULL,
  `thoi_gian_trinh` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `trang_thai` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHO_DUYET',
  `ghi_chu_trinh` text COLLATE utf8mb4_unicode_ci,
  `nguoi_duyet_id` int DEFAULT NULL,
  `thu_ky_tiep_nhan_id` int DEFAULT NULL,
  `cap_phe_duyet` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thu_ky_ban_giao_id` int DEFAULT NULL,
  `ke_hoach_da_trinh` longtext COLLATE utf8mb4_unicode_ci,
  `yeu_cau_truoc_id` int DEFAULT NULL,
  PRIMARY KEY (`yeu_cau_phe_duyet_id`),
  KEY `idx_ycpd_trang_thai_thoi_gian` (`trang_thai`,`thoi_gian_trinh`),
  KEY `idx_ycpd_cuoc_hop` (`cuoc_hop_id`),
  KEY `fk_ycpd_lich_hop` (`lich_hop_id`),
  KEY `fk_ycpd_phien_ban` (`phien_ban_id`),
  KEY `fk_ycpd_nguoi_trinh` (`nguoi_trinh_id`),
  KEY `idx_ycpd_nguoi_duyet_tt` (`nguoi_duyet_id`,`trang_thai`),
  KEY `idx_ycpd_thu_ky_tt` (`thu_ky_tiep_nhan_id`,`trang_thai`),
  KEY `fk_yeu_cau_thu_ky_ban_giao` (`thu_ky_ban_giao_id`),
  KEY `idx_ycpd_yeu_cau_truoc` (`yeu_cau_truoc_id`)
) ;

--
-- Dumping data for table `yeu_cau_phe_duyet`
--

INSERT INTO `yeu_cau_phe_duyet` (`yeu_cau_phe_duyet_id`, `loai_yeu_cau`, `cuoc_hop_id`, `lich_hop_id`, `phien_ban_id`, `nguoi_trinh_id`, `thoi_gian_trinh`, `trang_thai`, `ghi_chu_trinh`, `nguoi_duyet_id`, `thu_ky_tiep_nhan_id`, `cap_phe_duyet`, `thu_ky_ban_giao_id`, `ke_hoach_da_trinh`, `yeu_cau_truoc_id`) VALUES
(201, 'KE_HOACH_CUOC_HOP', 103, NULL, NULL, 6, '2026-11-06 15:45:26', 'DA_DUYET', NULL, 5, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(202, 'KE_HOACH_CUOC_HOP', 104, NULL, NULL, 6, '2026-11-06 15:45:26', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', NULL, NULL, NULL),
(203, 'KE_HOACH_CUOC_HOP', 105, NULL, NULL, 6, '2026-11-06 15:45:26', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', NULL, NULL, NULL),
(204, 'KE_HOACH_CUOC_HOP', 106, NULL, NULL, 6, '2026-11-06 15:45:26', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', NULL, NULL, NULL),
(205, 'KE_HOACH_CUOC_HOP', 107, NULL, NULL, 6, '2026-11-06 15:45:26', 'DA_DUYET', NULL, 5, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(206, 'KE_HOACH_CUOC_HOP', 108, NULL, NULL, 6, '2026-11-06 15:45:26', 'DA_DUYET', NULL, 8, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(207, 'BIEN_BAN', 103, NULL, 503, 6, '2026-11-12 17:10:16', 'DA_DUYET', 'hihi', 5, NULL, NULL, NULL, NULL, NULL),
(208, 'KE_HOACH_CUOC_HOP', 109, NULL, NULL, 10, '2026-11-13 23:26:20', 'TRA_LAI', '11', 11, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(209, 'KE_HOACH_CUOC_HOP', 109, NULL, NULL, 10, '2026-11-13 23:27:45', 'DA_DUYET', 'cố gắng thêm', 11, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(210, 'KE_HOACH_CUOC_HOP', 110, NULL, NULL, 10, '2026-11-13 23:52:48', 'DA_DUYET', 'hahaat test', 11, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(211, 'BIEN_BAN', 110, NULL, 504, 10, '2026-11-14 00:06:26', 'TRA_LAI', 'test01', 11, NULL, NULL, NULL, NULL, NULL),
(212, 'BIEN_BAN', 110, NULL, 504, 10, '2026-11-14 00:07:41', 'TRA_LAI', 'hihi', 11, NULL, NULL, NULL, NULL, NULL),
(213, 'BIEN_BAN', 110, NULL, 504, 10, '2026-11-14 00:08:56', 'DA_DUYET', NULL, 11, NULL, NULL, NULL, NULL, NULL),
(214, 'KE_HOACH_CUOC_HOP', 111, NULL, NULL, 10, '2026-11-14 00:20:35', 'TRA_LAI', 'đã tải lên kế hoạch', 11, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(215, 'KE_HOACH_CUOC_HOP', 111, NULL, NULL, 10, '2026-11-14 00:21:51', 'DA_DUYET', 'thêm 2 file lý do quá nhỏ chưa nổi bật', 11, NULL, 'TRUONG_PHONG', NULL, NULL, NULL),
(216, 'BIEN_BAN', 111, NULL, 505, 10, '2026-11-14 00:40:16', 'TRA_LAI', 'abcdefg', 11, NULL, NULL, NULL, NULL, NULL),
(217, 'BIEN_BAN', 111, NULL, 505, 10, '2026-11-14 00:41:15', 'DA_DUYET', 'ko có file', 11, NULL, NULL, NULL, NULL, NULL),
(218, 'KE_HOACH_CUOC_HOP', 112, NULL, NULL, 10, '2026-11-14 11:32:05', 'DA_DUYET', 'hiha', 4, 6, 'LANH_DAO', NULL, NULL, NULL),
(219, 'KE_HOACH_CUOC_HOP', 113, 314, NULL, 10, '2026-11-14 13:16:20', 'TRA_LAI', 'aaaaaaaaaaaaa', 4, 6, 'LANH_DAO', 12, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":113,\"tieuDe\":\"Họp triển khai kế hoạch lần 5\",\"mucTieu\":\"aaaaaaa\",\"noiDungDuKien\":\"ccccccccc\",\"loaiHinh\":\"TRUC_TUYEN\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":314,\"thoiGianBatDau\":\"2026-11-14T13:17:00\",\"thoiGianKetThuc\":\"2026-11-14T14:16:00\",\"ghiChuTrinh\":\"aaaaaaaaaaaaa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Trần Ngọc Hân\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":null,\"viTriPhongHop\":null,\"quyetDinh\":null}', NULL),
(220, 'KE_HOACH_CUOC_HOP', 113, 315, NULL, 10, '2026-11-14 13:18:06', 'DA_DUYET', 'aaaaaaaaaaaaaaaaaa', 4, 6, 'LANH_DAO', 12, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":113,\"tieuDe\":\"Họp triển khai kế hoạch lần 5\",\"mucTieu\":\"aaaaaaa\",\"noiDungDuKien\":\"ccccccccc\",\"loaiHinh\":\"TRUC_TUYEN\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":315,\"thoiGianBatDau\":\"2026-11-14T13:20:00\",\"thoiGianKetThuc\":\"2026-11-14T15:17:00\",\"ghiChuTrinh\":\"aaaaaaaaaaaaaaaaaa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Trần Ngọc Hân\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":null,\"viTriPhongHop\":null,\"quyetDinh\":null}', NULL),
(221, 'KE_HOACH_CUOC_HOP', 114, 316, NULL, 10, '2026-11-14 15:16:16', 'TRA_LAI', 'bbb', 4, 6, 'LANH_DAO', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":316,\"thoiGianBatDau\":\"2026-11-14T16:13:00\",\"thoiGianKetThuc\":\"2026-11-14T17:13:00\",\"ghiChuTrinh\":\"bbb\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null}', NULL),
(222, 'KE_HOACH_CUOC_HOP', 114, 316, NULL, 10, '2026-11-14 15:19:05', 'DA_DUYET', 'tinhf lan 1', 4, 6, 'LANH_DAO', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":316,\"thoiGianBatDau\":\"2026-11-14T16:13:00\",\"thoiGianKetThuc\":\"2026-11-14T17:13:00\",\"ghiChuTrinh\":\"tinhf lan 1\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null}', NULL),
(223, 'BIEN_BAN', 105, NULL, 506, 6, '2026-11-14 15:27:18', 'DA_DUYET', NULL, 4, NULL, NULL, NULL, NULL, NULL),
(224, 'KE_HOACH_CUOC_HOP', 114, 317, NULL, 10, '2026-11-16 01:26:49', 'DA_DUYET', 'do lịch cũ đã qua , hnay xin phép bổ sung cạap nhật ngày họp mới', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":317,\"thoiGianBatDau\":\"2026-11-16T08:00:00\",\"thoiGianKetThuc\":\"2026-11-16T09:00:00\",\"ghiChuTrinh\":\"do lịch cũ đã qua , hnay xin phép bổ sung cạap nhật ngày họp mới\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":222}', 222),
(225, 'KE_HOACH_CUOC_HOP', 114, 317, NULL, 10, '2026-11-16 01:29:11', 'TRA_LAI', 'xin phép đc tổ chức cuộc họp toàn đon vị do bảo chủ trì', 4, 6, 'LANH_DAO', 10, '{\"yeuCauPheDuyetId\":225,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":317,\"thoiGianBatDau\":\"2026-11-16T08:00:00\",\"thoiGianKetThuc\":\"2026-11-16T09:00:00\",\"ghiChuTrinh\":\"xin phép đc tổ chức cuộc họp toàn đon vị do bảo chủ trì\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":224}', 224),
(226, 'KE_HOACH_CUOC_HOP', 114, 317, NULL, 10, '2026-11-16 01:31:57', 'DA_DUYET', 'xin phép cập nhật lại thư kí', 11, NULL, 'TRUONG_PHONG', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":317,\"thoiGianBatDau\":\"2026-11-16T08:00:00\",\"thoiGianKetThuc\":\"2026-11-16T09:00:00\",\"ghiChuTrinh\":\"xin phép cập nhật lại thư kí\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":225}', 225),
(227, 'KE_HOACH_CUOC_HOP', 114, 317, NULL, 10, '2026-11-16 02:02:53', 'DA_DUYET', NULL, 4, 6, 'LANH_DAO', 13, '{\"yeuCauPheDuyetId\":227,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":317,\"thoiGianBatDau\":\"2026-11-16T08:00:00\",\"thoiGianKetThuc\":\"2026-11-16T09:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":226}', 226),
(228, 'KE_HOACH_CUOC_HOP', 114, 317, NULL, 13, '2026-11-16 02:04:49', 'TRA_LAI', NULL, 11, NULL, 'TRUONG_PHONG', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":317,\"thoiGianBatDau\":\"2026-11-16T08:00:00\",\"thoiGianKetThuc\":\"2026-11-16T09:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Võ Minh Đức\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":227}', 227),
(229, 'KE_HOACH_CUOC_HOP', 115, 320, NULL, 10, '2026-11-17 23:03:16', 'TRA_LAI', 'quá rườm rà', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":115,\"tieuDe\":\"họp bàn giao cuốii tuần\",\"mucTieu\":\"đạt kpi\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":320,\"thoiGianBatDau\":\"2026-11-18T00:00:00\",\"thoiGianKetThuc\":\"2026-11-18T01:00:00\",\"ghiChuTrinh\":\"quá rườm rà\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null}', NULL),
(230, 'KE_HOACH_CUOC_HOP', 115, 320, NULL, 10, '2026-11-17 23:05:55', 'DA_DUYET', 'đã gửi file kế hoach', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":115,\"tieuDe\":\"họp bàn giao cuốii tuần\",\"mucTieu\":\"đạt kpi\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":320,\"thoiGianBatDau\":\"2026-11-18T00:00:00\",\"thoiGianKetThuc\":\"2026-11-18T01:00:00\",\"ghiChuTrinh\":\"đã gửi file kế hoach\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":229}', 229),
(231, 'BIEN_BAN', 115, NULL, 508, 10, '2026-11-17 23:18:06', 'DA_DUYET', 'trình chủ trì duyệt', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(232, 'KE_HOACH_CUOC_HOP', 116, 322, NULL, 10, '2026-11-17 23:48:41', 'DA_DUYET', 'đã chọn lịch 3h- 4h', 11, NULL, 'TRUONG_PHONG', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":116,\"tieuDe\":\"họp bàn giao cuốii tuần lần 2\",\"mucTieu\":\"test liên phòng ban\",\"noiDungDuKien\":\"kiểm tra biểu quyết kết luận\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":322,\"thoiGianBatDau\":\"2026-11-18T03:00:00\",\"thoiGianKetThuc\":\"2026-11-18T04:00:00\",\"ghiChuTrinh\":\"đã chọn lịch 3h- 4h\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null}', NULL),
(233, 'KE_HOACH_CUOC_HOP', 116, 322, NULL, 10, '2026-11-17 23:53:10', 'DA_DUYET', 'nhờ lãnh đạo phê duyệt', 4, 6, 'LANH_DAO', 13, '{\"yeuCauPheDuyetId\":233,\"cuocHopId\":116,\"tieuDe\":\"họp bàn giao cuốii tuần lần 2\",\"mucTieu\":\"test liên phòng ban\",\"noiDungDuKien\":\"kiểm tra biểu quyết kết luận\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":322,\"thoiGianBatDau\":\"2026-11-18T03:00:00\",\"thoiGianKetThuc\":\"2026-11-18T04:00:00\",\"ghiChuTrinh\":\"nhờ lãnh đạo phê duyệt\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":232}', 232),
(236, 'KET_LUAN', 116, NULL, NULL, 13, '2026-11-18 00:48:24', 'DA_DUYET', 'a', 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(237, 'BIEN_BAN', 116, NULL, 512, 13, '2026-11-18 00:55:07', 'TRA_LAI', 'aaaaaaaaa', 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(238, 'BIEN_BAN', 116, NULL, 512, 13, '2026-11-18 00:55:59', 'DA_DUYET', 'aaaaaaa', 4, NULL, 'CHU_TRI', NULL, NULL, 237),
(239, 'KE_HOACH_CUOC_HOP', 117, 323, NULL, 6, '2026-11-18 02:00:53', 'DA_DUYET', 'AAAAAAAAAAAAA', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":117,\"tieuDe\":\"Họp triển khai  dự án lần 1\",\"mucTieu\":\"aaaaaaaaaaa\",\"noiDungDuKien\":\"bbbbbbbbbb\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":323,\"thoiGianBatDau\":\"2026-11-18T05:00:00\",\"thoiGianKetThuc\":\"2026-11-18T06:00:00\",\"ghiChuTrinh\":\"AAAAAAAAAAAAA\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null}', NULL),
(240, 'BIEN_BAN', 117, NULL, 513, 6, '2026-11-18 02:21:59', 'TRA_LAI', 'y như nội dung', 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(241, 'BIEN_BAN', 117, NULL, 514, 6, '2026-11-18 02:25:00', 'DA_DUYET', 'hih hahaa', 4, NULL, 'CHU_TRI', NULL, NULL, 240),
(242, 'KET_LUAN', 117, NULL, NULL, 6, '2026-11-18 02:26:19', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(243, 'KET_LUAN', 115, NULL, NULL, 10, '2026-11-18 15:36:26', 'DA_DUYET', NULL, 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(244, 'KE_HOACH_CUOC_HOP', 114, 324, NULL, 10, '2026-11-18 15:38:28', 'DA_DUYET', NULL, 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":324,\"thoiGianBatDau\":\"2026-11-18T16:00:00\",\"thoiGianKetThuc\":\"2026-11-18T17:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":228,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', 228),
(245, 'KE_HOACH_CUOC_HOP', 114, 324, NULL, 10, '2026-11-18 15:42:36', 'DA_DUYET', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaa áccccccccccccccccc', 4, 6, 'LANH_DAO', 10, '{\"yeuCauPheDuyetId\":245,\"cuocHopId\":114,\"tieuDe\":\"aaa\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":324,\"thoiGianBatDau\":\"2026-11-18T16:00:00\",\"thoiGianKetThuc\":\"2026-11-18T17:00:00\",\"ghiChuTrinh\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaa áccccccccccccccccc\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":244,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-18T15:42:35.5961314\"}', 244),
(246, 'BIEN_BAN', 114, NULL, 515, 10, '2026-11-18 15:50:40', 'DA_DUYET', 'aaaaaaaaa', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(247, 'KET_LUAN', 114, NULL, NULL, 10, '2026-11-18 15:51:19', 'DA_DUYET', 'aaaaaaa', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(248, 'KE_HOACH_CUOC_HOP', 113, 325, NULL, 12, '2026-11-18 16:12:24', 'DA_DUYET', 'aaaaaaaaa', 11, NULL, 'TRUONG_PHONG', 12, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":113,\"tieuDe\":\"Họp triển khai kế hoạch lần 5\",\"mucTieu\":\"aaaaaaa\",\"noiDungDuKien\":\"ccccccccc\",\"loaiHinh\":\"TRUC_TUYEN\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":325,\"thoiGianBatDau\":\"2026-11-18T17:00:00\",\"thoiGianKetThuc\":\"2026-11-18T18:00:00\",\"ghiChuTrinh\":\"aaaaaaaaa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Trần Ngọc Hân\",\"tenThuKyCuocHop\":\"Trần Ngọc Hân\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":null,\"viTriPhongHop\":null,\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":220,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', 220),
(249, 'KE_HOACH_CUOC_HOP', 113, 325, NULL, 12, '2026-11-18 16:33:08', 'DA_DUYET', '123465', 4, 6, 'LANH_DAO', 12, '{\"yeuCauPheDuyetId\":249,\"cuocHopId\":113,\"tieuDe\":\"Họp triển khai kế hoạch lần 5\",\"mucTieu\":\"aaaaaaa\",\"noiDungDuKien\":\"ccccccccc\",\"loaiHinh\":\"TRUC_TUYEN\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":325,\"thoiGianBatDau\":\"2026-11-18T17:00:00\",\"thoiGianKetThuc\":\"2026-11-18T18:00:00\",\"ghiChuTrinh\":\"123465\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Trần Ngọc Hân\",\"tenThuKyCuocHop\":\"Trần Ngọc Hân\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":null,\"viTriPhongHop\":null,\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":248,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-18T16:33:08.1337945\"}', 248),
(250, 'BIEN_BAN', 113, NULL, 516, 12, '2026-11-18 16:39:30', 'DA_DUYET', 'aaaaaaaa', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(251, 'KET_LUAN', 113, NULL, NULL, 12, '2026-11-18 16:40:20', 'TRA_LAI', 'sssss', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(252, 'KET_LUAN', 113, NULL, NULL, 12, '2026-11-18 16:40:36', 'DA_DUYET', 'aaaaaaaaa', 11, NULL, 'CHU_TRI', NULL, NULL, 251),
(253, 'KE_HOACH_CUOC_HOP', 118, 326, NULL, 10, '2026-11-18 16:57:10', 'DA_DUYET', 'chưa có phòng theo lịch', 11, NULL, 'TRUONG_PHONG', 5, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":118,\"tieuDe\":\"test thử cấp 2 và tham gia cuộc họp\",\"mucTieu\":\"tự tham gia cuộc họp\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TUYEN\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":326,\"thoiGianBatDau\":\"2026-11-18T18:00:00\",\"thoiGianKetThuc\":\"2026-11-18T19:00:00\",\"ghiChuTrinh\":\"chưa có phòng theo lịch\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Nguyen Van Can Bo\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":null,\"viTriPhongHop\":null,\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(254, 'KE_HOACH_CUOC_HOP', 118, 326, NULL, 10, '2026-11-18 16:58:11', 'DA_DUYET', 'cho ông làm chủ trì', 4, 6, 'LANH_DAO', 5, '{\"yeuCauPheDuyetId\":254,\"cuocHopId\":118,\"tieuDe\":\"test thử cấp 2 và tham gia cuộc họp\",\"mucTieu\":\"tự tham gia cuộc họp\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TUYEN\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":326,\"thoiGianBatDau\":\"2026-11-18T18:00:00\",\"thoiGianKetThuc\":\"2026-11-18T19:00:00\",\"ghiChuTrinh\":\"cho ông làm chủ trì\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Nguyen Van Can Bo\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":null,\"viTriPhongHop\":null,\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":253,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-18T16:58:11.4118113\"}', 253),
(255, 'BIEN_BAN', 118, NULL, 517, 5, '2026-11-18 17:19:36', 'DA_DUYET', 'aaaaaaaaaaa', 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(256, 'KET_LUAN', 118, NULL, NULL, 5, '2026-11-18 17:20:13', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(257, 'KE_HOACH_CUOC_HOP', 119, 327, NULL, 10, '2026-11-18 20:10:47', 'DA_DUYET', 'hi haha', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":119,\"tieuDe\":\"test họp nội bộ\",\"mucTieu\":\"test luồng\",\"noiDungDuKien\":\"luồng oke là đc\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":327,\"thoiGianBatDau\":\"2026-11-18T21:00:00\",\"thoiGianKetThuc\":\"2026-11-18T22:00:00\",\"ghiChuTrinh\":\"hi haha\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(258, 'BIEN_BAN', 119, NULL, 518, 10, '2026-11-18 20:24:03', 'DA_DUYET', 'aaaaaa', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(259, 'KET_LUAN', 119, NULL, NULL, 10, '2026-11-18 20:24:29', 'TRA_LAI', 'aaaaaaa', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(260, 'KET_LUAN', 119, NULL, NULL, 10, '2026-11-18 20:25:04', 'DA_DUYET', 'aaaaaaaaaaaaaa', 11, NULL, 'CHU_TRI', NULL, NULL, 259),
(261, 'KE_HOACH_CUOC_HOP', 120, 328, NULL, 10, '2026-11-18 20:50:00', 'DA_DUYET', 'aaaaaaaaaaaa', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":120,\"tieuDe\":\"test websocket\",\"mucTieu\":\"test websocket\",\"noiDungDuKien\":\"test websocket\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":328,\"thoiGianBatDau\":\"2026-11-18T22:00:00\",\"thoiGianKetThuc\":\"2026-11-18T23:00:00\",\"ghiChuTrinh\":\"aaaaaaaaaaaa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(262, 'BIEN_BAN', 120, NULL, 520, 10, '2026-11-18 21:11:00', 'DA_DUYET', 'oke ròi', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(263, 'KET_LUAN', 120, NULL, NULL, 10, '2026-11-18 21:12:07', 'TRA_LAI', 'oke chỉnh lại thử xem', 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(264, 'KET_LUAN', 120, NULL, NULL, 10, '2026-11-18 21:12:43', 'DA_DUYET', NULL, 11, NULL, 'CHU_TRI', NULL, NULL, 263),
(265, 'KE_HOACH_CUOC_HOP', 122, 331, NULL, 10, '2026-11-18 23:01:53', 'TRA_LAI', 'test gmail', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":122,\"tieuDe\":\"kiểm tra gmail\",\"mucTieu\":\"kiểm tra mail\",\"noiDungDuKien\":\"abcdefghijk\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":331,\"thoiGianBatDau\":\"2026-11-19T17:00:00\",\"thoiGianKetThuc\":\"2026-11-19T18:00:00\",\"ghiChuTrinh\":\"test gmail\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(266, 'KE_HOACH_CUOC_HOP', 122, 331, NULL, 10, '2026-11-18 23:02:39', 'DA_DUYET', 'oke đã test chỉnh sửa kế hoạch', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":122,\"tieuDe\":\"kiểm tra gmail\",\"mucTieu\":\"kiểm tra mail\",\"noiDungDuKien\":\"abcdefghijk\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":331,\"thoiGianBatDau\":\"2026-11-19T17:00:00\",\"thoiGianKetThuc\":\"2026-11-19T18:00:00\",\"ghiChuTrinh\":\"oke đã test chỉnh sửa kế hoạch\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":265,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', 265),
(267, 'KE_HOACH_CUOC_HOP', 124, 332, NULL, 10, '2026-11-18 23:37:56', 'DA_DUYET', 'test mail mời', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":124,\"tieuDe\":\"aaaaaaaaaaaaaa test mail\",\"mucTieu\":\"aaaaa\",\"noiDungDuKien\":\"aaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":332,\"thoiGianBatDau\":\"2026-11-19T02:00:00\",\"thoiGianKetThuc\":\"2026-11-19T03:00:00\",\"ghiChuTrinh\":\"test mail mời\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(268, 'KE_HOACH_CUOC_HOP', 125, 333, NULL, 10, '2026-11-18 23:48:53', 'DA_DUYET', 'a', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":125,\"tieuDe\":\"aaaaaa tetss\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":333,\"thoiGianBatDau\":\"2026-11-19T10:00:00\",\"thoiGianKetThuc\":\"2026-11-19T11:00:00\",\"ghiChuTrinh\":\"a\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(269, 'KE_HOACH_CUOC_HOP', 126, 334, NULL, 10, '2026-11-18 23:53:52', 'DA_DUYET', 'test lịch', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":126,\"tieuDe\":\"test hủy cuộc họp\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":334,\"thoiGianBatDau\":\"2026-11-19T08:00:00\",\"thoiGianKetThuc\":\"2026-11-19T09:00:00\",\"ghiChuTrinh\":\"test lịch\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(270, 'KE_HOACH_CUOC_HOP', 125, 336, NULL, 10, '2026-11-19 00:07:30', 'DA_DUYET', NULL, 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":125,\"tieuDe\":\"aaaaaa tetss\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":336,\"thoiGianBatDau\":\"2026-11-19T16:00:00\",\"thoiGianKetThuc\":\"2026-11-19T17:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":268,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', 268),
(271, 'KE_HOACH_CUOC_HOP', 127, 337, NULL, 10, '2026-11-20 15:24:34', 'DA_DUYET', 'đã lên kế hoạch , kềm kế hoạch', 11, NULL, 'TRUONG_PHONG', 15, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":127,\"tieuDe\":\"test khách mời ngoài\",\"mucTieu\":\"test khách mời ngoài\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":337,\"thoiGianBatDau\":\"2026-11-20T16:00:00\",\"thoiGianKetThuc\":\"2026-11-20T17:00:00\",\"ghiChuTrinh\":\"đã lên kế hoạch , kềm kế hoạch\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"aaaa\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(272, 'KE_HOACH_CUOC_HOP', 127, 337, NULL, 10, '2026-11-20 15:41:59', 'DA_DUYET', NULL, 4, 6, 'LANH_DAO', 15, '{\"yeuCauPheDuyetId\":272,\"cuocHopId\":127,\"tieuDe\":\"test khách mời ngoài\",\"mucTieu\":\"test khách mời ngoài\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":337,\"thoiGianBatDau\":\"2026-11-20T16:00:00\",\"thoiGianKetThuc\":\"2026-11-20T17:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"aaaa\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":271,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-20T15:41:58.6862299\"}', 271),
(273, 'KE_HOACH_CUOC_HOP', 127, 338, NULL, 15, '2026-11-20 15:50:13', 'DA_DUYET', NULL, 11, NULL, 'TRUONG_PHONG', 15, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":127,\"tieuDe\":\"test khách mời ngoài\",\"mucTieu\":\"test khách mời ngoài\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":338,\"thoiGianBatDau\":\"2026-11-20T18:00:00\",\"thoiGianKetThuc\":\"2026-11-20T19:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"aaaa\",\"tenThuKyCuocHop\":\"aaaa\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":272,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', 272),
(274, 'KE_HOACH_CUOC_HOP', 127, 340, NULL, 10, '2026-11-20 21:22:39', 'DA_DUYET', 'do lịch đã trễ nên gấp rút trình lại lịch mới', 11, NULL, 'TRUONG_PHONG', 15, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":127,\"tieuDe\":\"test khách mời ngoài\",\"mucTieu\":\"test khách mời ngoài\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":340,\"thoiGianBatDau\":\"2026-11-20T22:00:00\",\"thoiGianKetThuc\":\"2026-11-20T23:00:00\",\"ghiChuTrinh\":\"do lịch đã trễ nên gấp rút trình lại lịch mới\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"aaaa\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":273,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', 273),
(275, 'KE_HOACH_CUOC_HOP', 127, 340, NULL, 10, '2026-11-20 21:23:59', 'DA_DUYET', 'gửi cấp trên', 4, 6, 'LANH_DAO', 15, '{\"yeuCauPheDuyetId\":275,\"cuocHopId\":127,\"tieuDe\":\"test khách mời ngoài\",\"mucTieu\":\"test khách mời ngoài\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":340,\"thoiGianBatDau\":\"2026-11-20T22:00:00\",\"thoiGianKetThuc\":\"2026-11-20T23:00:00\",\"ghiChuTrinh\":\"gửi cấp trên\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"aaaa\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":274,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-20T21:23:59.3362146\"}', 274),
(276, 'KE_HOACH_CUOC_HOP', 127, 341, NULL, 15, '2026-11-20 21:26:12', 'DA_DUYET', 'lấy lịch mới thư thả thời gian', 11, NULL, 'TRUONG_PHONG', 15, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":127,\"tieuDe\":\"test khách mời ngoài\",\"mucTieu\":\"test khách mời ngoài\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":341,\"thoiGianBatDau\":\"2026-11-20T23:00:00\",\"thoiGianKetThuc\":\"2026-11-21T00:00:00\",\"ghiChuTrinh\":\"lấy lịch mới thư thả thời gian\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"aaaa\",\"tenThuKyCuocHop\":\"aaaa\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":275,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', 275),
(277, 'KE_HOACH_CUOC_HOP', 127, 341, NULL, 10, '2026-11-20 21:27:03', 'DA_DUYET', 'oke đã tiếp nhânj', 4, 6, 'LANH_DAO', 15, '{\"yeuCauPheDuyetId\":277,\"cuocHopId\":127,\"tieuDe\":\"test khách mời ngoài\",\"mucTieu\":\"test khách mời ngoài\",\"noiDungDuKien\":\"aaaaaaaaaaaaaaaaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":341,\"thoiGianBatDau\":\"2026-11-20T23:00:00\",\"thoiGianKetThuc\":\"2026-11-21T00:00:00\",\"ghiChuTrinh\":\"oke đã tiếp nhânj\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"aaaa\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":276,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-20T21:27:03.4893963\"}', 276),
(278, 'BIEN_BAN', 127, NULL, 521, 15, '2026-11-20 22:06:44', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(279, 'KET_LUAN', 127, NULL, NULL, 15, '2026-11-20 22:07:09', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(280, 'KE_HOACH_CUOC_HOP', 128, 342, NULL, 6, '2026-11-20 22:55:10', 'DA_DUYET', '456', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":128,\"tieuDe\":\"test khách mail\",\"mucTieu\":\"123456\",\"noiDungDuKien\":\"123456\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":342,\"thoiGianBatDau\":\"2026-11-23T00:00:00\",\"thoiGianKetThuc\":\"2026-11-23T01:00:00\",\"ghiChuTrinh\":\"456\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Đặng Hoàng Nam\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(281, 'KE_HOACH_CUOC_HOP', 128, 343, NULL, 6, '2026-11-20 23:46:40', 'DA_DUYET', 'aaaaaac s', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":128,\"tieuDe\":\"test khách mail\",\"mucTieu\":\"123456\",\"noiDungDuKien\":\"123456\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":343,\"thoiGianBatDau\":\"2026-11-23T23:46:00\",\"thoiGianKetThuc\":\"2026-11-24T23:46:00\",\"ghiChuTrinh\":\"aaaaaac s\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":280,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', 280),
(282, 'KE_HOACH_CUOC_HOP', 129, 344, NULL, 6, '2026-11-21 00:08:50', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":129,\"tieuDe\":\"ấccs\",\"mucTieu\":\"aaa\",\"noiDungDuKien\":\"aaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":344,\"thoiGianBatDau\":\"2026-11-23T01:00:00\",\"thoiGianKetThuc\":\"2026-11-23T02:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(283, 'KE_HOACH_CUOC_HOP', 130, 345, NULL, 10, '2026-11-21 13:52:54', 'DA_DUYET', NULL, 11, NULL, 'TRUONG_PHONG', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":130,\"tieuDe\":\"ggg\",\"mucTieu\":\"aa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":345,\"thoiGianBatDau\":\"2026-11-23T02:00:00\",\"thoiGianKetThuc\":\"2026-11-23T03:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(284, 'KE_HOACH_CUOC_HOP', 130, 345, NULL, 10, '2026-11-21 13:53:42', 'DA_DUYET', NULL, 4, 6, 'LANH_DAO', 13, '{\"yeuCauPheDuyetId\":284,\"cuocHopId\":130,\"tieuDe\":\"ggg\",\"mucTieu\":\"aa\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":345,\"thoiGianBatDau\":\"2026-11-23T02:00:00\",\"thoiGianKetThuc\":\"2026-11-23T03:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":283,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-21T13:53:42.0936011\"}', 283),
(285, 'KE_HOACH_CUOC_HOP', 132, 346, NULL, 6, '2026-11-21 14:00:44', 'DA_DUYET', 'aaaaa', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":132,\"tieuDe\":\"aaaa\",\"mucTieu\":\"aa\",\"noiDungDuKien\":\"aaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":346,\"thoiGianBatDau\":\"2026-11-23T12:00:00\",\"thoiGianKetThuc\":\"2026-11-23T13:00:00\",\"ghiChuTrinh\":\"aaaaa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(286, 'KE_HOACH_CUOC_HOP', 133, 347, NULL, 6, '2026-11-22 22:45:36', 'DA_DUYET', 'abc', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":133,\"tieuDe\":\"Họp triển khai kế hoạch test bầu chọn\",\"mucTieu\":\"test bầu chọn\",\"noiDungDuKien\":\"aaaa\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":347,\"thoiGianBatDau\":\"2026-11-25T00:00:00\",\"thoiGianKetThuc\":\"2026-11-25T01:00:00\",\"ghiChuTrinh\":\"abc\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(287, 'KE_HOACH_CUOC_HOP', 134, 348, NULL, 6, '2026-11-22 23:12:53', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":134,\"tieuDe\":\"Họp triển khai kế hoạch thông tin mail và dòi lịch\",\"mucTieu\":\"Họp triển khai kế hoạch thông tin mail và dòi lịch\",\"noiDungDuKien\":\"Họp triển khai kế hoạch thông tin mail và dòi lịch\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":348,\"thoiGianBatDau\":\"2026-11-25T01:00:00\",\"thoiGianKetThuc\":\"2026-11-25T02:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(288, 'KE_HOACH_CUOC_HOP', 134, 349, NULL, 6, '2026-11-22 23:15:53', 'DA_DUYET', 'thay đổi lịch họp do ng chủ trì yêu câu', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":134,\"tieuDe\":\"Họp triển khai kế hoạch thông tin mail và dòi lịch\",\"mucTieu\":\"Họp triển khai kế hoạch thông tin mail và dòi lịch\",\"noiDungDuKien\":\"Họp triển khai kế hoạch thông tin mail và dòi lịch\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":349,\"thoiGianBatDau\":\"2026-11-25T02:00:00\",\"thoiGianKetThuc\":\"2026-11-25T03:00:00\",\"ghiChuTrinh\":\"thay đổi lịch họp do ng chủ trì yêu câu\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":287,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', 287),
(289, 'KE_HOACH_CUOC_HOP', 135, 350, NULL, 6, '2026-11-23 00:12:15', 'DA_DUYET', 'a', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":135,\"tieuDe\":\"Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên 1.\",\"mucTieu\":\"Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên\\n1.\",\"noiDungDuKien\":\"Bắt đầu test luồng 1 — Bầu 3 người từ 10 ứng viên\\n1.\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":350,\"thoiGianBatDau\":\"2026-11-25T03:00:00\",\"thoiGianKetThuc\":\"2026-11-25T04:00:00\",\"ghiChuTrinh\":\"a\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(290, 'KE_HOACH_CUOC_HOP', 136, 351, NULL, 6, '2026-11-23 00:47:30', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":136,\"tieuDe\":\"Tiếp tục test luồng 3 — Khách mời và cập nhật lịch\",\"mucTieu\":\"Tiếp tục test luồng 3 — Khách mời và cập nhật lịch\",\"noiDungDuKien\":\"Tiếp tục test luồng 3 — Khách mời và cập nhật lịch\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":351,\"thoiGianBatDau\":\"2026-11-25T04:00:00\",\"thoiGianKetThuc\":\"2026-11-25T05:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(291, 'KE_HOACH_CUOC_HOP', 136, 352, NULL, 6, '2026-11-23 00:49:32', 'DA_DUYET', 'thay thế lịch', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":136,\"tieuDe\":\"Tiếp tục test luồng 3 — Khách mời và cập nhật lịch\",\"mucTieu\":\"Tiếp tục test luồng 3 — Khách mời và cập nhật lịch\",\"noiDungDuKien\":\"Tiếp tục test luồng 3 — Khách mời và cập nhật lịch\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":352,\"thoiGianBatDau\":\"2026-11-26T04:00:00\",\"thoiGianKetThuc\":\"2026-11-26T05:00:00\",\"ghiChuTrinh\":\"thay thế lịch\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":290,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', 290),
(292, 'KE_HOACH_CUOC_HOP', 137, 356, NULL, 6, '2026-11-25 19:55:11', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":137,\"tieuDe\":\"Họp triển khai kế hoạch\",\"mucTieu\":\"koko ko\",\"noiDungDuKien\":\"v\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":356,\"thoiGianBatDau\":\"2026-11-26T18:17:00\",\"thoiGianKetThuc\":\"2026-11-26T19:17:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(293, 'KE_HOACH_CUOC_HOP', 138, 359, NULL, 6, '2026-11-25 20:33:56', 'DA_DUYET', 'hi ha đc chưa', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":138,\"tieuDe\":\"họpp test lịch\",\"mucTieu\":\"test lịch\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":359,\"thoiGianBatDau\":\"2026-11-25T21:00:00\",\"thoiGianKetThuc\":\"2026-11-25T22:00:00\",\"ghiChuTrinh\":\"hi ha đc chưa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null}', NULL),
(294, 'BIEN_BAN', 138, NULL, 523, 6, '2026-11-25 21:58:20', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(295, 'KE_HOACH_CUOC_HOP', 139, 361, NULL, 13, '2026-11-25 23:53:18', 'DA_DUYET', 'oke đã có kế hoahcj', 11, NULL, 'TRUONG_NHOM', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":139,\"tieuDe\":\"aaa hihi\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":361,\"thoiGianBatDau\":\"2026-11-26T00:00:00\",\"thoiGianKetThuc\":\"2026-11-26T01:00:00\",\"ghiChuTrinh\":\"oke đã có kế hoahcj\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Võ Minh Đức\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_NHOM\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null}', NULL),
(296, 'KE_HOACH_CUOC_HOP', 139, 361, NULL, 13, '2026-11-25 23:54:20', 'DA_DUYET', 'oke đã có lịch chỉ cần chò duyệt luồng oke', 4, NULL, 'LANH_DAO', 13, '{\"yeuCauPheDuyetId\":296,\"cuocHopId\":139,\"tieuDe\":\"aaa hihi\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":361,\"thoiGianBatDau\":\"2026-11-26T00:00:00\",\"thoiGianKetThuc\":\"2026-11-26T01:00:00\",\"ghiChuTrinh\":\"oke đã có lịch chỉ cần chò duyệt luồng oke\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Võ Minh Đức\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":295,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-25T23:54:20.3843097\"}', 295),
(297, 'KE_HOACH_CUOC_HOP', 141, 362, NULL, 13, '2026-11-26 16:35:20', 'TRA_LAI', NULL, 11, NULL, 'TRUONG_NHOM', 13, '{\"tieuDe\": \"chọn 3 trên 10 ng để có thể bầu làm trưởng phòng\", \"mucTieu\": \"c\", \"loaiHinh\": \"TRUC_TIEP\", \"cuocHopId\": 141, \"lichHopId\": 362, \"quyetDinh\": null, \"tenChuTri\": \"Nguyễn Quốc Bảo\", \"trangThai\": \"CHO_DUYET\", \"capPheDuyet\": \"TRUONG_NHOM\", \"ghiChuTrinh\": null, \"tenPhongHop\": \"Phòng họp A2\", \"noiDungDuKien\": \"c\", \"phamViCuocHop\": \"LIEN_PHONG_BAN\", \"tenNguoiDuyet\": \"Nguyễn Quốc Bảo\", \"tenNguoiTrinh\": \"Võ Minh Đức\", \"thoiGianTrinh\": null, \"viTriPhongHop\": \"Tầng 2\", \"yeuCauTruocId\": null, \"tenNguoiDeXuat\": \"Nguyễn Quốc Bảo\", \"thoiGianBatDau\": \"2026-11-26T17:00:00\", \"tenThuKyCuocHop\": \"Võ Minh Đức\", \"thoiGianKetThuc\": \"2026-11-26T18:00:00\", \"thanhPhanHopNhom\": null, \"yeuCauPheDuyetId\": null}', NULL);
INSERT INTO `yeu_cau_phe_duyet` (`yeu_cau_phe_duyet_id`, `loai_yeu_cau`, `cuoc_hop_id`, `lich_hop_id`, `phien_ban_id`, `nguoi_trinh_id`, `thoi_gian_trinh`, `trang_thai`, `ghi_chu_trinh`, `nguoi_duyet_id`, `thu_ky_tiep_nhan_id`, `cap_phe_duyet`, `thu_ky_ban_giao_id`, `ke_hoach_da_trinh`, `yeu_cau_truoc_id`) VALUES
(298, 'KE_HOACH_CUOC_HOP', 141, 363, NULL, 13, '2026-11-26 17:15:17', 'DA_DUYET', NULL, 11, NULL, 'TRUONG_NHOM', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":141,\"tieuDe\":\"chọn 3 trên 10 ng để có thể bầu làm trưởng phòng\",\"mucTieu\":\"c\",\"noiDungDuKien\":\"c\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":363,\"thoiGianBatDau\":\"2026-11-26T18:00:00\",\"thoiGianKetThuc\":\"2026-11-26T19:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Võ Minh Đức\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_NHOM\",\"yeuCauTruocId\":297,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', 297),
(299, 'KE_HOACH_CUOC_HOP', 142, 364, NULL, 10, '2026-11-27 21:49:43', 'DA_DUYET', NULL, 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":142,\"tieuDe\":\"NT-01 – Kiểm tra thông báo\",\"mucTieu\":\"NT-01 – Kiểm tra thông báo\",\"noiDungDuKien\":\"NT-01 – Kiểm tra thông báo\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":364,\"thoiGianBatDau\":\"2026-11-27T22:00:00\",\"thoiGianKetThuc\":\"2026-11-27T23:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(300, 'KE_HOACH_CUOC_HOP', 143, 367, NULL, 6, '2026-11-28 00:15:22', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":143,\"tieuDe\":\"test đề xuất\",\"mucTieu\":\"aaaaa\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"TOAN_CO_QUAN\",\"lichHopId\":367,\"thoiGianBatDau\":\"2026-11-30T07:00:00\",\"thoiGianKetThuc\":\"2026-11-30T09:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(301, 'BIEN_BAN', 143, NULL, 524, 6, '2026-11-28 00:20:36', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(302, 'KET_LUAN', 143, NULL, NULL, 6, '2026-11-28 00:20:59', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(303, 'KE_HOACH_CUOC_HOP', 145, 368, NULL, 13, '2026-11-28 02:48:56', 'DA_DUYET', NULL, 5, NULL, 'TRUONG_NHOM', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":145,\"tieuDe\":\"aaaaaaaaaaaaaa test mail\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":368,\"thoiGianBatDau\":\"2026-11-30T00:00:00\",\"thoiGianKetThuc\":\"2026-11-30T01:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Võ Minh Đức\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_NHOM\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Can Bo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(304, 'KE_HOACH_CUOC_HOP', 145, 368, NULL, 13, '2026-11-28 02:49:19', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', 13, '{\"yeuCauPheDuyetId\":304,\"cuocHopId\":145,\"tieuDe\":\"aaaaaaaaaaaaaa test mail\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":368,\"thoiGianBatDau\":\"2026-11-30T00:00:00\",\"thoiGianKetThuc\":\"2026-11-30T01:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Võ Minh Đức\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":303,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-28T02:49:18.7925709\",\"thanhPhanHopNhom\":null}', 303),
(305, 'KE_HOACH_CUOC_HOP', 146, 369, NULL, 6, '2026-11-30 01:10:24', 'TRA_LAI', 'trình kế hoạch', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":146,\"tieuDe\":\"ádsadas á\",\"mucTieu\":\"aaaa\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":369,\"thoiGianBatDau\":\"2026-11-30T02:00:00\",\"thoiGianKetThuc\":\"2026-11-30T03:00:00\",\"ghiChuTrinh\":\"trình kế hoạch\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(306, 'KE_HOACH_CUOC_HOP', 146, 370, NULL, 6, '2026-11-30 01:12:29', 'DA_DUYET', 'aaaaaaaaaaaa', 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":146,\"tieuDe\":\"ádsadas á\",\"mucTieu\":\"aaaa\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":370,\"thoiGianBatDau\":\"2026-11-30T03:00:00\",\"thoiGianKetThuc\":\"2026-11-30T04:00:00\",\"ghiChuTrinh\":\"aaaaaaaaaaaa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":305,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', 305),
(307, 'KE_HOACH_CUOC_HOP', 146, 370, NULL, 6, '2026-11-30 01:40:53', 'DA_DUYET', 'ko', 4, NULL, 'LANH_DAO', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":146,\"tieuDe\":\"ádsadas á\",\"mucTieu\":\"aaaa\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":370,\"thoiGianBatDau\":\"2026-11-30T03:00:00\",\"thoiGianKetThuc\":\"2026-11-30T04:00:00\",\"ghiChuTrinh\":\"ko\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":306,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', 306),
(308, 'BIEN_BAN', 146, NULL, 525, 13, '2026-11-30 01:51:47', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(309, 'KET_LUAN', 146, NULL, NULL, 13, '2026-11-30 01:51:54', 'DA_DUYET', NULL, 4, NULL, 'CHU_TRI', NULL, NULL, NULL),
(310, 'KE_HOACH_CUOC_HOP', 147, 373, NULL, 10, '2026-11-30 02:04:26', 'DA_DUYET', 'aaa', 11, NULL, 'TRUONG_PHONG', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":147,\"tieuDe\":\"họp kế hoạch 50%\",\"mucTieu\":\"aaaaaaa tổ chức 50 %\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":373,\"thoiGianBatDau\":\"2026-11-30T04:00:00\",\"thoiGianKetThuc\":\"2026-11-30T06:00:00\",\"ghiChuTrinh\":\"aaa\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_PHONG\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyễn Quốc Bảo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(311, 'KE_HOACH_CUOC_HOP', 147, 373, NULL, 10, '2026-11-30 02:05:11', 'DA_DUYET', 'aaaaaaaaaaaa chuyển cấp trên', 4, 6, 'LANH_DAO', 10, '{\"yeuCauPheDuyetId\":311,\"cuocHopId\":147,\"tieuDe\":\"họp kế hoạch 50%\",\"mucTieu\":\"aaaaaaa tổ chức 50 %\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":373,\"thoiGianBatDau\":\"2026-11-30T04:00:00\",\"thoiGianKetThuc\":\"2026-11-30T06:00:00\",\"ghiChuTrinh\":\"aaaaaaaaaaaa chuyển cấp trên\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyễn Quốc Bảo\",\"tenNguoiDeXuat\":\"Nguyễn Quốc Bảo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":310,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-11-30T02:05:11.1579165\",\"thanhPhanHopNhom\":null}', 310),
(312, 'BIEN_BAN', 147, NULL, 526, 10, '2026-11-30 02:15:46', 'DA_DUYET', NULL, 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(313, 'KET_LUAN', 147, NULL, NULL, 10, '2026-11-30 02:15:49', 'DA_DUYET', NULL, 11, NULL, 'CHU_TRI', NULL, NULL, NULL),
(314, 'KE_HOACH_CUOC_HOP', 148, 374, NULL, 13, '2026-11-30 02:22:22', 'DA_DUYET', NULL, 5, NULL, 'TRUONG_NHOM', 13, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":148,\"tieuDe\":\"aa\",\"mucTieu\":\"a\",\"noiDungDuKien\":\"a\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":374,\"thoiGianBatDau\":\"2026-11-30T08:00:00\",\"thoiGianKetThuc\":\"2026-11-30T09:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Võ Minh Đức\",\"tenThuKyCuocHop\":\"Võ Minh Đức\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_NHOM\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Can Bo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(315, 'KE_HOACH_CUOC_HOP', 149, 375, NULL, 10, '2026-12-01 09:40:33', 'DA_DUYET', NULL, 5, NULL, 'TRUONG_NHOM', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":149,\"tieuDe\":\"test họp nhóm\",\"mucTieu\":\"aaaaaaa\",\"noiDungDuKien\":\"bab s sh s\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"LIEN_PHONG_BAN\",\"lichHopId\":375,\"thoiGianBatDau\":\"2026-12-01T10:00:00\",\"thoiGianKetThuc\":\"2026-12-01T11:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_NHOM\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Can Bo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(316, 'KE_HOACH_CUOC_HOP', 150, 378, NULL, 10, '2026-12-01 09:46:19', 'DA_DUYET', NULL, 5, NULL, 'TRUONG_NHOM', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":150,\"tieuDe\":\"test nhóm khách ngoài\",\"mucTieu\":\"ah vsh\",\"noiDungDuKien\":\"hsahdhsh\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":378,\"thoiGianBatDau\":\"2026-12-01T12:00:00\",\"thoiGianKetThuc\":\"2026-12-01T13:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_NHOM\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Can Bo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(317, 'KE_HOACH_CUOC_HOP', 150, 378, NULL, 10, '2026-12-01 09:47:00', 'DA_DUYET', 'cuộc họp nhóm có khách ngoài', 4, NULL, 'LANH_DAO', 10, '{\"yeuCauPheDuyetId\":317,\"cuocHopId\":150,\"tieuDe\":\"test nhóm khách ngoài\",\"mucTieu\":\"ah vsh\",\"noiDungDuKien\":\"hsahdhsh\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":378,\"thoiGianBatDau\":\"2026-12-01T12:00:00\",\"thoiGianKetThuc\":\"2026-12-01T13:00:00\",\"ghiChuTrinh\":\"cuộc họp nhóm có khách ngoài\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":316,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-12-01T09:47:00.3828317\",\"thanhPhanHopNhom\":null}', 316),
(318, 'KE_HOACH_CUOC_HOP', 151, 379, NULL, 10, '2026-12-01 10:02:12', 'DA_DUYET', NULL, 5, NULL, 'TRUONG_NHOM', 10, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":151,\"tieuDe\":\"test luồng nhóm\",\"mucTieu\":\"aaaaaa\",\"noiDungDuKien\":\"hfh\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":379,\"thoiGianBatDau\":\"2026-12-01T13:00:00\",\"thoiGianKetThuc\":\"2026-12-01T14:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"TRUONG_NHOM\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Can Bo\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(319, 'KE_HOACH_CUOC_HOP', 151, 379, NULL, 10, '2026-12-01 10:02:37', 'DA_DUYET', 'test luồng thư kí lãnh đạo kèm khách ngoài', 4, 6, 'LANH_DAO', 10, '{\"yeuCauPheDuyetId\":319,\"cuocHopId\":151,\"tieuDe\":\"test luồng nhóm\",\"mucTieu\":\"aaaaaa\",\"noiDungDuKien\":\"hfh\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"BEN_NGOAI\",\"lichHopId\":379,\"thoiGianBatDau\":\"2026-12-01T13:00:00\",\"thoiGianKetThuc\":\"2026-12-01T14:00:00\",\"ghiChuTrinh\":\"test luồng thư kí lãnh đạo kèm khách ngoài\",\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Phạm Mai Anh\",\"tenThuKyCuocHop\":\"Phạm Mai Anh\",\"tenChuTri\":\"Nguyen Van Can Bo\",\"tenNguoiDeXuat\":\"Nguyen Van Can Bo\",\"tenPhongHop\":\"Hội trường B\",\"viTriPhongHop\":\"Tầng 1\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":318,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":\"2026-12-01T10:02:37.1622992\",\"thanhPhanHopNhom\":null}', 318),
(320, 'KE_HOACH_CUOC_HOP', 152, 380, NULL, 6, '2026-12-02 16:42:53', 'TRA_LAI', NULL, 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":152,\"tieuDe\":\"họp test dời lịch họp\",\"mucTieu\":\"aaaaaaa test dời lịch\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":380,\"thoiGianBatDau\":\"2026-12-02T17:00:00\",\"thoiGianKetThuc\":\"2026-12-02T18:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":null,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', NULL),
(321, 'KE_HOACH_CUOC_HOP', 152, 380, NULL, 6, '2026-12-02 16:43:24', 'DA_DUYET', NULL, 4, NULL, 'LANH_DAO', 6, '{\"yeuCauPheDuyetId\":null,\"cuocHopId\":152,\"tieuDe\":\"họp test dời lịch họp\",\"mucTieu\":\"aaaaaaa test dời lịch\",\"noiDungDuKien\":\"\",\"loaiHinh\":\"TRUC_TIEP\",\"phamViCuocHop\":\"NOI_BO\",\"lichHopId\":380,\"thoiGianBatDau\":\"2026-12-02T17:00:00\",\"thoiGianKetThuc\":\"2026-12-02T18:00:00\",\"ghiChuTrinh\":null,\"trangThai\":\"CHO_DUYET\",\"tenNguoiTrinh\":\"Nguyễn Thị Lan\",\"tenThuKyCuocHop\":\"Nguyễn Thị Lan\",\"tenChuTri\":\"Nguyen Van Test Updated\",\"tenNguoiDeXuat\":\"Nguyen Van Test Updated\",\"tenPhongHop\":\"Phòng họp A2\",\"viTriPhongHop\":\"Tầng 2\",\"quyetDinh\":null,\"capPheDuyet\":\"LANH_DAO\",\"yeuCauTruocId\":320,\"tenNguoiDuyet\":\"Nguyen Van Test Updated\",\"thoiGianTrinh\":null,\"thanhPhanHopNhom\":null}', 320);

-- --------------------------------------------------------

--
-- Table structure for table `yeu_cau_phe_duyet_tai_lieu`
--

DROP TABLE IF EXISTS `yeu_cau_phe_duyet_tai_lieu`;
CREATE TABLE IF NOT EXISTS `yeu_cau_phe_duyet_tai_lieu` (
  `yeu_cau_phe_duyet_id` int NOT NULL,
  `tai_lieu_id` int NOT NULL,
  `ngay_dinh_kem` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`yeu_cau_phe_duyet_id`,`tai_lieu_id`),
  KEY `idx_ycpdtl_tai_lieu` (`tai_lieu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `yeu_cau_phe_duyet_tai_lieu`
--

INSERT INTO `yeu_cau_phe_duyet_tai_lieu` (`yeu_cau_phe_duyet_id`, `tai_lieu_id`, `ngay_dinh_kem`) VALUES
(214, 1004, '2026-11-14 00:20:34'),
(215, 1004, '2026-11-14 00:21:51'),
(215, 1005, '2026-11-14 00:21:51'),
(218, 1007, '2026-11-14 11:32:04'),
(219, 1009, '2026-11-14 13:16:20'),
(220, 1009, '2026-11-14 13:18:05'),
(221, 1010, '2026-11-14 15:16:16'),
(221, 1011, '2026-11-14 15:16:16'),
(222, 1010, '2026-11-14 15:19:04'),
(222, 1011, '2026-11-14 15:19:04'),
(222, 1012, '2026-11-14 15:19:04'),
(239, 1022, '2026-11-18 02:00:52'),
(239, 1023, '2026-11-18 02:00:52'),
(239, 1024, '2026-11-18 02:00:52'),
(239, 1025, '2026-11-18 02:00:53'),
(239, 1026, '2026-11-18 02:00:53'),
(244, 1010, '2026-11-18 15:38:28'),
(244, 1014, '2026-11-18 15:38:28'),
(245, 1010, '2026-11-18 15:42:35'),
(245, 1014, '2026-11-18 15:42:35'),
(248, 1009, '2026-11-18 16:12:23'),
(249, 1009, '2026-11-18 16:33:08'),
(253, 1033, '2026-11-18 16:57:10'),
(254, 1033, '2026-11-18 16:58:11'),
(257, 1037, '2026-11-18 20:10:47'),
(261, 1039, '2026-11-18 20:49:59'),
(265, 1042, '2026-11-18 23:01:53'),
(266, 1042, '2026-11-18 23:02:39'),
(271, 1043, '2026-11-20 15:24:33'),
(272, 1043, '2026-11-20 15:41:58'),
(273, 1043, '2026-11-20 15:50:13'),
(274, 1043, '2026-11-20 21:22:39'),
(275, 1043, '2026-11-20 21:23:59'),
(276, 1043, '2026-11-20 21:26:11'),
(277, 1043, '2026-11-20 21:27:03'),
(282, 1045, '2026-11-21 00:08:49'),
(283, 1046, '2026-11-21 13:52:53'),
(284, 1046, '2026-11-21 13:53:42'),
(285, 1047, '2026-11-21 14:00:43'),
(287, 1048, '2026-11-22 23:12:52'),
(288, 1048, '2026-11-22 23:15:53'),
(289, 1049, '2026-11-23 00:12:15'),
(290, 1055, '2026-11-23 00:47:29'),
(291, 1055, '2026-11-23 00:49:32'),
(291, 1057, '2026-11-23 00:49:32'),
(291, 1058, '2026-11-23 00:49:32'),
(292, 1068, '2026-11-25 19:55:11'),
(293, 1070, '2026-11-25 20:33:56'),
(295, 1072, '2026-11-25 23:53:18'),
(296, 1072, '2026-11-25 23:54:20'),
(297, 1078, '2026-11-26 16:35:19'),
(298, 1078, '2026-11-26 17:15:17'),
(299, 1080, '2026-11-27 21:49:43'),
(300, 1085, '2026-11-28 00:15:21'),
(307, 1092, '2026-11-30 01:40:53'),
(310, 1096, '2026-11-30 02:04:26'),
(311, 1096, '2026-11-30 02:05:11'),
(314, 1099, '2026-11-30 02:22:21'),
(320, 1101, '2026-12-02 16:42:53'),
(321, 1101, '2026-12-02 16:43:23');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `bien_ban_cuoc_hop`
--
ALTER TABLE `bien_ban_cuoc_hop`
  ADD CONSTRAINT `fk_bien_ban_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_bien_ban_nguoi_duyet` FOREIGN KEY (`nguoi_duyet_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_bien_ban_nguoi_soan` FOREIGN KEY (`nguoi_soan_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `bieu_quyet`
--
ALTER TABLE `bieu_quyet`
  ADD CONSTRAINT `fk_bieu_quyet_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_bieu_quyet_nghi_quyet` FOREIGN KEY (`cuoc_hop_id`,`nghi_quyet_id`) REFERENCES `nghi_quyet` (`cuoc_hop_id`, `nghi_quyet_id`),
  ADD CONSTRAINT `fk_bieu_quyet_nguoi_tao` FOREIGN KEY (`nguoi_tao_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_bieu_quyet_tai_lieu_nghi_quyet` FOREIGN KEY (`tai_lieu_nghi_quyet_id`) REFERENCES `tai_lieu_cuoc_hop` (`tai_lieu_id`);

--
-- Constraints for table `cap_nhat_loi_moi_khach`
--
ALTER TABLE `cap_nhat_loi_moi_khach`
  ADD CONSTRAINT `cap_nhat_loi_moi_khach_ibfk_1` FOREIGN KEY (`khach_moi_cuoc_hop_id`) REFERENCES `khach_moi_cuoc_hop` (`khach_moi_cuoc_hop_id`) ON DELETE CASCADE;

--
-- Constraints for table `cau_hinh_vong_bau`
--
ALTER TABLE `cau_hinh_vong_bau`
  ADD CONSTRAINT `cau_hinh_vong_bau_ibfk_1` FOREIGN KEY (`cuoc_bau_id`) REFERENCES `cuoc_bau` (`cuoc_bau_id`) ON DELETE CASCADE;

--
-- Constraints for table `cuoc_bau`
--
ALTER TABLE `cuoc_bau`
  ADD CONSTRAINT `cuoc_bau_ibfk_1` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`),
  ADD CONSTRAINT `cuoc_bau_ibfk_2` FOREIGN KEY (`nguoi_tao_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_cb_bau_lai_yeu_cau` FOREIGN KEY (`bau_lai_yeu_cau_id`) REFERENCES `nhom_bau_lai` (`yeu_cau_id`);

--
-- Constraints for table `cuoc_hop`
--
ALTER TABLE `cuoc_hop`
  ADD CONSTRAINT `fk_cuoc_hop_chu_tri` FOREIGN KEY (`nguoi_chu_tri_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_cuoc_hop_de_xuat` FOREIGN KEY (`de_xuat_id`) REFERENCES `de_xuat_cuoc_hop` (`de_xuat_id`),
  ADD CONSTRAINT `fk_cuoc_hop_nguoi_de_xuat` FOREIGN KEY (`nguoi_de_xuat_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_cuoc_hop_nguoi_tao` FOREIGN KEY (`nguoi_tao_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_cuoc_hop_phong_ban_chu_tri` FOREIGN KEY (`phong_ban_chu_tri_id`) REFERENCES `phong_ban` (`phong_ban_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_cuoc_hop_thu_ky` FOREIGN KEY (`thu_ky_cuoc_hop_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `cuoc_hop_nhom_tham_du`
--
ALTER TABLE `cuoc_hop_nhom_tham_du`
  ADD CONSTRAINT `fk_chnt_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_chnt_nhom` FOREIGN KEY (`nhom_id`) REFERENCES `nhom_lien_phong` (`nhom_id`);

--
-- Constraints for table `cu_tri_vong_bau`
--
ALTER TABLE `cu_tri_vong_bau`
  ADD CONSTRAINT `cu_tri_vong_bau_ibfk_1` FOREIGN KEY (`vong_bau_id`) REFERENCES `vong_bau` (`vong_bau_id`),
  ADD CONSTRAINT `cu_tri_vong_bau_ibfk_2` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `de_xuat_cuoc_hop`
--
ALTER TABLE `de_xuat_cuoc_hop`
  ADD CONSTRAINT `fk_de_xuat_chu_tri_de_nghi` FOREIGN KEY (`nguoi_chu_tri_de_nghi_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_de_xuat_nguoi_de_xuat` FOREIGN KEY (`nguoi_de_xuat_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_de_xuat_nguoi_tao` FOREIGN KEY (`nguoi_tao_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_de_xuat_phong_ban` FOREIGN KEY (`phong_ban_chu_tri_id`) REFERENCES `phong_ban` (`phong_ban_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_de_xuat_thu_ky_de_nghi` FOREIGN KEY (`thu_ky_de_nghi_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `ghi_chu_cuoc_hop`
--
ALTER TABLE `ghi_chu_cuoc_hop`
  ADD CONSTRAINT `fk_ghi_chu_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE;

--
-- Constraints for table `ket_luan_cuoc_hop`
--
ALTER TABLE `ket_luan_cuoc_hop`
  ADD CONSTRAINT `fk_ket_luan_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`),
  ADD CONSTRAINT `fk_ket_luan_nguoi_phat_hanh` FOREIGN KEY (`nguoi_phat_hanh_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_ket_luan_nguoi_soan` FOREIGN KEY (`nguoi_soan_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `ket_qua_xu_ly_ai`
--
ALTER TABLE `ket_qua_xu_ly_ai`
  ADD CONSTRAINT `fk_ai_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ai_nguoi_yeu_cau` FOREIGN KEY (`nguoi_yeu_cau_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ai_tai_lieu` FOREIGN KEY (`tai_lieu_id`) REFERENCES `tai_lieu_cuoc_hop` (`tai_lieu_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `khach_moi_cuoc_hop`
--
ALTER TABLE `khach_moi_cuoc_hop`
  ADD CONSTRAINT `fk_kmch_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_kmch_khach_moi` FOREIGN KEY (`khach_moi_id`) REFERENCES `khach_moi` (`khach_moi_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `lich_hop`
--
ALTER TABLE `lich_hop`
  ADD CONSTRAINT `fk_lich_hop_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lich_hop_nguoi_de_xuat` FOREIGN KEY (`nguoi_de_xuat_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lich_hop_nguoi_xac_nhan` FOREIGN KEY (`nguoi_xac_nhan_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lich_hop_phong_hop` FOREIGN KEY (`phong_hop_id`) REFERENCES `phong_hop` (`phong_hop_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lich_hop_thay_the` FOREIGN KEY (`lich_thay_the_id`) REFERENCES `lich_hop` (`lich_hop_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `lich_su_phe_duyet`
--
ALTER TABLE `lich_su_phe_duyet`
  ADD CONSTRAINT `fk_lspd_bien_ban` FOREIGN KEY (`bien_ban_id`) REFERENCES `bien_ban_cuoc_hop` (`bien_ban_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lspd_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lspd_lich_hop` FOREIGN KEY (`lich_hop_id`) REFERENCES `lich_hop` (`lich_hop_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lspd_nguoi_phe_duyet` FOREIGN KEY (`nguoi_phe_duyet_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lspd_yeu_cau_phe_duyet` FOREIGN KEY (`yeu_cau_phe_duyet_id`) REFERENCES `yeu_cau_phe_duyet` (`yeu_cau_phe_duyet_id`);

--
-- Constraints for table `lua_chon_bieu_quyet`
--
ALTER TABLE `lua_chon_bieu_quyet`
  ADD CONSTRAINT `fk_lua_chon_bieu_quyet` FOREIGN KEY (`bieu_quyet_id`) REFERENCES `bieu_quyet` (`bieu_quyet_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `lua_chon_phieu_bau`
--
ALTER TABLE `lua_chon_phieu_bau`
  ADD CONSTRAINT `lua_chon_phieu_bau_ibfk_1` FOREIGN KEY (`vong_bau_id`,`nguoi_bo_phieu_id`) REFERENCES `phieu_bau` (`vong_bau_id`, `nguoi_bo_phieu_id`),
  ADD CONSTRAINT `lua_chon_phieu_bau_ibfk_2` FOREIGN KEY (`vong_bau_id`,`ung_vien_id`) REFERENCES `ung_vien_vong_bau` (`vong_bau_id`, `nguoi_dung_id`);

--
-- Constraints for table `nghi_quyet`
--
ALTER TABLE `nghi_quyet`
  ADD CONSTRAINT `fk_nghi_quyet_tai_lieu` FOREIGN KEY (`tai_lieu_id`) REFERENCES `tai_lieu_cuoc_hop` (`tai_lieu_id`),
  ADD CONSTRAINT `nghi_quyet_ibfk_1` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`),
  ADD CONSTRAINT `nghi_quyet_ibfk_2` FOREIGN KEY (`cuoc_hop_id`,`nghi_quyet_cha_id`) REFERENCES `nghi_quyet` (`cuoc_hop_id`, `nghi_quyet_id`);

--
-- Constraints for table `nguoi_dung`
--
ALTER TABLE `nguoi_dung`
  ADD CONSTRAINT `fk_nguoi_dung_chuc_vu` FOREIGN KEY (`chuc_vu_id`) REFERENCES `chuc_vu` (`id`),
  ADD CONSTRAINT `fk_nguoi_dung_phong_ban` FOREIGN KEY (`phong_ban_id`) REFERENCES `phong_ban` (`phong_ban_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `nguoi_dung_vai_tro`
--
ALTER TABLE `nguoi_dung_vai_tro`
  ADD CONSTRAINT `fk_ndvt_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ndvt_vai_tro` FOREIGN KEY (`vai_tro_id`) REFERENCES `vai_tro` (`vai_tro_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `nhat_ky_he_thong`
--
ALTER TABLE `nhat_ky_he_thong`
  ADD CONSTRAINT `fk_nhat_ky_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `nhom_ban_giao_chuc_danh`
--
ALTER TABLE `nhom_ban_giao_chuc_danh`
  ADD CONSTRAINT `nhom_ban_giao_chuc_danh_ibfk_1` FOREIGN KEY (`vong_bau_id`) REFERENCES `vong_bau` (`vong_bau_id`),
  ADD CONSTRAINT `nhom_ban_giao_chuc_danh_ibfk_2` FOREIGN KEY (`yeu_cau_id`) REFERENCES `nhom_bau_lai` (`yeu_cau_id`),
  ADD CONSTRAINT `nhom_ban_giao_chuc_danh_ibfk_3` FOREIGN KEY (`nguoi_ban_giao_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `nhom_ban_giao_chuc_danh_ibfk_4` FOREIGN KEY (`nguoi_nhan_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `nhom_bau_lai`
--
ALTER TABLE `nhom_bau_lai`
  ADD CONSTRAINT `fk_nbl_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`),
  ADD CONSTRAINT `fk_nbl_de_xuat` FOREIGN KEY (`nguoi_de_xuat_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nbl_duyet` FOREIGN KEY (`nguoi_duyet_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nbl_nhom` FOREIGN KEY (`nhom_id`) REFERENCES `nhom_lien_phong` (`nhom_id`),
  ADD CONSTRAINT `fk_nbl_tiep_nhan` FOREIGN KEY (`thu_ky_tiep_nhan_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `nhom_lien_phong`
--
ALTER TABLE `nhom_lien_phong`
  ADD CONSTRAINT `fk_nlp_nguoi_dong` FOREIGN KEY (`nguoi_dong_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_nguoi_kich_hoat` FOREIGN KEY (`nguoi_kich_hoat_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_nguoi_lap` FOREIGN KEY (`nguoi_lap_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_phong_chu_tri` FOREIGN KEY (`phong_ban_chu_tri_id`) REFERENCES `phong_ban` (`phong_ban_id`),
  ADD CONSTRAINT `fk_nlp_thu_ky` FOREIGN KEY (`thu_ky_nhom_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_truong_nhom` FOREIGN KEY (`truong_nhom_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `nhom_lien_phong_de_xuat`
--
ALTER TABLE `nhom_lien_phong_de_xuat`
  ADD CONSTRAINT `fk_nlp_dx_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_nlp_dx_nguoi_duyet` FOREIGN KEY (`nguoi_duyet_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_dx_nguoi_gui` FOREIGN KEY (`nguoi_gui_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_dx_nhom` FOREIGN KEY (`nhom_id`) REFERENCES `nhom_lien_phong` (`nhom_id`);

--
-- Constraints for table `nhom_lien_phong_doi_nguoi`
--
ALTER TABLE `nhom_lien_phong_doi_nguoi`
  ADD CONSTRAINT `fk_nlp_dn_nguoi_cu` FOREIGN KEY (`nguoi_cu_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_dn_nguoi_moi` FOREIGN KEY (`nguoi_moi_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_dn_nguoi_xu_ly` FOREIGN KEY (`nguoi_xu_ly_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_dn_nguoi_yeu_cau` FOREIGN KEY (`nguoi_yeu_cau_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_dn_phong` FOREIGN KEY (`nhom_id`,`phong_ban_id`) REFERENCES `nhom_lien_phong_phong_ban` (`nhom_id`, `phong_ban_id`),
  ADD CONSTRAINT `fk_nlp_dn_truong_phong_xac_nhan` FOREIGN KEY (`truong_phong_xac_nhan_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL;

--
-- Constraints for table `nhom_lien_phong_phong_ban`
--
ALTER TABLE `nhom_lien_phong_phong_ban`
  ADD CONSTRAINT `fk_nlp_pb_nguoi_cu` FOREIGN KEY (`nguoi_cu_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_pb_nhom` FOREIGN KEY (`nhom_id`) REFERENCES `nhom_lien_phong` (`nhom_id`),
  ADD CONSTRAINT `fk_nlp_pb_phong` FOREIGN KEY (`phong_ban_id`) REFERENCES `phong_ban` (`phong_ban_id`);

--
-- Constraints for table `nhom_lien_phong_thanh_vien`
--
ALTER TABLE `nhom_lien_phong_thanh_vien`
  ADD CONSTRAINT `fk_nlp_tv_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_nlp_tv_phong` FOREIGN KEY (`nhom_id`,`phong_ban_id`) REFERENCES `nhom_lien_phong_phong_ban` (`nhom_id`, `phong_ban_id`);

--
-- Constraints for table `noi_dung_loi_moi_khach`
--
ALTER TABLE `noi_dung_loi_moi_khach`
  ADD CONSTRAINT `noi_dung_loi_moi_khach_ibfk_1` FOREIGN KEY (`khach_moi_cuoc_hop_id`) REFERENCES `khach_moi_cuoc_hop` (`khach_moi_cuoc_hop_id`) ON DELETE CASCADE;

--
-- Constraints for table `phan_cong_thu_ky`
--
ALTER TABLE `phan_cong_thu_ky`
  ADD CONSTRAINT `fk_pctk_nguoi_duoc_ho_tro` FOREIGN KEY (`nguoi_duoc_ho_tro_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pctk_nguoi_phan_cong` FOREIGN KEY (`nguoi_phan_cong_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pctk_thu_ky` FOREIGN KEY (`thu_ky_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `phan_hoi_doi_lich`
--
ALTER TABLE `phan_hoi_doi_lich`
  ADD CONSTRAINT `phan_hoi_doi_lich_ibfk_1` FOREIGN KEY (`lich_hop_id`) REFERENCES `lich_hop` (`lich_hop_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `phan_hoi_doi_lich_ibfk_2` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `phan_hoi_doi_lich_khach`
--
ALTER TABLE `phan_hoi_doi_lich_khach`
  ADD CONSTRAINT `phan_hoi_doi_lich_khach_ibfk_1` FOREIGN KEY (`lich_hop_id`) REFERENCES `lich_hop` (`lich_hop_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `phan_hoi_doi_lich_khach_ibfk_2` FOREIGN KEY (`khach_moi_cuoc_hop_id`) REFERENCES `khach_moi_cuoc_hop` (`khach_moi_cuoc_hop_id`) ON DELETE CASCADE;

--
-- Constraints for table `phien_ban_bien_ban`
--
ALTER TABLE `phien_ban_bien_ban`
  ADD CONSTRAINT `fk_pbbb_bien_ban` FOREIGN KEY (`bien_ban_id`) REFERENCES `bien_ban_cuoc_hop` (`bien_ban_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pbbb_nguoi_cap_nhat` FOREIGN KEY (`nguoi_cap_nhat_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `phieu_bau`
--
ALTER TABLE `phieu_bau`
  ADD CONSTRAINT `phieu_bau_ibfk_1` FOREIGN KEY (`vong_bau_id`,`nguoi_bo_phieu_id`) REFERENCES `cu_tri_vong_bau` (`vong_bau_id`, `nguoi_dung_id`);

--
-- Constraints for table `phieu_bieu_quyet`
--
ALTER TABLE `phieu_bieu_quyet`
  ADD CONSTRAINT `fk_phieu_bieu_quyet_bieu_quyet` FOREIGN KEY (`bieu_quyet_id`) REFERENCES `bieu_quyet` (`bieu_quyet_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_phieu_bieu_quyet_lua_chon` FOREIGN KEY (`lua_chon_id`,`bieu_quyet_id`) REFERENCES `lua_chon_bieu_quyet` (`lua_chon_id`, `bieu_quyet_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_phieu_bieu_quyet_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `phong_ban`
--
ALTER TABLE `phong_ban`
  ADD CONSTRAINT `fk_phong_ban_truong_phong` FOREIGN KEY (`truong_phong_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `quyen_tai_lieu_khach`
--
ALTER TABLE `quyen_tai_lieu_khach`
  ADD CONSTRAINT `fk_qtlk_loi_moi` FOREIGN KEY (`khach_moi_cuoc_hop_id`) REFERENCES `khach_moi_cuoc_hop` (`khach_moi_cuoc_hop_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_qtlk_tai_lieu` FOREIGN KEY (`tai_lieu_id`) REFERENCES `tai_lieu_cuoc_hop` (`tai_lieu_id`) ON DELETE CASCADE;

--
-- Constraints for table `tai_lieu_chia_se_khach`
--
ALTER TABLE `tai_lieu_chia_se_khach`
  ADD CONSTRAINT `tai_lieu_chia_se_khach_ibfk_1` FOREIGN KEY (`tai_lieu_id`) REFERENCES `tai_lieu_cuoc_hop` (`tai_lieu_id`) ON DELETE CASCADE;

--
-- Constraints for table `tai_lieu_cuoc_hop`
--
ALTER TABLE `tai_lieu_cuoc_hop`
  ADD CONSTRAINT `fk_tai_lieu_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tai_lieu_de_xuat` FOREIGN KEY (`de_xuat_id`) REFERENCES `de_xuat_cuoc_hop` (`de_xuat_id`),
  ADD CONSTRAINT `fk_tai_lieu_nguoi_tai` FOREIGN KEY (`nguoi_tai_len_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `thanh_vien_bieu_quyet`
--
ALTER TABLE `thanh_vien_bieu_quyet`
  ADD CONSTRAINT `fk_tvbq_bieu_quyet` FOREIGN KEY (`bieu_quyet_id`) REFERENCES `bieu_quyet` (`bieu_quyet_id`),
  ADD CONSTRAINT `fk_tvbq_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `thanh_vien_cuoc_hop`
--
ALTER TABLE `thanh_vien_cuoc_hop`
  ADD CONSTRAINT `fk_tvc_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tvc_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `thiet_bi`
--
ALTER TABLE `thiet_bi`
  ADD CONSTRAINT `fk_thiet_bi_phong_hop` FOREIGN KEY (`phong_hop_id`) REFERENCES `phong_hop` (`phong_hop_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `thong_bao`
--
ALTER TABLE `thong_bao`
  ADD CONSTRAINT `fk_thong_bao_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_thong_bao_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `ung_vien_vong_bau`
--
ALTER TABLE `ung_vien_vong_bau`
  ADD CONSTRAINT `ung_vien_vong_bau_ibfk_1` FOREIGN KEY (`vong_bau_id`) REFERENCES `vong_bau` (`vong_bau_id`),
  ADD CONSTRAINT `ung_vien_vong_bau_ibfk_2` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `vong_bau`
--
ALTER TABLE `vong_bau`
  ADD CONSTRAINT `fk_vb_trung_cu_nhom` FOREIGN KEY (`nguoi_trung_cu_nhom_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_vb_xac_nhan_nhom` FOREIGN KEY (`nguoi_xac_nhan_nhom_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `vong_bau_ibfk_1` FOREIGN KEY (`vong_truoc_id`) REFERENCES `vong_bau` (`vong_bau_id`),
  ADD CONSTRAINT `vong_bau_ibfk_2` FOREIGN KEY (`cuoc_bau_id`) REFERENCES `cuoc_bau` (`cuoc_bau_id`);

--
-- Constraints for table `yeu_cau_phe_duyet`
--
ALTER TABLE `yeu_cau_phe_duyet`
  ADD CONSTRAINT `fk_ycpd_cuoc_hop` FOREIGN KEY (`cuoc_hop_id`) REFERENCES `cuoc_hop` (`cuoc_hop_id`),
  ADD CONSTRAINT `fk_ycpd_lich_hop` FOREIGN KEY (`lich_hop_id`) REFERENCES `lich_hop` (`lich_hop_id`),
  ADD CONSTRAINT `fk_ycpd_nguoi_duyet` FOREIGN KEY (`nguoi_duyet_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ycpd_nguoi_trinh` FOREIGN KEY (`nguoi_trinh_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`),
  ADD CONSTRAINT `fk_ycpd_phien_ban` FOREIGN KEY (`phien_ban_id`) REFERENCES `phien_ban_bien_ban` (`phien_ban_id`),
  ADD CONSTRAINT `fk_ycpd_thu_ky_tiep_nhan` FOREIGN KEY (`thu_ky_tiep_nhan_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ycpd_yeu_cau_truoc` FOREIGN KEY (`yeu_cau_truoc_id`) REFERENCES `yeu_cau_phe_duyet` (`yeu_cau_phe_duyet_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_yeu_cau_thu_ky_ban_giao` FOREIGN KEY (`thu_ky_ban_giao_id`) REFERENCES `nguoi_dung` (`nguoi_dung_id`);

--
-- Constraints for table `yeu_cau_phe_duyet_tai_lieu`
--
ALTER TABLE `yeu_cau_phe_duyet_tai_lieu`
  ADD CONSTRAINT `fk_ycpdtl_tai_lieu` FOREIGN KEY (`tai_lieu_id`) REFERENCES `tai_lieu_cuoc_hop` (`tai_lieu_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ycpdtl_yeu_cau` FOREIGN KEY (`yeu_cau_phe_duyet_id`) REFERENCES `yeu_cau_phe_duyet` (`yeu_cau_phe_duyet_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
