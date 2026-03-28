# 🎬 MovieVler - Website Xem Phim

Website xem phim được xây dựng với Next.js, React, và MySQL. Hỗ trợ đầy đủ các chức năng quản lý phim, TV Series, đánh giá, bình luận, và quản trị viên.

## 📋 Mục lục

- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cài đặt](#cài-đặt)
- [Cấu hình Database](#cấu-hình-database)
- [Chạy ứng dụng](#chạy-ứng-dụng)
- [Cấu trúc project](#cấu-trúc-project)
- [Tính năng](#tính-năng)
- [Tài khoản Admin](#tài-khoản-admin)
- [Troubleshooting](#troubleshooting)

---

## 🖥️ Yêu cầu hệ thống

- **Node.js**: phiên bản 18.x trở lên
- **MySQL**: phiên bản 5.7 trở lên hoặc MariaDB 10.3+
- **npm** hoặc **yarn**: để quản lý packages

---

## 📦 Cài đặt

### Bước 1: Clone hoặc tải project

```bash
# Nếu có Git
git clone <repository-url>
cd jsmovie

# Hoặc giải nén file ZIP và vào thư mục
cd jsmovie
```

### Bước 2: Cài đặt dependencies

```bash
npm install
```

Lệnh này sẽ cài đặt tất cả các packages cần thiết:
- Next.js 14.x
- React 18.x
- MySQL2 (kết nối database)
- Formidable (upload file)
- Tailwind CSS
- Và các dependencies khác

---

## 🗄️ Cấu hình Database

### Bước 1: Tạo database

1. Mở **phpMyAdmin** hoặc MySQL client
2. Tạo database mới tên `movievler` (hoặc tên khác tùy bạn)
3. Chọn encoding: `utf8mb4_unicode_ci`

### Bước 2: Import database

1. Mở file `database/movievler.sql` trong phpMyAdmin
2. Chọn database `movievler` vừa tạo
3. Click tab **Import**
4. Chọn file `database/movievler.sql`
5. Click **Go** để import

**Hoặc dùng command line:**
```bash
mysql -u root -p movievler < database/movievler.sql
```

### Bước 3: Cấu hình kết nối database

Tạo file `.env.local` trong thư mục gốc của project:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=movievler
```

**Lưu ý:**
- Thay `your_password` bằng mật khẩu MySQL của bạn
- Nếu MySQL không có password, để trống: `DB_PASSWORD=`
- Nếu dùng port khác, thay đổi `DB_PORT`

---

## 🚀 Chạy ứng dụng

### Development Mode

```bash
npm run dev
```

Mở trình duyệt tại: **http://localhost:3000**

### Production Mode

```bash
# Build project
npm run build

# Chạy production server
npm start
```

---

## 📁 Cấu trúc Project

```
jsmovie/
├── pages/                    # Các trang của website
│   ├── _app.js              # App component (global setup)
│   ├── index.js             # Trang chủ
│   ├── movies.js            # Trang danh sách phim
│   ├── tv-series.js         # Trang TV Series
│   ├── explore.js           # Trang khám phá
│   ├── login.js             # Đăng nhập
│   ├── register.js          # Đăng ký
│   ├── profile.js           # Trang cá nhân
│   ├── favourite.js         # Danh sách yêu thích
│   ├── movie/[id].js        # Chi tiết phim
│   ├── watch/[id].js        # Xem phim
│   └── admin/               # Trang quản trị
│       ├── admin.js         # Dashboard
│       ├── movies.js        # Quản lý phim
│       ├── episodes.js     # Quản lý tập phim
│       ├── users.js         # Quản lý người dùng
│       ├── genres.js        # Quản lý thể loại
│       └── comments.js      # Quản lý bình luận
│
├── pages/api/                # API endpoints
│   ├── movies/              # API phim
│   ├── episodes/            # API tập phim
│   ├── users/               # API người dùng
│   ├── genres/              # API thể loại
│   ├── comments/            # API bình luận
│   ├── ratings/              # API đánh giá
│   └── favorites/           # API yêu thích
│
├── components/               # React components
│   ├── Header.js            # Header với navigation
│   ├── Footer.js            # Footer
│   ├── MovieCard.js         # Card hiển thị phim
│   ├── MovieSection.js      # Section danh sách phim
│   ├── Comments.js          # Component bình luận
│   └── Rating.js            # Component đánh giá sao
│
├── lib/                      # Utilities
│   └── db.js                # Database connection
│
├── database/                 # Database files
│   └── movievler.sql        # File SQL chính (đã bao gồm tất cả migrations)
│
├── public/                    # Static files
│   └── pictures/            # Hình ảnh
│       ├── movies/          # Ảnh phim
│       ├── actors/          # Ảnh diễn viên
│       └── users/           # Ảnh người dùng
│
├── styles/                    # CSS files
│   └── globals.css          # Global CSS + Tailwind
│
├── .env.local                # Environment variables (tạo file này)
├── package.json             # Dependencies
├── tailwind.config.js       # Cấu hình Tailwind
└── next.config.js           # Cấu hình Next.js
```

---

## ✨ Tính năng

### 👤 Người dùng

- ✅ Đăng ký / Đăng nhập
- ✅ Xem danh sách phim và TV Series
- ✅ Tìm kiếm phim
- ✅ Xem chi tiết phim
- ✅ Xem phim (video player)
- ✅ Thêm vào yêu thích
- ✅ Đánh giá phim (1-5 sao)
- ✅ Bình luận phim
- ✅ Xem lịch sử xem
- ✅ Chỉnh sửa profile (tên, email, avatar)
- ✅ Upload avatar (URL hoặc file)
- ✅ Lọc phim theo genre, năm
- ✅ Sắp xếp phim (Latest, Oldest, A-Z, Z-A)

### 👨‍💼 Admin

- ✅ Dashboard quản trị
- ✅ Quản lý phim (thêm, sửa, xóa)
- ✅ Quản lý TV Series và Episodes
- ✅ Quản lý người dùng
- ✅ Quản lý thể loại (genres)
- ✅ Quản lý bình luận
- ✅ Upload poster, background, thumbnail
- ✅ Upload video URL hoặc embed link

---

## 🔐 Tài khoản Admin

Sau khi import database, bạn có thể đăng nhập với tài khoản admin mặc định:

- **Username**: `admin`
- **Email**: `admin@movievler.com`
- **Password**: (kiểm tra trong database, thường là `admin` hoặc đã được hash)

**Lưu ý:** Nếu không đăng nhập được, bạn có thể:
1. Tạo tài khoản mới và sửa role trong database
2. Hoặc reset password trong database

---

## 🎨 Customization

### Thay đổi màu sắc

Chỉnh sửa `tailwind.config.js`:

```js
colors: {
  "primary": "#7f13ec",        // Màu chính
  "background-light": "#f7f6f8",
  "background-dark": "#191022",
}
```

### Thay đổi cấu hình database

Chỉnh sửa file `.env.local`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=movievler
```

---

## 🐛 Troubleshooting

### Lỗi: Cannot find module

```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
```

### Lỗi: Database connection failed

1. Kiểm tra MySQL đã chạy chưa
2. Kiểm tra thông tin trong `.env.local`
3. Kiểm tra database `movievler` đã được tạo chưa
4. Kiểm tra user có quyền truy cập database

### Lỗi: Port 3000 already in use

```bash
# Dùng port khác
npm run dev -- -p 3001
```

### Hình ảnh không hiển thị

- Kiểm tra file có trong thư mục `public/pictures/`
- Đảm bảo đường dẫn đúng: `/pictures/movies/...`
- Kiểm tra quyền truy cập file

### Upload file không hoạt động

- Kiểm tra thư mục `public/pictures/movies/` và `public/pictures/users/` có tồn tại
- Kiểm tra quyền ghi file
- Kiểm tra kích thước file (max 10MB)

---

## 📝 Notes

- **Database**: Tất cả migrations đã được tích hợp vào `database/movievler.sql`, không cần chạy migration riêng
- **Upload**: File upload được lưu vào `public/pictures/`
- **Video**: Hỗ trợ YouTube embed URL hoặc direct video link
- **Dark Mode**: Được enable mặc định
- **Font**: Sử dụng "Be Vietnam Pro" từ Google Fonts
- **Icons**: Sử dụng Material Symbols từ Google Fonts

---

## 🔗 Tài liệu tham khảo

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [MySQL Documentation](https://dev.mysql.com/doc/)

---

## 📄 License

Project này được tạo cho mục đích học tập và phát triển.

---

## 👥 Hỗ trợ

Nếu gặp vấn đề, vui lòng:
1. Kiểm tra lại các bước setup
2. Xem phần Troubleshooting
3. Kiểm tra console log trong trình duyệt và terminal

**Chúc bạn code vui vẻ! 🚀**
