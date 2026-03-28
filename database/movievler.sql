-- Database: movievler
-- Tạo database
CREATE DATABASE IF NOT EXISTS `movievler` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `movievler`;

-- Bảng users: Lưu thông tin người dùng
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng movies: Lưu thông tin phim
CREATE TABLE IF NOT EXISTS `movies` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` text,
  `year` int(11) DEFAULT NULL,
  `duration` varchar(50) DEFAULT NULL,
  `rating` varchar(20) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `background` varchar(255) DEFAULT NULL,
  `type` enum('Movie','TV Show') DEFAULT 'Movie',
  `seasons` int(11) DEFAULT NULL,
  `episodes` varchar(20) DEFAULT NULL,
  `video_url` varchar(500) DEFAULT NULL COMMENT 'Link video chính (YouTube embed URL hoặc direct link)',
  `trailer_url` varchar(500) DEFAULT NULL COMMENT 'Link trailer phim (YouTube embed URL)',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng genres: Thể loại phim
CREATE TABLE IF NOT EXISTS `genres` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng movie_genres: Quan hệ nhiều-nhiều giữa movies và genres
CREATE TABLE IF NOT EXISTS `movie_genres` (
  `movie_id` int(11) NOT NULL,
  `genre_id` int(11) NOT NULL,
  PRIMARY KEY (`movie_id`,`genre_id`),
  KEY `genre_id` (`genre_id`),
  CONSTRAINT `movie_genres_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movie_genres_ibfk_2` FOREIGN KEY (`genre_id`) REFERENCES `genres` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng actors: Diễn viên
CREATE TABLE IF NOT EXISTS `actors` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng movie_actors: Quan hệ nhiều-nhiều giữa movies và actors
CREATE TABLE IF NOT EXISTS `movie_actors` (
  `movie_id` int(11) NOT NULL,
  `actor_id` int(11) NOT NULL,
  PRIMARY KEY (`movie_id`,`actor_id`),
  KEY `actor_id` (`actor_id`),
  CONSTRAINT `movie_actors_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movie_actors_ibfk_2` FOREIGN KEY (`actor_id`) REFERENCES `actors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng favorites: Phim yêu thích của người dùng
CREATE TABLE IF NOT EXISTS `favorites` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `movie_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_movie` (`user_id`,`movie_id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng watch_history: Lịch sử xem phim của người dùng
CREATE TABLE IF NOT EXISTS `watch_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `movie_id` int(11) NOT NULL,
  `season_number` int(11) DEFAULT NULL COMMENT 'Số mùa (cho TV Series)',
  `episode_number` int(11) DEFAULT NULL COMMENT 'Số tập (cho TV Series)',
  `watch_duration` int(11) DEFAULT NULL COMMENT 'Thời gian xem (giây)',
  `last_position` int(11) DEFAULT NULL COMMENT 'Vị trí dừng lại (giây)',
  `watched_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `movie_id` (`movie_id`),
  KEY `watched_at` (`watched_at`),
  CONSTRAINT `watch_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `watch_history_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng comments: Bình luận của người dùng về phim
CREATE TABLE IF NOT EXISTS `comments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `movie_id` int(11) NOT NULL,
  `content` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` tinyint(1) DEFAULT 0 COMMENT 'Đánh dấu xóa (soft delete)',
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `movie_id` (`movie_id`),
  KEY `created_at` (`created_at`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert dữ liệu mẫu cho genres
INSERT INTO `genres` (`name`) VALUES
('Action'),
('Adventure'),
('Comedy'),
('Drama'),
('Horror'),
('Romance'),
('Sci-Fi'),
('Supernatural'),
('Thriller'),
('Fantasy'),
('Biography'),
('Crime');

-- Insert dữ liệu mẫu cho users (password: password123 - đã hash bằng bcrypt)
-- Lưu ý: Đây chỉ là dữ liệu mẫu, trong thực tế cần hash password đúng cách
INSERT INTO `users` (`username`, `email`, `password`, `name`) VALUES
('admin', 'admin@movievler.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin User'),
('testuser', 'test@movievler.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Test User');

-- Insert dữ liệu mẫu cho movies
INSERT INTO `movies` (`id`, `title`, `description`, `year`, `duration`, `rating`, `image`, `background`, `type`, `seasons`, `episodes`) VALUES
(1, 'Inception', 'Experience the epic journey of Inception, a captivating story that will keep you on the edge of your seat.', 2010, '2h 15m', 'PG-13', '/pictures/movies/movie-1.jpg', '/pictures/movies/movie-1.jpg', 'Movie', NULL, NULL),
(2, 'The Dark Knight', 'Experience the epic journey of The Dark Knight, a captivating story that will keep you on the edge of your seat.', 2008, '2h 15m', 'PG-13', '/pictures/movies/movie-2.jpg', '/pictures/movies/movie-2.jpg', 'Movie', NULL, NULL),
(3, 'Shang Chi', 'Experience the epic journey of Shang Chi, a captivating story that will keep you on the edge of your seat.', 2021, '2h 15m', 'PG-13', '/pictures/movies/movie-3.jpg', '/pictures/movies/shangchi/sh0.jpg', 'Movie', NULL, NULL),
(4, 'Blade Runner 2049', 'Experience the epic journey of Blade Runner 2049, a captivating story that will keep you on the edge of your seat.', 2017, '2h 15m', 'PG-13', '/pictures/movies/movie-4.jpg', '/pictures/movies/movie-4.jpg', 'Movie', NULL, NULL),
(5, 'Dune', 'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future only he can foresee.', 2021, '2h 46m', 'PG-13', '/pictures/movies/movie-5.jpg', '/pictures/movies/movie-5.jpg', 'Movie', NULL, NULL),
(6, 'Joker', 'Experience the epic journey of Joker, a captivating story that will keep you on the edge of your seat.', 2019, '2h 15m', 'PG-13', '/pictures/movies/movie-6.jpg', '/pictures/movies/movie-6.jpg', 'Movie', NULL, NULL),
(7, 'Dune', 'Experience the epic journey of Dune, a captivating story that will keep you on the edge of your seat.', 2021, '2h 15m', 'PG-13', '/pictures/movies/movie-7.jpg', '/pictures/movies/movie-7.jpg', 'Movie', NULL, NULL),
(8, 'Blade Runner 2049', 'Experience the epic journey of Blade Runner 2049, a captivating story that will keep you on the edge of your seat.', 2017, '2h 15m', 'PG-13', '/pictures/movies/movie-8.jpg', '/pictures/movies/movie-8.jpg', 'Movie', NULL, NULL),
(9, 'Spider-Man: No Way Home', 'Experience the epic journey of Spider-Man: No Way Home, a captivating story that will keep you on the edge of your seat.', 2021, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-1.jpg', '/pictures/movies/spiderman/sp0.jpg', 'Movie', NULL, NULL),
(10, 'Parasite', 'Experience the epic journey of Parasite, a captivating story that will keep you on the edge of your seat.', 2019, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-2.jpg', '/pictures/movies/popular-movie-2.jpg', 'Movie', NULL, NULL),
(11, 'Loki', 'Experience the epic journey of Loki, a captivating story that will keep you on the edge of your seat.', 2021, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-3.jpg', '/pictures/movies/Loki/loki.jpg', 'TV Show', 2, '12/12'),
(12, 'The Batman', 'Experience the epic journey of The Batman, a captivating story that will keep you on the edge of your seat.', 2022, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-4.jpg', '/pictures/movies/popular-movie-4.jpg', 'Movie', NULL, NULL),
(13, 'Everything Everywhere All at Once', 'Experience the epic journey of Everything Everywhere All at Once, a captivating story that will keep you on the edge of your seat.', 2022, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-5.jpg', '/pictures/movies/popular-movie-5.jpg', 'Movie', NULL, NULL),
(14, 'Top Gun: Maverick', 'Experience the epic journey of Top Gun: Maverick, a captivating story that will keep you on the edge of your seat.', 2022, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-6.jpg', '/pictures/movies/popular-movie-6.jpg', 'Movie', NULL, NULL),
(15, 'Oppenheimer', 'Experience the epic journey of Oppenheimer, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-7.jpg', '/pictures/movies/popular-movie-7.jpg', 'Movie', NULL, NULL),
(16, 'The Creator', 'Experience the epic journey of The Creator, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/popular-movie-8.jpg', '/pictures/movies/popular-movie-8.jpg', 'Movie', NULL, NULL),
(18, 'Cruella', 'Experience the epic journey of Cruella, a captivating story that will keep you on the edge of your seat.', 2021, '2h 15m', 'PG-13', '/pictures/movies/cruella/i17.jpg', '/pictures/movies/cruella/i17.jpg', 'Movie', NULL, NULL),
(19, 'Jumanji', 'Experience the epic journey of Jumanji, a captivating story that will keep you on the edge of your seat.', 2019, '2h 15m', 'PG-13', '/pictures/movies/movie-1.jpg', '/pictures/movies/jumanji/play-background.jpg', 'Movie', NULL, NULL),
(22, 'Sonic 3', 'Experience the epic journey of Sonic 3, a captivating story that will keep you on the edge of your seat.', 2020, '2h 15m', 'PG-13', '/pictures/movies/i24.jpg', '/pictures/movies/i24.jpg', 'Movie', NULL, NULL),
(23, 'Movie I9', 'Experience the epic journey of Movie I9, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i9.jpg', '/pictures/movies/i9.jpg', 'Movie', NULL, NULL),
(24, 'Movie I10', 'Experience the epic journey of Movie I10, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i10.jpg', '/pictures/movies/i10.jpg', 'Movie', NULL, NULL),
(25, 'Movie I11', 'Experience the epic journey of Movie I11, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i11.jpg', '/pictures/movies/i11.jpg', 'Movie', NULL, NULL),
(26, 'Movie I12', 'Experience the epic journey of Movie I12, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i12.jpg', '/pictures/movies/i12.jpg', 'Movie', NULL, NULL),
(27, 'Movie I13', 'Experience the epic journey of Movie I13, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i13.jpg', '/pictures/movies/i13.jpg', 'Movie', NULL, NULL),
(28, 'Movie I14', 'Experience the epic journey of Movie I14, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i14.jpg', '/pictures/movies/i14.jpg', 'Movie', NULL, NULL),
(29, 'Movie I15', 'Experience the epic journey of Movie I15, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i15.jpg', '/pictures/movies/i15.jpg', 'Movie', NULL, NULL),
(30, 'Movie I16', 'Experience the epic journey of Movie I16, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i16.jpg', '/pictures/movies/i16.jpg', 'Movie', NULL, NULL),
(31, 'Movie I17', 'Experience the epic journey of Movie I17, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/cruella/i17.jpg', '/pictures/movies/cruella/i17.jpg', 'Movie', NULL, NULL),
(32, 'Movie I18', 'Experience the epic journey of Movie I18, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i18.jpg', '/pictures/movies/i18.jpg', 'Movie', NULL, NULL),
(33, 'Movie I19', 'Experience the epic journey of Movie I19, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i19.jpg', '/pictures/movies/i19.jpg', 'Movie', NULL, NULL),
(34, 'The Boys', 'Experience the epic journey of The Boys, a captivating story that will keep you on the edge of your seat.', 2019, '2h 15m', 'PG-13', '/pictures/movies/i20.jpg', '/pictures/movies/theboys/backgroundboys.jpg', 'TV Show', 4, '32/32'),
(35, 'Movie I21', 'Experience the epic journey of Movie I21, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i21.jpg', '/pictures/movies/i21.jpg', 'Movie', NULL, NULL),
(36, 'Movie I22', 'Experience the epic journey of Movie I22, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i22.jpg', '/pictures/movies/i22.jpg', 'Movie', NULL, NULL),
(37, 'Movie I23', 'Experience the epic journey of Movie I23, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i23.jpg', '/pictures/movies/i23.jpg', 'Movie', NULL, NULL),
(39, 'Movie I25', 'Experience the epic journey of Movie I25, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i25.jpg', '/pictures/movies/i25.jpg', 'Movie', NULL, NULL),
(40, 'Solo Leveling', 'Experience the epic journey of Solo Leveling, a captivating story that will keep you on the edge of your seat.', 2024, '2h 15m', 'PG-13', '/pictures/movies/i26.jpg', '/pictures/movies/i26.jpg', 'TV Show', 1, '12/12'),
(41, 'Movie I27', 'Experience the epic journey of Movie I27, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i27.jpg', '/pictures/movies/i27.jpg', 'Movie', NULL, NULL),
(42, 'Jujutsu Kaisen Movie 0', 'Experience the epic journey of Jujutsu Kaisen Movie 0, a captivating story that will keep you on the edge of your seat.', 2021, '2h 15m', 'PG-13', '/pictures/movies/i28.jpg', '/pictures/movies/i28.jpg', 'Movie', NULL, NULL),
(43, 'The Big Bang Theory', 'Experience the epic journey of The Big Bang Theory, a captivating story that will keep you on the edge of your seat.', 2007, '2h 15m', 'PG-13', '/pictures/movies/bigbang/logo.png', '/pictures/movies/bigbang/background.png', 'TV Show', 12, '279/279'),
(44, 'Stranger Things', 'Experience the epic journey of Stranger Things, a captivating story that will keep you on the edge of your seat.', 2016, '2h 15m', 'PG-13', '/pictures/movies/strangerthings/logo.jpg', '/pictures/movies/strangerthings/backgroundthings.png', 'TV Show', 5, '42/42'),
(45, 'Mai', 'Experience the epic journey of Mai, a captivating story that will keep you on the edge of your seat.', 2024, '2h 15m', 'PG-13', '/pictures/movies/i29.jpg', '/pictures/movies/i29.jpg', 'Movie', NULL, NULL),
(46, 'Movie I30', 'Experience the epic journey of Movie I30, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i30.jpg', '/pictures/movies/i30.jpg', 'Movie', NULL, NULL),
(47, 'Movie I31', 'Experience the epic journey of Movie I31, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i31.jpg', '/pictures/movies/i31.jpg', 'Movie', NULL, NULL),
(48, 'Movie I32', 'Experience the epic journey of Movie I32, a captivating story that will keep you on the edge of your seat.', 2023, '2h 15m', 'PG-13', '/pictures/movies/i32.jpg', '/pictures/movies/i32.jpg', 'Movie', NULL, NULL);

-- Insert dữ liệu mẫu cho actors
INSERT INTO `actors` (`id`, `name`, `image`) VALUES
-- Spider-Man: No Way Home (movie_id: 9)
(1, 'Tom Holland', '/pictures/actors/spiderman/sp01.jpg'),
(2, 'Zendaya', '/pictures/actors/spiderman/sp02.jpg'),
(3, 'Benedict Cumberbatch', '/pictures/actors/spiderman/sp03.jpg'),
(4, 'Jacob Batalon', '/pictures/actors/spiderman/sp04.jpg'),
(5, 'Marisa Tomei', '/pictures/actors/spiderman/sp05.jpg'),
(6, 'Jon Favreau', '/pictures/actors/spiderman/sp06.jpg'),
-- Cruella (movie_id: 18)
(7, 'Emma Stone', '/pictures/actors/cruella/c1.jpg'),
(8, 'Emma Thompson', '/pictures/actors/cruella/c2.jpg'),
(9, 'Joel Fry', '/pictures/actors/cruella/c3.jpg'),
(10, 'Paul Walter Hauser', '/pictures/actors/cruella/c4.jpg'),
(11, 'Emily Beecham', '/pictures/actors/cruella/c5.jpg'),
(12, 'Mark Strong', '/pictures/actors/cruella/c6.jpg'),
-- Jumanji (movie_id: 19)
(13, 'Dwayne Johnson', '/pictures/actors/jumanji/cast1.jpg'),
(14, 'Kevin Hart', '/pictures/actors/jumanji/cast2.jpg'),
(15, 'Jack Black', '/pictures/actors/jumanji/cast3.jpg'),
(16, 'Karen Gillan', '/pictures/actors/jumanji/cast4.jpg'),
(17, 'Nick Jonas', '/pictures/actors/jumanji/cast5.jpg'),
(18, 'Awkwafina', '/pictures/actors/jumanji/cast6.jpg'),
-- Loki (movie_id: 11)
(19, 'Tom Hiddleston', '/pictures/actors/Loki/lo1.jpg'),
(20, 'Sophia Di Martino', '/pictures/actors/Loki/lo2.jpg'),
(21, 'Jonathan Majors', '/pictures/actors/Loki/lo3.jpg'),
(22, 'Ke Huy Quan', '/pictures/actors/Loki/lo4.jpg'),
(23, 'Owen Wilson', '/pictures/actors/Loki/lo5.jpg'),
(24, 'Eugene Cordero', '/pictures/actors/Loki/lo6.jpg'),
-- Shang Chi (movie_id: 3)
(25, 'Simu Liu', '/pictures/actors/shangchi/sh01.jpg'),
(26, 'Awkwafina', '/pictures/actors/shangchi/sh02.jpg'),
(27, 'Tony Leung', '/pictures/actors/shangchi/sh03.png'),
(28, 'Michelle Yeoh', '/pictures/actors/shangchi/sh04.jpg'),
(29, 'Fala Chen', '/pictures/actors/shangchi/sh05.jpg'),
(30, 'Meng\'er Zhang', '/pictures/actors/shangchi/sh06.jpg'),
-- Sonic 3 (movie_id: 22)
(31, 'Ben Schwartz', '/pictures/actors/sonic/s1.jpg'),
(32, 'Jim Carrey', '/pictures/actors/sonic/s2.jpg'),
(33, 'James Marsden', '/pictures/actors/sonic/s3.jpg'),
(34, 'Tika Sumpter', '/pictures/actors/sonic/s4.jpg'),
(35, 'Natasha Rothwell', '/pictures/actors/sonic/s5.jpg'),
(36, 'Adam Pally', '/pictures/actors/sonic/s6.jpg'),
-- The Boys (movie_id: 34)
(37, 'Karl Urban', '/pictures/actors/theboys/images (1).jpg'),
(38, 'Jack Quaid', '/pictures/actors/theboys/images (2).jpg'),
(39, 'Antony Starr', '/pictures/actors/theboys/images (3).jpg'),
(40, 'Erin Moriarty', '/pictures/actors/theboys/images (4).jpg'),
(41, 'Dominique McElligott', '/pictures/actors/theboys/images (5).jpg'),
(42, 'Jessie T. Usher', '/pictures/actors/theboys/images (6).jpg'),
-- The Big Bang Theory (movie_id: 43)
(43, 'Jim Parsons', '/pictures/actors/bigbang/images (1).jpg'),
(44, 'Johnny Galecki', '/pictures/actors/bigbang/images (2).jpg'),
(45, 'Kaley Cuoco', '/pictures/actors/bigbang/images (3).jpg'),
(46, 'Simon Helberg', '/pictures/actors/bigbang/images (4).jpg'),
(47, 'Kunal Nayyar', '/pictures/actors/bigbang/images (5).jpg'),
(48, 'Melissa Rauch', '/pictures/actors/bigbang/images (6).jpg'),
(49, 'Mayim Bialik', '/pictures/actors/bigbang/images (7).jpg'),
-- Stranger Things (movie_id: 44)
(50, 'Millie Bobby Brown', '/pictures/actors/strangerthings/images (1).jpg'),
(51, 'Finn Wolfhard', '/pictures/actors/strangerthings/images (2).jpg'),
(52, 'Gaten Matarazzo', '/pictures/actors/strangerthings/images (3).jpg'),
(53, 'Caleb McLaughlin', '/pictures/actors/strangerthings/images (4).jpg'),
(54, 'Noah Schnapp', '/pictures/actors/strangerthings/images (5).jpg'),
(55, 'Sadie Sink', '/pictures/actors/strangerthings/images (6).jpg'),
(56, 'David Harbour', '/pictures/actors/strangerthings/images (7).jpg'),
(57, 'Winona Ryder', '/pictures/actors/strangerthings/images (8).jpg');

-- Insert dữ liệu cho movie_genres
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES
-- Inception (1)
(1, 7), (1, 1),
-- The Dark Knight (2)
(2, 1), (2, 12),
-- Shang Chi (3)
(3, 1), (3, 2),
-- Blade Runner 2049 (4)
(4, 7), (4, 9),
-- Dune (5)
(5, 7), (5, 2),
-- Joker (6)
(6, 4), (6, 9),
-- Dune (7)
(7, 7), (7, 2),
-- Blade Runner 2049 (8)
(8, 7), (8, 9),
-- Spider-Man: No Way Home (9)
(9, 1), (9, 7), (9, 2),
-- Parasite (10)
(10, 9), (10, 4),
-- Loki (11)
(11, 1), (11, 7), (11, 2),
-- The Batman (12)
(12, 1), (12, 12),
-- Everything Everywhere All at Once (13)
(13, 1), (13, 3),
-- Top Gun: Maverick (14)
(14, 1), (14, 4),
-- Oppenheimer (15)
(15, 4), (15, 11),
-- The Creator (16)
(16, 7), (16, 1),
-- Cruella (18)
(18, 4), (18, 3),
-- Jumanji (19)
(19, 2), (19, 3),
-- Sonic 3 (22)
(22, 1), (22, 3),
-- Movie I9 (23)
(23, 1),
-- Movie I10 (24)
(24, 4),
-- Movie I11 (25)
(25, 1),
-- Movie I12 (26)
(26, 9),
-- Movie I13 (27)
(27, 7),
-- Movie I14 (28)
(28, 1),
-- Movie I15 (29)
(29, 4),
-- Movie I16 (30)
(30, 1),
-- Movie I17 (31)
(31, 4),
-- Movie I18 (32)
(32, 1),
-- Movie I19 (33)
(33, 4),
-- The Boys (34)
(34, 1), (34, 4),
-- Movie I21 (35)
(35, 7),
-- Movie I22 (36)
(36, 9),
-- Movie I23 (37)
(37, 1),
-- Movie I25 (39)
(39, 1),
-- Solo Leveling (40)
(40, 1), (40, 10), (40, 2),
-- Movie I27 (41)
(41, 1),
-- Jujutsu Kaisen Movie 0 (42)
(42, 1), (42, 8), (42, 10),
-- The Big Bang Theory (43)
(43, 3),
-- Stranger Things (44)
(44, 7), (44, 5), (44, 4),
-- Mai (45)
(45, 4),
-- Movie I30 (46)
(46, 1),
-- Movie I31 (47)
(47, 7),
-- Movie I32 (48)
(48, 1);

-- Insert dữ liệu cho movie_actors
INSERT INTO `movie_actors` (`movie_id`, `actor_id`) VALUES
-- Spider-Man: No Way Home (9)
(9, 1), (9, 2), (9, 3), (9, 4), (9, 5), (9, 6),
-- Cruella (18)
(18, 7), (18, 8), (18, 9), (18, 10), (18, 11), (18, 12),
-- Jumanji (19)
(19, 13), (19, 14), (19, 15), (19, 16), (19, 17), (19, 18),
-- Loki (11)
(11, 19), (11, 20), (11, 21), (11, 22), (11, 23), (11, 24),
-- Shang Chi (3)
(3, 25), (3, 26), (3, 27), (3, 28), (3, 29), (3, 30),
-- Sonic 3 (22)
(22, 31), (22, 32), (22, 33), (22, 34), (22, 35), (22, 36),
-- The Boys (34)
(34, 37), (34, 38), (34, 39), (34, 40), (34, 41), (34, 42),
-- The Big Bang Theory (43)
(43, 43), (43, 44), (43, 45), (43, 46), (43, 47), (43, 48), (43, 49),
-- Stranger Things (44)
(44, 50), (44, 51), (44, 52), (44, 53), (44, 54), (44, 55), (44, 56), (44, 57);

-- Insert dữ liệu mẫu cho watch_history
-- Lịch sử xem phim của user_id = 2 (testuser)
INSERT INTO `watch_history` (`user_id`, `movie_id`, `season_number`, `episode_number`, `watched_at`) VALUES
(2, 9, NULL, NULL, NOW() - INTERVAL 1 DAY),
(2, 11, 1, 1, NOW() - INTERVAL 2 HOUR),
(2, 3, NULL, NULL, NOW() - INTERVAL 5 HOUR),
(2, 18, NULL, NULL, NOW() - INTERVAL 1 DAY),
(2, 19, NULL, NULL, NOW() - INTERVAL 2 DAY),
(2, 34, 1, 1, NOW() - INTERVAL 3 DAY),
(2, 44, 1, 1, NOW() - INTERVAL 4 DAY),
(2, 43, 1, 1, NOW() - INTERVAL 5 DAY);

-- Insert dữ liệu mẫu cho comments
-- Bình luận của user_id = 2 (testuser) về các phim
INSERT INTO `comments` (`user_id`, `movie_id`, `content`, `created_at`) VALUES
(2, 9, 'Phim Spider-Man này thật tuyệt vời! Diễn xuất của Tom Holland rất xuất sắc.', NOW() - INTERVAL 2 DAY),
(2, 11, 'Loki là một trong những series hay nhất của Marvel. Tập 1 rất hấp dẫn!', NOW() - INTERVAL 1 DAY),
(2, 3, 'Shang Chi có những cảnh action rất đẹp mắt. Đáng xem!', NOW() - INTERVAL 3 DAY),
(2, 18, 'Cruella có cốt truyện thú vị và diễn xuất của Emma Stone rất tốt.', NOW() - INTERVAL 4 DAY),
(2, 9, 'Tôi đã xem lại phim này 3 lần rồi. Vẫn rất hay!', NOW() - INTERVAL 1 HOUR),
(2, 34, 'The Boys là một series rất khác biệt và táo bạo. Rất thích!', NOW() - INTERVAL 5 DAY),
(2, 44, 'Stranger Things có không khí rất đặc biệt. Nhạc phim cũng rất hay.', NOW() - INTERVAL 6 DAY);

-- ============================================
-- MIGRATIONS: Thêm các tính năng mới
-- ============================================

-- Migration 1: Thêm cột video_url và trailer_url vào bảng movies (nếu database đã tồn tại)
-- Chạy các lệnh ALTER TABLE này nếu database đã tồn tại và chưa có các cột này

-- Kiểm tra và thêm video_url nếu chưa có
SET @dbname = DATABASE();
SET @tablename = "movies";
SET @columnname = "video_url";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname)
  ) > 0,
  "SELECT 1",
  CONCAT("ALTER TABLE ", @tablename, " ADD ", @columnname, " VARCHAR(500) DEFAULT NULL COMMENT 'Link video chính (YouTube embed URL hoặc direct link)' AFTER background")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Kiểm tra và thêm trailer_url nếu chưa có
SET @columnname = "trailer_url";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname)
  ) > 0,
  "SELECT 1",
  CONCAT("ALTER TABLE ", @tablename, " ADD ", @columnname, " VARCHAR(500) DEFAULT NULL COMMENT 'Link trailer phim (YouTube embed URL)' AFTER video_url")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Migration 2: Tạo bảng episodes để quản lý các tập phim cho TV Series
CREATE TABLE IF NOT EXISTS `episodes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `movie_id` int(11) NOT NULL COMMENT 'ID của TV Series',
  `season_number` int(11) NOT NULL DEFAULT 1 COMMENT 'Số mùa',
  `episode_number` int(11) NOT NULL COMMENT 'Số tập trong mùa',
  `title` varchar(255) NOT NULL COMMENT 'Tên tập phim',
  `description` text DEFAULT NULL COMMENT 'Mô tả tập phim',
  `duration` varchar(50) DEFAULT NULL COMMENT 'Thời lượng (ví dụ: 45 min)',
  `thumbnail` varchar(255) DEFAULT NULL COMMENT 'Ảnh thumbnail của tập',
  `video_url` varchar(500) DEFAULT NULL COMMENT 'Link video (YouTube embed URL hoặc direct link)',
  `release_date` date DEFAULT NULL COMMENT 'Ngày phát hành',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_episode` (`movie_id`, `season_number`, `episode_number`),
  KEY `movie_id` (`movie_id`),
  KEY `season_episode` (`season_number`, `episode_number`),
  CONSTRAINT `episodes_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng lưu các tập phim của TV Series';

-- Migration 3: Tạo bảng ratings để lưu đánh giá sao của người dùng cho phim
CREATE TABLE IF NOT EXISTS `ratings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `movie_id` int(11) NOT NULL,
  `rating` int(11) NOT NULL COMMENT 'Điểm đánh giá từ 1-5 sao',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_movie` (`user_id`,`movie_id`),
  KEY `movie_id` (`movie_id`),
  KEY `rating` (`rating`),
  CONSTRAINT `ratings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ratings_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CHECK (`rating` >= 1 AND `rating` <= 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng lưu đánh giá sao của người dùng cho phim';
