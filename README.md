# KTX Demo - Hệ thống Quản lý Ký túc xá

Repo demo cho đồ án Phân tích - Thiết kế Hệ thống: Quản lý Ký túc xá. Phạm vi hiện thực đúng 3 use case và đăng nhập:

- UC001: Sinh viên đăng ký ký túc xá.
- UC002: Quản lý duyệt đơn và xếp phòng.
- UC005: Quản lý lập hóa đơn, sinh viên thanh toán qua cổng mô phỏng.

## Kiến trúc

Backend dùng Express, MySQL raw SQL và kiến trúc phân tầng:

```mermaid
flowchart LR
  Client[React Vite] --> Routes[Express routes]
  Routes --> Controllers[controllers]
  Controllers --> Services[services]
  Services --> Repositories[repositories]
  Services --> UOW[UnitOfWork]
  UOW --> Repositories
  Repositories --> MySQL[(MySQL 8)]
```

Các transaction quan trọng của UC002 và UC005 đi qua `UnitOfWork` để commit/rollback nguyên tử.

## Tài khoản mẫu

Tất cả tài khoản seed có mật khẩu `123456`.

| Vai trò   | Tài khoản  | Ghi chú                         |
| --------- | ---------- | ------------------------------- |
| Sinh viên | `20230001` | đăng ký, thanh toán bình thường |
| Sinh viên | `20230002` | dữ liệu demo bổ sung            |
| Sinh viên | `20230003` | `noKyLuat = TRUE`, demo lỗi 403 |
| Sinh viên | `20230004` | dữ liệu demo bổ sung            |
| Quản lý   | `QL01`     | duyệt đơn, lập hóa đơn          |
| Quản lý   | `QL02`     | quản lý bổ sung                 |

## Hướng dẫn chạy

```bash
# 1) CSDL
docker compose up -d

# 2) Backend
cd server
cp .env.example .env
npm install
npm run migrate
npm run seed
npm run dev

# 3) Frontend
cd ../client
npm install
npm run dev
```

- Backend: http://localhost:4000
- Frontend: http://localhost:5173
- MySQL: `localhost:3307`, user `root`, password `root`, database `quanly_ktx`

## Kiểm thử

```bash
cd server
npm test
```

Bộ test dùng Jest + Supertest, bao phủ:

- UC001: đăng ký thành công, sinh viên kỷ luật, phòng đầy, ngoài hạn đăng ký.
- UC002: xếp phòng thành công và rollback khi phòng đầy.
- UC005: tính tổng tiền, callback thành công idempotent, chữ ký sai.

## API chính

### Auth

- `POST /api/auth/login`
    - Body: `{ "taiKhoan": "20230001", "matKhau": "123456" }`
    - Response: `{ token, role, hoTen, id }`

### UC001 - Sinh viên

- `GET /api/phong/trong?khuNha=&loaiPhong=`
- `POST /api/dang-ky`
    - Body: `{ "maPhong": "A101", "nguyenVong": "Gần khu tự học" }`
- `GET /api/dang-ky/cua-toi`

### UC002 - Quản lý

- `GET /api/don-dang-ky?trangThai=CHO_DUYET`
- `GET /api/don-dang-ky/:maDon`
- `POST /api/xep-phong`
    - Body: `{ "maDon": 1, "maPhong": "A101" }`

### UC005 - Hóa đơn và thanh toán

- `POST /api/hoa-don` cho quản lý lập hóa đơn.
- `GET /api/hoa-don/chua-thanh-toan` cho sinh viên xem hóa đơn cần thanh toán.
- `POST /api/thanh-toan/:maHD` cho sinh viên khởi tạo thanh toán.
- `POST /api/thanh-toan/callback` public, dùng bởi cổng mô phỏng.

## Kịch bản demo

1. Đăng nhập sinh viên `20230001 / 123456`.
2. Vào `Đăng ký`, chọn phòng còn trống như `A101`, bấm `Đăng ký`.
3. Vào `Đơn của tôi`, kiểm tra đơn ở trạng thái `CHO_DUYET`.
4. Đăng xuất, đăng nhập quản lý `QL01 / 123456`.
5. Vào `Duyệt đơn`, mở chi tiết đơn, nhập phòng cần xếp, bấm `Xếp phòng`.
6. Vào `Lập hóa đơn`, giữ dữ liệu mẫu hoặc nhập chỉ số mới, bấm `Lập hóa đơn`.
7. Đăng xuất, đăng nhập lại sinh viên `20230001`.
8. Vào `Hóa đơn`, bấm `Thanh toán` để mở trang cổng mô phỏng.
9. Bấm `Thanh toán thành công`; callback cập nhật hóa đơn sang `DA_TT`.

## Luồng ngoại lệ nên demo

- Đăng nhập sinh viên `20230003` rồi đăng ký phòng: nhận `403 Sinh viên đang bị treo do vi phạm kỷ luật`.
- Sinh viên đăng ký phòng `A102` đã đầy: nhận `409 Đã hết chỗ ở, vui lòng chọn phòng khác`.
- Gọi callback với chữ ký sai: nhận `400 Chữ ký thanh toán không hợp lệ`.

## Ghi chú

Cổng thanh toán trong repo là mô phỏng, không kết nối VNPay, Momo hay ngân hàng thật. `paymentGateway.js` sinh mã giao dịch và chữ ký HMAC-SHA256 để trang `/mock-pay` gọi callback như một cổng thanh toán ngoài.
