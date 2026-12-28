# 🐾 Creamie Mâm Cơm Mỗi Ngày — Bếp Mèo Cozy (Web & Mobile)

Ứng dụng gợi ý **mâm cơm gia đình Việt mỗi ngày**, tính tự động chi phí & calo theo số người, tùy chỉnh đa chế độ ăn (*Eat Clean, Ăn chay, Ít muối, Ít đường, Dễ tiêu*), kho công thức nấu ăn và danh sách đi chợ thông minh — mang phong cách đồ họa **game mèo Cozy** ấm áp.

## ✨ Tính năng nổi bật

1. **Mâm cơm gỗ tương tác (`Hôm nay`)**:
   - Hiệu ứng từng đĩa món ăn và chén cơm nóng hổi bày lên mâm gỗ tròn khi chuyển ngày (`<` / `>`) hoặc đổi **Bữa trưa / Bữa tối**.
   - Bấm trực tiếp vào món trên mâm để xem công thức hoặc đổi món lẻ / đổi cả mâm.
   - Tự động tính chi phí từng món, chi phí mỗi người, tổng calo mỗi bữa & cả ngày 2 bữa theo số lượng người ăn (`1 – 12 người`).
2. **Tùy chỉnh khẩu phần & sức khỏe thông minh**:
   - Chọn kết hợp nhiều chế độ ăn cùng lúc: **Bình thường**, **Eat clean / giảm cân**, **Ăn chay**, **Ít muối (huyết áp)**, **Ít đường (tiểu đường)**, **Dễ tiêu (mới ốm)** kèm lưu ý dinh dưỡng chi tiết và tự động gợi ý món / gạo lứt phù hợp.
   - Tùy chọn thói quen nấu (**Trưa nấu dư, tối ăn tiếp** hoặc **Mỗi bữa nấu riêng**), lượng rau kèm và loại gạo.
3. **Bếp trưởng mèo Creamie Cozy**:
   - Thưởng cá khô (`Ban thưởng`) cho mèo Creamie để nhận lời chúc dễ thương và mở khóa bộ sưu tập **khăn trải bàn caro Cozy** (*Dâu Kem, Matcha Mèo, Nắng Mật Ong*).
4. **Thực đơn 7 ngày (`Thực đơn`) & Kho công thức (`Công thức`)**:
   - Lên lịch mâm cơm cả tuần, xoay thực đơn tự động và tìm kiếm nhanh hơn 25+ món chính, canh, món giữa, rau kèm và các loại lẩu gia đình.
5. **Đi chợ theo quầy & Giỏ bếp (`Đi chợ` & `Giỏ`)**:
   - Tự động cộng gộp định lượng nguyên liệu cả ngày hoặc cả tuần phân theo từng quầy chợ, tích chọn khi mua và sao chép gửi nhanh qua Zalo/Messenger.

---

## 🚀 Chạy trên nền tảng Web

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`. Trên máy tính có sẵn nút chuyển đổi nhanh giữa **🖥️ Giao diện Web** (dashboard rộng 2 cột) và **📱 Khung Mobile** (mô phỏng màn hình điện thoại).

## 📱 Build cho Mobile (Android / iOS Capacitor & PWA)

Dự án đã tích hợp sẵn **Capacitor 7** (`android/` & `ios/`) cùng **PWA (`manifest.webmanifest`)**:

```bash
# Build bản mới nhất và đồng bộ sang Android & iOS
npm run mobile:sync

# Mở dự án trên Android Studio để chạy máy ảo / xuất file APK
npm run mobile:android

# Mở dự án trên Xcode (macOS) để chạy iOS
npm run mobile:ios
```
