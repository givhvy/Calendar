# Calendar App - Ứng dụng lịch cá nhân ✨

Ứng dụng lịch hiện đại với giao diện giống Google Calendar, được xây dựng bằng **Tailwind CSS**, hỗ trợ tasks lặp lại hàng ngày và tích hợp Firebase Realtime Database.

## Tính năng

### ✨ Giao diện
- **Modern Dark Theme** - Giao diện tối hiện đại với Tailwind CSS
- **Smooth Animations** - Transitions mượt mà, trải nghiệm tuyệt vời
- **Layout giống Google Calendar** - Giao diện quen thuộc, dễ sử dụng
- **Fully Responsive** - Hoàn hảo trên mobile, tablet và desktop
- **Mini Calendar** - Điều hướng ngày nhanh chóng với hover effects
- **Gradient Buttons** - Nút bấm đẹp mắt với gradient colors
- **Backdrop Blur** - Modal với hiệu ứng blur hiện đại

### 📅 Quản lý Tasks
- **Drag & Drop** - Kéo thả trên lưới lịch để tạo task nhanh
- **Tasks lặp lại** - Hiển thị tasks tự động mỗi ngày
- **Context Menu** - Click chuột phải để:
  - Đổi màu task nhanh
  - Chỉnh sửa
  - Xóa task
- **6 màu sắc** - Phân loại tasks theo màu
- **Thời gian linh hoạt** - Chọn giờ bắt đầu và kết thúc
- **Mô tả chi tiết** - Thêm ghi chú cho task

### 💾 Lưu trữ dữ liệu
- **Firebase Realtime Database** - Đồng bộ dữ liệu đa thiết bị
- **LocalStorage fallback** - Tự động dùng localStorage nếu không cấu hình Firebase

## Cài đặt

### 1. Clone hoặc download project
```bash
cd Calendar
```

### 2. Cấu hình Firebase (Tùy chọn)

#### Bước 1: Tạo Firebase Project
1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" hoặc "Thêm dự án"
3. Nhập tên project (ví dụ: "my-calendar-app")
4. Tạo project

#### Bước 2: Tạo Realtime Database
1. Trong Firebase Console, chọn project vừa tạo
2. Vào **Build** > **Realtime Database**
3. Click "Create Database"
4. Chọn location (chọn gần bạn nhất, ví dụ: asia-southeast1)
5. Chọn **"Start in test mode"** (cho phép đọc/ghi tự do - chỉ dùng cho dev)
6. Click "Enable"

#### Bước 3: Lấy Firebase Config
1. Vào **Project Settings** (⚙️ > Project settings)
2. Kéo xuống phần "Your apps"
3. Click icon Web (</>) để thêm web app
4. Nhập tên app, click "Register app"
5. Copy đoạn config code

#### Bước 4: Cập nhật script.js
Mở file [script.js](script.js), tìm dòng:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    databaseURL: "YOUR_DATABASE_URL",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

Thay thế bằng config của bạn:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXX",
    authDomain: "my-calendar-app.firebaseapp.com",
    databaseURL: "https://my-calendar-app-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "my-calendar-app",
    storageBucket: "my-calendar-app.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abc123def456"
};
```

### 3. Chạy ứng dụng

Mở file [index.html](index.html) bằng trình duyệt (Chrome, Firefox, Edge...)

**Lưu ý:** Nếu không cấu hình Firebase, app sẽ tự động sử dụng localStorage để lưu dữ liệu.

## Hướng dẫn sử dụng

### Tạo Task mới
1. **Cách 1:** Click nút "+ Tạo"
2. **Cách 2:** Click và kéo trên lưới lịch để chọn thời gian
3. Nhập thông tin task
4. Check "Lặp lại hàng ngày" nếu muốn task hiện mỗi ngày
5. Click "Lưu"

### Chỉnh sửa Task
1. **Cách 1:** Click vào task
2. **Cách 2:** Click chuột phải > Chỉnh sửa

### Đổi màu Task nhanh
1. Click chuột phải vào task
2. Chọn màu mới từ menu

### Xóa Task
1. **Cách 1:** Click vào task > Click "Xóa"
2. **Cách 2:** Click chuột phải > Xóa
3. **Cách 3:** Vào Cài đặt > Xóa từ danh sách

### Quản lý Tasks lặp lại
1. Click "⚙ Cài đặt" ở góc phải trên
2. Xem danh sách tất cả tasks lặp lại
3. Sửa hoặc xóa tasks

### Điều hướng
- **Hôm nay** - Quay về tuần hiện tại
- **‹ / ›** - Lùi/Tiến 1 tuần
- **Mini calendar** - Click vào ngày để xem tuần chứa ngày đó

## Cấu trúc Files

```
Calendar/
├── index.html          # Giao diện chính với Tailwind CSS
├── script.js           # Logic + Firebase (đã config sẵn)
└── README.md           # Tài liệu này
```

## Công nghệ

- **HTML5** - Cấu trúc semantic
- **Tailwind CSS** - Utility-first CSS framework cho styling hiện đại
- **Vanilla JavaScript** - Logic thuần, không framework
- **Firebase Realtime Database** - Đồng bộ dữ liệu realtime
- **LocalStorage API** - Backup khi offline
- **SVG Icons** - Icons vector sắc nét

## Tùy chỉnh màu sắc

Bạn có thể tùy chỉnh dark theme trong Tailwind config ở [index.html](index.html):

```javascript
tailwind.config = {
    theme: {
        extend: {
            colors: {
                dark: {
                    700: '#202124',  // Màu nền chính
                    600: '#292a2d',  // Màu nền sidebar/header
                    500: '#35363a',  // Màu nền buttons
                    // ...
                },
                accent: {
                    DEFAULT: '#8ab4f8',  // Màu accent (xanh)
                    hover: '#aecbfa',    // Màu khi hover
                }
            }
        }
    }
}
```

## Bảo mật Firebase

⚠️ **Quan trọng:** Test mode cho phép mọi người đọc/ghi database!

Để bảo mật, cập nhật Firebase Rules:
1. Vào Firebase Console > Realtime Database > Rules
2. Thay đổi rules:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

3. Thêm Firebase Authentication vào app

## Troubleshooting

### Firebase không hoạt động?
- Kiểm tra Console (F12) xem có lỗi
- Đảm bảo đã enable Realtime Database
- Kiểm tra databaseURL có đúng region không
- App sẽ tự động fallback sang localStorage

### Tasks không lưu?
- Kiểm tra Console logs
- Xóa cache trình duyệt (Ctrl + Shift + Delete)
- Thử chế độ ẩn danh

### Giao diện bị lỗi?
- Hard refresh (Ctrl + Shift + R)
- Xóa cache
- Kiểm tra file CSS đã load chưa

## License

MIT License - Sử dụng tự do cho mục đích cá nhân

## Liên hệ

Nếu có vấn đề hoặc câu hỏi, tạo issue hoặc liên hệ qua GitHub.

---

**Enjoy your calendar! 📅✨**
