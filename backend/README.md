# ShopeeDB Backend

REST API sử dụng **Node.js**, **Express** và **`mysql2`**, kết nối tới cơ sở dữ liệu **MySQL (`ShopeeDB`)** và gọi trực tiếp các stored procedure, function, trigger của dự án. Backend đồng thời phục vụ tĩnh thư mục `frontend/` tại cổng `3000` để có thể chạy toàn bộ ứng dụng chỉ bằng một lệnh.

---

## 1. Yêu cầu môi trường

- **Node.js**: phiên bản **18+** (khuyến nghị Node 20+ / 24+).
- **MySQL Server**: phiên bản **8.0.16+** đang chạy trên máy.
- *(Tùy chọn)* **Python 3** nếu muốn chạy static server riêng cho `frontend/` ở cổng `5173`.

---

## 2. Cài đặt & chạy thử

### Bước 1: Tạo cơ sở dữ liệu `ShopeeDB`

Làm theo hướng dẫn trong [README gốc](../README.md) để chạy `database/main.sql` trong MySQL:

```sql
SOURCE main.sql;
```

> **Lưu ý quan trọng:** `database/main.sql` chỉ tạo bảng, ràng buộc, trigger, stored procedure và function — **chưa có dữ liệu mẫu**.  
> Nếu mới chạy `main.sql`, các bảng `CATEGORY`, `STORE`, `PRODUCT`, `VARIANT` sẽ trống. Bạn cần nạp dữ liệu vào `ShopeeDB` (ví dụ copy các câu lệnh `INSERT` từ nhóm `ACCOUNT` đến hết `REVIEW` trong `tests/2.3_test.sql`) để có dữ liệu hiển thị trên web.

### Bước 2: Cài đặt thư viện backend

Mở PowerShell tại thư mục `backend/`:

```powershell
cd backend
npm install
```

> **Lưu ý trên Windows PowerShell:** Nếu gặp lỗi `npm.ps1 cannot be loaded because running scripts is disabled`, hãy thay `npm` bằng **`npm.cmd`** (ví dụ: `npm.cmd install`, `npm.cmd run dev`, `npm.cmd test`).

### Bước 3: Cấu hình biến môi trường (`.env`)

Tạo file `.env` từ `.env.example`:

```powershell
Copy-Item .env.example .env
```

Mở `backend/.env` và điền đúng thông tin MySQL trên máy của bạn (không commit file `.env` lên Git):

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=mat_khau_mysql_cua_ban
DB_NAME=ShopeeDB
```

### Bước 4: Khởi động server

```powershell
npm run dev
```
*(Hoặc `npm start` nếu không cần auto-reload khi sửa code.)*

Khi terminal hiện:
```text
ShopeeDB backend listening on http://localhost:3000
```

Bạn có thể mở trình duyệt theo **1 trong 2 cách**:
- **Cách 1 (Khuyến nghị — chỉ chạy 1 terminal):** Mở thẳng `http://127.0.0.1:3000` (backend tự phục vụ luôn giao diện `frontend/`).
- **Cách 2 (Tách riêng frontend):** Mở thêm terminal tại `frontend/` và chạy:
  ```powershell
  cd frontend
  python -m http.server 5173 --bind 127.0.0.1
  ```
  Sau đó mở `http://127.0.0.1:5173` (tránh mở `http://[::]:5173/` vì Windows chặn địa chỉ `::` với lỗi `ERR_ADDRESS_INVALID`).

---

## 3. Cách kiểm tra dự án

### 3.1. Chạy Unit Test của backend (không cần MySQL đang bật)

```powershell
cd backend
npm test
```

Bộ test trong `tests/api.test.js` dùng `node:test` với MySQL pool được mock để kiểm tra nhanh:
- Ánh xạ lỗi MySQL (`SQLSTATE '45000'`, trùng `SKU`, khóa ngoại) sang HTTP status (`400`, `404`, `409`).
- Validation tham số đầu vào (ngày `YYYY-MM-DD`, số ngày `days`, giá/tồn kho).
- Transaction rollback khi `POST /api/products` gặp lỗi ở bước chèn `VARIANT`.
- Cấu hình CORS cho static module và `127.0.0.1`.

### 3.2. Kiểm tra kết nối API & MySQL thật

Sau khi chạy `npm run dev`, kiểm tra nhanh trong PowerShell:

```powershell
# 1. Kiểm tra kết nối backend + MySQL
Invoke-RestMethod http://127.0.0.1:3000/api/health

# 2. Kiểm tra danh mục & cửa hàng
Invoke-RestMethod http://127.0.0.1:3000/api/reference-data

# 3. Kiểm tra tìm kiếm sản phẩm (sp_TimKiemSanPham)
Invoke-RestMethod "http://127.0.0.1:3000/api/products?keyword="

# 4. Kiểm tra thống kê doanh thu (sp_ThongKeDoanhThuCuaHang)
Invoke-RestMethod "http://127.0.0.1:3000/api/reports/store-revenue?from_date=2025-01-01&to_date=2026-12-31"

# 5. Kiểm tra gợi ý nhập hàng (fn_suggest_restock) - thay V01 bằng variant_id có trong DB
Invoke-RestMethod "http://127.0.0.1:3000/api/variants/V01/restock-suggestion?days=14"
```

### 3.3. Kiểm tra trên giao diện web (`http://127.0.0.1:3000`)

1. **Trạng thái kết nối:** Topbar hiển thị **Đã kết nối MySQL** (chấm xanh) và sidebar hiển thị **LIVE API**.
2. **Danh sách & tìm kiếm (`sp_TimKiemSanPham`):** Thử gõ từ khóa tên sản phẩm/SKU, lọc theo danh mục, cửa hàng, trạng thái, khoảng giá.
3. **Thêm / Sửa (`sp_ThemSanPham`, `sp_CapNhatSanPham`):** Bấm **Thêm sản phẩm** hoặc nút sửa (`✎`) trên một dòng; thử nhập trùng mã SKU để kiểm tra thông báo lỗi `409` từ DB.
4. **Xóa phân loại & Xóa sản phẩm (`sp_XoaSanPham`):**
   - Bấm `⌫` (Xóa sản phẩm) khi sản phẩm vẫn còn phân loại → API trả `409` với thông báo quy tắc của `sp_XoaSanPham`.
   - Bấm `✕` (Xóa phân loại) để xóa phân loại trước (nếu phân loại chưa nằm trong đơn hàng/giỏ hàng), sau đó xóa sản phẩm sẽ thành công.
5. **Gợi ý nhập hàng & Báo cáo:** Thử tính gợi ý nhập thêm hàng (`fn_suggest_restock`) và chuyển sang tab **Báo cáo** để lọc doanh thu theo khoảng ngày, loại người bán, doanh thu tối thiểu và xuất CSV.

### 3.4. Kiểm tra các script SQL gốc

Các test case cấp CSDL nằm trong thư mục `tests/`:
- `tests/1.1_test.sql` — Kiểm tra schema và ràng buộc ngữ nghĩa.
- `tests/2.1_product_crud_test.sql` — Kiểm tra 3 procedure CRUD sản phẩm.
- `tests/2.2_test_triggers.sql` — Kiểm tra trigger nghiệp vụ đơn hàng, tồn kho, tổng tiền.
- `tests/2.3_test.sql` — Kiểm tra `sp_TimKiemSanPham` và `sp_ThongKeDoanhThuCuaHang`.
- `tests/2.4_test.sql` — Kiểm tra `fn_total_purchased_quantity` và `fn_suggest_restock`.

---

## 4. Danh sách API Endpoints

Tất cả lỗi trả về theo format JSON thống nhất:

```json
{
  "error": {
    "code": "DB_BUSINESS_RULE",
    "message": "Thông báo lỗi tiếng Việt"
  },
  "message": "Thông báo lỗi tiếng Việt"
}
```

| Method & Path | Đối tượng DB sử dụng | Mô tả |
| :--- | :--- | :--- |
| `GET /api/health` | `SELECT 1` | Kiểm tra server & kết nối MySQL |
| `GET /api/reference-data` | `CATEGORY`, `STORE`, `SELLER` | Lấy danh sách danh mục & cửa hàng (`?include_inactive=true` để lấy cả store chưa Active) |
| `GET /api/products` | `sp_TimKiemSanPham` | Tìm kiếm/lọc phân loại theo `keyword`, `category_id`, `store_id`, `status`, `min_price`, `max_price` |
| `GET /api/products/:productId` | `PRODUCT`, `VARIANT` | Xem chi tiết 1 sản phẩm kèm các phân loại |
| `POST /api/products` | `sp_ThemSanPham` + `INSERT VARIANT` | Tạo sản phẩm và phân loại đầu tiên trong 1 transaction |
| `PUT /api/products/:productId` | `sp_CapNhatSanPham` + `UPDATE VARIANT` | Cập nhật sản phẩm và phân loại trong 1 transaction (tự giữ `description` cũ nếu không gửi) |
| `DELETE /api/products/:productId` | `sp_XoaSanPham` | Xóa sản phẩm (bị chặn `409` nếu còn `VARIANT` hoặc `PRODUCT_IMAGE`) |
| `POST /api/products/:productId/variants` | `INSERT VARIANT` | Thêm phân loại mới cho sản phẩm đã có |
| `PUT /api/variants/:variantId` | `UPDATE VARIANT` | Cập nhật riêng 1 phân loại |
| `DELETE /api/variants/:variantId` | `DELETE VARIANT` | Xóa riêng 1 phân loại (`409` nếu đã nằm trong `ORDER_LINE` / `CART_ITEM`) |
| `GET /api/reports/store-revenue` | `sp_ThongKeDoanhThuCuaHang` | Thống kê doanh thu cửa hàng theo `from_date`, `to_date`, `seller_type`, `min_revenue` |
| `GET /api/variants/:variantId/restock-suggestion` | `fn_suggest_restock` | Gợi ý số lượng cần nhập thêm cho `days` ngày tới (`?days=14`) |
| `GET /api/buyers/:buyerId/purchased-quantity` | `fn_total_purchased_quantity` | Tổng số sản phẩm người mua đã mua (đơn `Delivered`) |

---

## 5. Lỗi thường gặp khi cài đặt

| Triệu chứng | Nguyên nhân & Cách xử lý |
| :--- | :--- |
| `npm.ps1 cannot be loaded` trên PowerShell | Máy chặn chạy script `.ps1`; dùng `npm.cmd install`, `npm.cmd run dev`, `npm.cmd test`. |
| Web báo `503` / `Không thể kết nối tới MySQL (ShopeeDB)` | Kiểm tra dịch vụ MySQL đang chạy, kiểm tra `DB_USER` / `DB_PASSWORD` trong `backend/.env`, và chắc chắn đã chạy `database/main.sql` để tạo `ShopeeDB`. |
| Web báo `503` / `Thiếu stored procedure/function trong ShopeeDB` | Database `ShopeeDB` mới có bảng mà chưa có procedure/function (`2.1`, `2.3`, `2.4`). Hãy `cd` vào đúng thư mục `database/` rồi chạy `SOURCE main.sql;` trong `mysql` CLI. |
| Web hiện **Đã kết nối MySQL** nhưng bảng sản phẩm trống | `database/main.sql` chưa có dữ liệu mẫu. Hãy nạp dữ liệu vào `ShopeeDB` (có thể dùng phần `INSERT` trong `tests/2.3_test.sql`) hoặc bấm **Thêm sản phẩm** sau khi đã có `CATEGORY` và `STORE`. |
| Trình duyệt báo `ERR_ADDRESS_INVALID` ở `http://[::]:5173/` | Không mở địa chỉ `[::]`. Hãy mở `http://127.0.0.1:3000` hoặc chạy Python với `--bind 127.0.0.1` và mở `http://127.0.0.1:5173`. |
