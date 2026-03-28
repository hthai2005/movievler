# Database Setup - MovieVler

## Hướng dẫn import database vào phpMyAdmin

### Cách 1: Import qua phpMyAdmin Web Interface

1. Mở phpMyAdmin trong trình duyệt (thường là `http://localhost/phpmyadmin`)
2. Click vào tab **"Import"** ở menu trên
3. Click **"Choose File"** và chọn file `movievler.sql`
4. Đảm bảo **"Format"** là **"SQL"**
5. Click **"Go"** để import

### Cách 2: Import qua Command Line (MySQL)

```bash
mysql -u root -p < movievler.sql
```

Hoặc nếu đã có database:

```bash
mysql -u root -p movievler < movievler.sql
```

## Cấu trúc Database

### Bảng `users`
- Lưu thông tin người dùng (username, email, password, name, avatar)

### Bảng `movies`
- Lưu thông tin phim (title, description, year, duration, rating, image, background, type)

### Bảng `genres`
- Lưu danh sách thể loại phim

### Bảng `movie_genres`
- Quan hệ nhiều-nhiều giữa movies và genres

### Bảng `actors`
- Lưu thông tin diễn viên

### Bảng `movie_actors`
- Quan hệ nhiều-nhiều giữa movies và actors

### Bảng `favorites`
- Lưu phim yêu thích của từng người dùng

## Lưu ý

- Password trong dữ liệu mẫu là `password123` (đã được hash)
- Cần cập nhật password hash khi tạo user mới trong production
- Có thể thêm dữ liệu phim từ file `data/movies.js` vào database sau

