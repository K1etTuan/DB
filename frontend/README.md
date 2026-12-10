# ShopeeDB frontend

Giao diện quản lý sản phẩm/phân loại, báo cáo doanh thu theo cửa hàng và gợi ý nhập thêm hàng, kết nối tới backend Express tại `http://localhost:3000/api`.

## Cách chạy

1. Khởi động backend trong thư mục `backend/` (xem `backend/README.md` để cấu hình `.env` kết nối MySQL `ShopeeDB`):

```powershell
cd ..\backend
npm.cmd run dev
```

2. Mở một terminal khác tại thư mục `frontend/` và chạy static server (thêm `--bind 127.0.0.1` để tránh Python in URL `http://[::]:5173/` gây lỗi `ERR_ADDRESS_INVALID` trên Windows):

```powershell
cd ..\frontend
python -m http.server 5173 --bind 127.0.0.1
```

3. Truy cập `http://127.0.0.1:5173` (hoặc truy cập trực tiếp `http://127.0.0.1:3000` nếu chỉ chạy backend). Có thể đổi URL backend bằng biến `window.SHOPEEDB_API_URL` trước khi load `app.js`.

## Các API đang sử dụng

- `GET /api/health` — kiểm tra kết nối backend và MySQL.
- `GET /api/reference-data` — lấy danh mục (`CATEGORY`) và cửa hàng (`STORE`).
- `GET /api/products?keyword=&category_id=&store_id=&status=&min_price=&max_price=` — gọi `sp_TimKiemSanPham`.
- `POST /api/products` — gọi `sp_ThemSanPham` kèm tạo `VARIANT` đầu tiên trong transaction.
- `PUT /api/products/:productId` — gọi `sp_CapNhatSanPham` kèm cập nhật `VARIANT`.
- `DELETE /api/products/:productId` — gọi `sp_XoaSanPham` (chỉ xóa được khi sản phẩm không còn phân loại/hình ảnh).
- `DELETE /api/variants/:variantId` — xóa riêng một phân loại.
- `GET /api/reports/store-revenue?from_date=&to_date=&seller_type=&min_revenue=` — gọi `sp_ThongKeDoanhThuCuaHang`.
- `GET /api/variants/:variantId/restock-suggestion?days=` — gọi `fn_suggest_restock`.
