-- #####################################################################
-- PHẦN A. Minh họa mối liên hệ giữa 2.1 (CRUD bảng PRODUCT) và 2.3
--         (sp_TimKiemSanPham đọc dữ liệu của chính bảng PRODUCT)
--         Mỗi thao tác 2.1 đều phản ánh ngay trong kết quả thủ tục 2.3.
-- #####################################################################

-- A1. Trước khi thêm: tìm 'Áo sơ mi'
-- Kỳ vọng: 0 dòng.
CALL sp_TimKiemSanPham('Áo sơ mi', NULL, NULL, NULL, NULL, NULL);

-- A2. Thêm sản phẩm bằng thủ tục 2.1, thêm 1 biến thể để sản phẩm hiện trong kết quả
-- (thủ tục 2.3 JOIN với VARIANT nên sản phẩm chưa có biến thể sẽ chưa hiển thị)
CALL sp_ThemSanPham('P11', 'Áo sơ mi trắng', 'Áo sơ mi công sở', 'Active', 'ST01', 'CAT01');
INSERT INTO VARIANT (variant_id, sku_code, color, size, unit_price, stock, status, product_id)
VALUES ('V16', 'SHIRT-WHT-M', 'Trắng', 'M', 300000, 20, 'Active', 'P11');

-- A3. Tìm lại
-- Kỳ vọng: 1 dòng P11 / V16, status Active, giá 300.000.
CALL sp_TimKiemSanPham('Áo sơ mi', NULL, NULL, NULL, NULL, NULL);

-- A4. Cập nhật bằng thủ tục 2.1 (đổi sang Inactive), rồi tìm theo trạng thái
CALL sp_CapNhatSanPham('P11', 'Áo sơ mi trắng tay dài', 'Đã cập nhật', 'Inactive', 'ST01', 'CAT01');
-- Kỳ vọng: 0 dòng (đã Inactive nên không còn trong danh sách Active).
CALL sp_TimKiemSanPham('Áo sơ mi', NULL, NULL, 'Active', NULL, NULL);
-- Kỳ vọng: 1 dòng P11 với tên mới 'Áo sơ mi trắng tay dài'.
CALL sp_TimKiemSanPham('Áo sơ mi', NULL, NULL, 'Inactive', NULL, NULL);

-- A5. Thử xóa bằng thủ tục 2.1 khi đã có biến thể
-- Kỳ vọng lỗi: Không thể xóa sản phẩm vì đã có phân loại liên kết; hãy chuyển trạng thái sản phẩm sang Inactive.
CALL sp_XoaSanPham('P11');

-- A6. Xóa biến thể, xóa sản phẩm, tìm lại
DELETE FROM VARIANT WHERE variant_id = 'V16';
CALL sp_XoaSanPham('P11');
-- Kỳ vọng: 0 dòng.
CALL sp_TimKiemSanPham('Áo sơ mi', NULL, NULL, NULL, NULL, NULL);


-- #####################################################################
-- PHẦN B. sp_TimKiemSanPham   (tham số: từ khóa, mã danh mục, mã cửa hàng,
--                              trạng thái, giá min, giá max)
-- #####################################################################

-- B1. Không lọc
-- Kỳ vọng: 15 dòng (mỗi dòng 1 biến thể).
CALL sp_TimKiemSanPham(NULL, NULL, NULL, NULL, NULL, NULL);

-- B2. Từ khóa có dấu 'áo' + trạng thái Active
-- Kỳ vọng: 3 dòng V01, V02, V03 (áo thun). Không có "Bộ dao" vì phân biệt dấu.
CALL sp_TimKiemSanPham('áo', NULL, NULL, 'Active', NULL, NULL);

-- B3. Từ khóa 'áo' không lọc trạng thái
-- Kỳ vọng: 4 dòng V14 (Áo khoác gió, Inactive) và V01, V02, V03.
CALL sp_TimKiemSanPham('áo', NULL, NULL, NULL, NULL, NULL);

-- B4. Từ khóa không dấu 'ao'
-- Kỳ vọng: 1 dòng V11 (Bộ dao nhà bếp); không khớp 'áo'.
CALL sp_TimKiemSanPham('ao', NULL, NULL, NULL, NULL, NULL);

-- B5. Từ khóa trùng mã SKU: 'BOOK'
-- Kỳ vọng: 2 dòng V12, V13.
CALL sp_TimKiemSanPham('BOOK', NULL, NULL, NULL, NULL, NULL);

-- B6. Từ khóa viết thường/hoa không ảnh hưởng: 'TAI NGHE'
-- Kỳ vọng: 1 dòng V08.
CALL sp_TimKiemSanPham('TAI NGHE', NULL, NULL, NULL, NULL, NULL);

-- B7. Khoảng giá 100.000 - 500.000
-- Kỳ vọng: 11 dòng V14, V01, V02, V03, V11, V04, V05, V09, V15, V13, V08.
CALL sp_TimKiemSanPham(NULL, NULL, NULL, NULL, 100000, 500000);

-- B8. Chỉ giá tối thiểu 5.000.000
-- Kỳ vọng: 2 dòng V06, V07 (Galaxy A55).
CALL sp_TimKiemSanPham(NULL, NULL, NULL, NULL, 5000000, NULL);

-- B9. Theo cửa hàng ST03
-- Kỳ vọng: 3 dòng V09, V15 (sạc) và V10 (nồi chiên).
CALL sp_TimKiemSanPham(NULL, NULL, 'ST03', NULL, NULL, NULL);

-- B10. Theo danh mục CAT01 + cửa hàng ST01 + Active
-- Kỳ vọng: 2 dòng V04, V05 (quần jean). Áo thun thuộc CAT05; áo khoác gió Inactive.
CALL sp_TimKiemSanPham(NULL, 'CAT01', 'ST01', 'Active', NULL, NULL);

-- B11. Theo trạng thái Inactive
-- Kỳ vọng: 1 dòng V14.
CALL sp_TimKiemSanPham(NULL, NULL, NULL, 'Inactive', NULL, NULL);

-- B12. Kết hợp nhiều điều kiện nhưng không có kết quả
-- Kỳ vọng: 0 dòng (Galaxy không có giá dưới 1.000.000).
CALL sp_TimKiemSanPham('Galaxy', NULL, NULL, NULL, NULL, 1000000);

-- B13. Trạng thái không hợp lệ
-- Kỳ vọng lỗi: Trạng thái sản phẩm không hợp lệ: chỉ nhận Active hoặc Inactive.
CALL sp_TimKiemSanPham(NULL, NULL, NULL, 'Deleted', NULL, NULL);

-- B14. Giá âm
-- Kỳ vọng lỗi: Giá tối thiểu không được là số âm.
CALL sp_TimKiemSanPham(NULL, NULL, NULL, NULL, -1, NULL);

-- B15. Giá tối đa âm
-- Kỳ vọng lỗi: Giá tối đa không được là số âm.
CALL sp_TimKiemSanPham(NULL, NULL, NULL, NULL, NULL, -5);

-- B16. Giá min > max
-- Kỳ vọng lỗi: Giá tối thiểu không được lớn hơn giá tối đa.
CALL sp_TimKiemSanPham(NULL, NULL, NULL, NULL, 500000, 100000);

-- B17. Danh mục không tồn tại
-- Kỳ vọng lỗi: Mã danh mục không tồn tại.
CALL sp_TimKiemSanPham(NULL, 'CAT99', NULL, NULL, NULL, NULL);

-- B18. Cửa hàng không tồn tại
-- Kỳ vọng lỗi: Mã cửa hàng không tồn tại.
CALL sp_TimKiemSanPham(NULL, NULL, 'ST99', NULL, NULL, NULL);


-- #####################################################################
-- PHẦN C. sp_ThongKeDoanhThuCuaHang   (tham số: từ ngày, đến ngày,
--                                      loại người bán, doanh thu tối thiểu)
-- #####################################################################

-- C1. Cả năm 2025, tất cả cửa hàng
-- Kỳ vọng: 4 dòng ST02 (8.850.000), ST03 (2.190.000), ST01 (1.265.000), ST05 (300.000).
-- ST04 không có vì đơn O06 mới ở trạng thái Shipping.
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', NULL, NULL);

-- C2. Chỉ cửa hàng Business
-- Kỳ vọng: 3 dòng ST02, ST03, ST01.
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', 'Business', NULL);

-- C3. Chỉ cửa hàng Individual
-- Kỳ vọng: 1 dòng ST05 (300.000).
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', 'Individual', NULL);

-- C4. HAVING: doanh thu tối thiểu 1.000.000
-- Kỳ vọng: 3 dòng ST02, ST03, ST01.
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', NULL, 1000000);

-- C5. HAVING: doanh thu tối thiểu 5.000.000
-- Kỳ vọng: 1 dòng ST02.
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', NULL, 5000000);

-- C6. HAVING: doanh thu tối thiểu 10.000.000
-- Kỳ vọng: 0 dòng.
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', NULL, 10000000);

-- C7. Nửa đầu năm 2025
-- Kỳ vọng: 2 dòng ST02 (8.850.000, đơn O03) và ST01 (1.265.000, 2 đơn).
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-06-30', NULL, NULL);

-- C8. Năm 2026
-- Kỳ vọng: 1 dòng ST01: 1 đơn, 3 sản phẩm, doanh thu 360.000.
CALL sp_ThongKeDoanhThuCuaHang('2026-01-01', '2026-12-31', NULL, NULL);

-- C9. Kiểm tra ngày kết thúc được tính trọn ngày (O01 đặt lúc 10:15 ngày 2025-03-10)
-- Kỳ vọng: 1 dòng ST01: 1 đơn, 3 sản phẩm, doanh thu 690.000.
CALL sp_ThongKeDoanhThuCuaHang('2025-03-10', '2025-03-10', NULL, NULL);

-- C10. Khoảng thời gian không có đơn
-- Kỳ vọng: 0 dòng.
CALL sp_ThongKeDoanhThuCuaHang('2024-01-01', '2024-12-31', NULL, NULL);

-- C11. Thiếu ngày
-- Kỳ vọng lỗi: Phải nhập đầy đủ từ ngày và đến ngày.
CALL sp_ThongKeDoanhThuCuaHang(NULL, '2025-12-31', NULL, NULL);

-- C12. Từ ngày > đến ngày
-- Kỳ vọng lỗi: Từ ngày không được lớn hơn đến ngày.
CALL sp_ThongKeDoanhThuCuaHang('2025-12-31', '2025-01-01', NULL, NULL);

-- C13. Loại người bán không hợp lệ
-- Kỳ vọng lỗi: Loại người bán không hợp lệ: chỉ nhận Individual hoặc Business.
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', 'Company', NULL);

-- C14. Doanh thu tối thiểu âm
-- Kỳ vọng lỗi: Doanh thu tối thiểu không được là số âm.
CALL sp_ThongKeDoanhThuCuaHang('2025-01-01', '2025-12-31', NULL, -1);
