# Database Migrations

## ⚠️ LƯU Ý QUAN TRỌNG

**Tất cả các migration đã được gộp vào file chính `database/movievler.sql`**

Bạn không cần chạy các file migration riêng lẻ nữa. Chỉ cần import file `database/movievler.sql` là đủ.

---

## 📋 CÁC BẢNG ĐÃ ĐƯỢC TẠO TRONG movievler.sql

File `database/movievler.sql` đã bao gồm:

1. ✅ **Bảng cơ bản:**
   - `users` - Người dùng
   - `movies` - Phim/TV Series (đã có `video_url` và `trailer_url`)
   - `genres` - Thể loại
   - `movie_genres` - Quan hệ phim-thể loại
   - `actors` - Diễn viên
   - `movie_actors` - Quan hệ phim-diễn viên
   - `favorites` - Phim yêu thích
   - `watch_history` - Lịch sử xem
   - `comments` - Bình luận

2. ✅ **Bảng mở rộng:**
   - `episodes` - Các tập phim của TV Series
   - `ratings` - Đánh giá sao của người dùng

---

## 🚀 CÁCH SỬ DỤNG

### Import Database:

1. Mở phpMyAdmin: `http://localhost/phpmyadmin`
2. Tạo database mới tên `movievler` (nếu chưa có)
3. Chọn database `movievler`
4. Click tab **"Import"**
5. Chọn file `database/movievler.sql`
6. Click **"Go"** để import

Sau khi import xong, tất cả các bảng và dữ liệu mẫu sẽ được tạo tự động.

---

## ✅ KIỂM TRA SAU KHI IMPORT

Chạy các lệnh sau trong phpMyAdmin để kiểm tra:

```sql
-- Xem danh sách tất cả các bảng
SHOW TABLES;

-- Kiểm tra cấu trúc bảng movies (có video_url và trailer_url)
DESCRIBE movies;

-- Kiểm tra bảng episodes
DESCRIBE episodes;

-- Kiểm tra bảng ratings
DESCRIBE ratings;
```

---

## 📝 LƯU Ý

- File `movievler.sql` đã bao gồm tất cả migrations và dữ liệu mẫu
- Nếu database đã tồn tại, có thể cần xóa và tạo lại để tránh xung đột
- Hoặc chạy các phần migration riêng lẻ từ file `movievler.sql` nếu cần update database hiện có
