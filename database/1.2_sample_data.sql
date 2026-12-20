USE ShopeeDB;

-- =====================================================================
-- MỤC 1.2: TẠO DỮ LIỆU MẪU CÓ Ý NGHĨA CHO TẤT CẢ 19 BẢNG (MỖI BẢNG >= 5 HÀNG)
-- Tương thích đầy đủ với 1.2schema.sql, 1.1Semantic_constraints_trigger.sql,
-- 2.2/2.2_triggers.sql, 2.3_procedures.sql và 2.4.sql
-- (Dùng tiền tố ACC, CAT, ST, PRD, VAR... không trùng tiền tố T_ của test 2.2)
-- =====================================================================

-- 1. ACCOUNT (18 hàng: 5 Admin, 6 Seller, 7 Buyer)
INSERT INTO ACCOUNT (account_id, username, password, name, birth_date, email, status) VALUES
('ACC01', 'admin_minh',   'adm@2026', 'Trần Nhật Minh',    '1990-02-14', 'minh.admin@shopee.vn',   'Active'),
('ACC02', 'admin_linh',   'adm@2026', 'Nguyễn Thùy Linh',  '1992-07-21', 'linh.admin@shopee.vn',   'Active'),
('ACC03', 'admin_khoa',   'adm@2026', 'Lê Đăng Khoa',      '1991-11-03', 'khoa.admin@shopee.vn',   'Active'),
('ACC04', 'admin_vy',     'adm@2026', 'Phạm Tường Vy',     '1994-04-18', 'vy.admin@shopee.vn',     'Active'),
('ACC05', 'admin_hung',   'adm@2026', 'Võ Quốc Hùng',      '1989-09-09', 'hung.admin@shopee.vn',   'Active'),
('ACC06', 'seller_tiki1', 'sel@2026', 'Nguyễn Hoàng Nam',  '1988-03-12', 'nam.tech@shop.vn',       'Active'),
('ACC07', 'seller_moda',  'sel@2026', 'Trần Bảo Ngọc',     '1993-06-25', 'ngoc.fashion@shop.vn',   'Active'),
('ACC08', 'seller_home',  'sel@2026', 'Đặng Văn Phúc',     '1990-08-30', 'phuc.giadung@shop.vn',   'Active'),
('ACC09', 'seller_audio', 'sel@2026', 'Bùi Thanh Tùng',    '1995-01-17', 'tung.audio@shop.vn',     'Active'),
('ACC10', 'seller_book',  'sel@2026', 'Hoàng Mai Phương',  '1996-12-05', 'phuong.books@shop.vn',   'Active'),
('ACC11', 'seller_new',   'sel@2026', 'Lý Gia Bảo',        '1997-05-22', 'bao.newstore@shop.vn',   'Active'),
('ACC12', 'buyer_an',     'buy@2026', 'Nguyễn Văn An',     '2001-01-15', 'an.nguyen@gmail.com',    'Active'),
('ACC13', 'buyer_binh',   'buy@2026', 'Trần Thị Bình',     '2000-05-19', 'binh.tran@gmail.com',    'Active'),
('ACC14', 'buyer_cuong',  'buy@2026', 'Lê Minh Cường',     '1999-09-28', 'cuong.le@gmail.com',     'Active'),
('ACC15', 'buyer_dung',   'buy@2026', 'Phạm Thị Mỹ Dung',  '2002-11-11', 'dung.pham@gmail.com',    'Active'),
('ACC16', 'buyer_huy',    'buy@2026', 'Huỳnh Gia Huy',     '2003-03-04', 'huy.huynh@gmail.com',    'Active'),
('ACC17', 'buyer_trang',  'buy@2026', 'Đỗ Thu Trang',      '2001-07-16', 'trang.do@gmail.com',     'Active'),
('ACC18', 'buyer_khanh',  'buy@2026', 'Vũ Duy Khánh',      '1998-10-20', 'khanh.vu@gmail.com',     'Inactive');

-- 2. ADMIN (5 hàng)
INSERT INTO ADMIN (account_id, admin_role) VALUES
('ACC01', 'SuperAdmin'),
('ACC02', 'SuperAdmin'),
('ACC03', 'Moderator'),
('ACC04', 'Moderator'),
('ACC05', 'Moderator');

-- 3. SELLER (6 hàng: Business & Individual)
INSERT INTO SELLER (account_id, seller_type) VALUES
('ACC06', 'Business'),
('ACC07', 'Business'),
('ACC08', 'Individual'),
('ACC09', 'Individual'),
('ACC10', 'Business'),
('ACC11', 'Individual');

-- 4. BUYER (7 hàng: Bronze, Silver, Gold)
INSERT INTO BUYER (account_id, membership_tier) VALUES
('ACC12', 'Gold'),
('ACC13', 'Silver'),
('ACC14', 'Bronze'),
('ACC15', 'Gold'),
('ACC16', 'Silver'),
('ACC17', 'Bronze'),
('ACC18', 'Bronze');

-- 5. PHONE_NUMBER (10 hàng - minh họa thuộc tính đa trị)
INSERT INTO PHONE_NUMBER (account_id, phone_number) VALUES
('ACC01', '0901110001'),
('ACC06', '0902220006'),
('ACC06', '0283811223'),
('ACC07', '0903330007'),
('ACC12', '0912345601'),
('ACC12', '0987654301'),
('ACC13', '0912345602'),
('ACC14', '0912345603'),
('ACC15', '0912345604'),
('ACC16', '0912345605');

-- 6. CATEGORY (7 hàng: 3 danh mục cha, 4 danh mục con)
INSERT INTO CATEGORY (category_id, category_name, description, parent_category_id) VALUES
('CAT01', 'Điện tử & Công nghệ',  'Thiết bị điện tử và phụ kiện thông minh', NULL),
('CAT02', 'Thời trang',           'Trang phục và phụ kiện thời trang',       NULL),
('CAT03', 'Nhà cửa & Đời sống',   'Thiết bị gia dụng và sách',               NULL),
('CAT04', 'Điện thoại & Tablet',  'Điện thoại thông minh và máy tính bảng',  'CAT01'),
('CAT05', 'Phụ kiện công nghệ',   'Tai nghe, cáp sạc, pin dự phòng',         'CAT01'),
('CAT06', 'Áo khoác & Áo thun',   'Áo thời trang nam nữ',                    'CAT02'),
('CAT07', 'Đồ gia dụng bếp',      'Bình đun, máy xay, hộp giữ nhiệt',        'CAT03');

-- 7. STORE (6 hàng: 5 Active đã duyệt, 1 Pending chờ duyệt)
INSERT INTO STORE (store_id, store_name, description, pickup_address, status, seller_id, approved_by, approved_at) VALUES
('ST01', 'TechZone Flagship',   'Cửa hàng điện thoại và phụ kiện chính hãng', '268 Lý Thường Kiệt, Q.10, TP.HCM',   'Active',  'ACC06', 'ACC01', '2026-09-01 09:00:00'),
('ST02', 'Moda Việt Studio',    'Thời trang thiết kế tối giản',               '120 Nguyễn Trãi, Q.1, TP.HCM',       'Active',  'ACC07', 'ACC02', '2026-09-02 10:30:00'),
('ST03', 'Gia Dụng An Tâm',     'Đồ gia dụng tiện ích cho gia đình',          '45 Võ Văn Ngân, TP. Thủ Đức, TP.HCM','Active',  'ACC08', 'ACC03', '2026-09-03 14:15:00'),
('ST04', 'SoundLab Audio',      'Thiết bị âm thanh chính hãng',               '88 Cách Mạng Tháng 8, Q.3, TP.HCM',  'Active',  'ACC09', 'ACC04', '2026-09-05 11:00:00'),
('ST05', 'Sách & Văn Phòng',    'Sách kỹ năng và dụng cụ học tập',            '15 Đinh Tiên Hoàng, Q.1, TP.HCM',    'Active',  'ACC10', 'ACC05', '2026-09-06 16:00:00'),
('ST06', 'Kho Phụ Kiện Mới',    'Cửa hàng mới đăng ký chờ xét duyệt',         '102 Phan Văn Trị, Gò Vấp, TP.HCM',   'Pending', 'ACC11', NULL,    NULL);

-- 8. PRODUCT (8 hàng: 7 Active, 1 Inactive)
INSERT INTO PRODUCT (product_id, product_name, description, status, store_id, category_id) VALUES
('PRD01', 'iPhone 16 Pro 256GB',          'Điện thoại chip A18 Pro màn hình 120Hz',      'Active',   'ST01', 'CAT04'),
('PRD02', 'Pin sạc dự phòng Anker 10000', 'Hỗ trợ sạc nhanh Power Delivery 20W',         'Active',   'ST01', 'CAT05'),
('PRD03', 'Áo thun Cotton Oversize',      'Chất liệu cotton 2 chiều thấm hút tốt',       'Active',   'ST02', 'CAT06'),
('PRD04', 'Áo khoác gió chống nước',      'Thiết kế nhẹ, cản gió đi mưa nhẹ',            'Active',   'ST02', 'CAT06'),
('PRD05', 'Ấm siêu tốc Lock&Lock 1.8L',   'Ruột inox 304 an toàn tự ngắt khi sôi',       'Active',   'ST03', 'CAT07'),
('PRD06', 'Tai nghe Sony WH-CH720N',      'Tai nghe chụp tai chống ồn chủ động ANC',     'Active',   'ST04', 'CAT05'),
('PRD07', 'Bình giữ nhiệt Elmich 500ml',  'Giữ nóng lạnh lên đến 12 giờ',                'Active',   'ST05', 'CAT07'),
('PRD08', 'Cáp Micro-USB đời cũ',         'Sản phẩm ngừng kinh doanh',                   'Inactive', 'ST01', 'CAT05');

-- 9. PRODUCT_IMAGE (10 hàng - mỗi sản phẩm tối đa 1 ảnh thumbnail)
INSERT INTO PRODUCT_IMAGE (product_id, display_order, image_path, is_thumbnail) VALUES
('PRD01', 1, '/images/prd01_main.jpg',  TRUE),
('PRD01', 2, '/images/prd01_side.jpg',  FALSE),
('PRD02', 1, '/images/prd02_main.jpg',  TRUE),
('PRD03', 1, '/images/prd03_main.jpg',  TRUE),
('PRD03', 2, '/images/prd03_back.jpg',  FALSE),
('PRD04', 1, '/images/prd04_main.jpg',  TRUE),
('PRD05', 1, '/images/prd05_main.jpg',  TRUE),
('PRD06', 1, '/images/prd06_main.jpg',  TRUE),
('PRD07', 1, '/images/prd07_main.jpg',  TRUE),
('PRD08', 1, '/images/prd08_main.jpg',  TRUE);

-- 10. VARIANT (10 hàng: 9 Active, 1 Inactive)
INSERT INTO VARIANT (variant_id, sku_code, color, size, unit_price, stock, status, product_id) VALUES
('VAR01', 'IP16P-TIT-256', 'Titan Tự Nhiên', '256GB', 22990000.00, 30, 'Active',   'PRD01'),
('VAR02', 'IP16P-BLK-512', 'Đen Titan',      '512GB', 25990000.00, 25, 'Active',   'PRD01'),
('VAR03', 'ANK-10K-BLK',   'Đen',            '10000mAh', 450000.00, 80, 'Active',  'PRD02'),
('VAR04', 'MODA-TS-WHT-L', 'Trắng',          'L',        320000.00, 60, 'Active',  'PRD03'),
('VAR05', 'MODA-JK-NVY-M', 'Xanh Navy',      'M',        590000.00, 45, 'Active',  'PRD04'),
('VAR06', 'LNL-KT-SLV-18', 'Bạc',            '1.8L',     890000.00, 40, 'Active',  'PRD05'),
('VAR07', 'SONY-720N-BLK', 'Đen',            'Over-Ear',1490000.00, 35, 'Active',  'PRD06'),
('VAR08', 'ELM-500-GRN',   'Xanh Rêu',       '500ml',    290000.00, 90, 'Active',  'PRD07'),
('VAR09', 'MODA-TS-BLK-M', 'Đen',            'M',        350000.00, 50, 'Active',  'PRD03'),
('VAR10', 'OLD-MUSB-1M',   'Trắng',          '1m',       199000.00, 10, 'Inactive','PRD08');

-- 11. ADDRESS (7 hàng)
INSERT INTO ADDRESS (address_id, receiver_name, phone_number, house_number, street_name, ward_commune, province_city, buyer_id) VALUES
('ADR01', 'Nguyễn Văn An',    '0912345601', '268', 'Lý Thường Kiệt',   'Phường 14',      'TP. Hồ Chí Minh', 'ACC12'),
('ADR02', 'Trần Thị Bình',    '0912345602', '19',  'Nguyễn Huệ',       'Phường Bến Nghé','TP. Hồ Chí Minh', 'ACC13'),
('ADR03', 'Lê Minh Cường',    '0912345603', '54',  'Trần Phú',         'Phường Hải Châu','Đà Nẵng',         'ACC14'),
('ADR04', 'Phạm Thị Mỹ Dung', '0912345604', '102', 'Xuân Thủy',        'Phường Dịch Vọng','Hà Nội',         'ACC15'),
('ADR05', 'Huỳnh Gia Huy',    '0912345605', '07',  '30 Tháng 4',       'Phường Xuân Khánh','Cần Thơ',        'ACC16'),
('ADR06', 'Đỗ Thu Trang',     '0912345606', '33',  'Lê Lợi',           'Phường Phú Hội', 'Thừa Thiên Huế',  'ACC17'),
('ADR07', 'Vũ Duy Khánh',     '0912345607', '81',  'Hoàng Diệu',       'Phường Phước Ninh','Đà Nẵng',        'ACC18');

-- 12. CART (6 hàng)
INSERT INTO CART (cart_id, buyer_id) VALUES
('CRT01', 'ACC12'),
('CRT02', 'ACC13'),
('CRT03', 'ACC14'),
('CRT04', 'ACC15'),
('CRT05', 'ACC16'),
('CRT06', 'ACC17');

-- 13. CART_ITEM (7 hàng - chỉ dùng variant/product/store đang Active)
INSERT INTO CART_ITEM (cart_id, variant_id, so_luong) VALUES
('CRT01', 'VAR03', 2),
('CRT01', 'VAR07', 1),
('CRT02', 'VAR04', 3),
('CRT03', 'VAR06', 1),
('CRT04', 'VAR01', 1),
('CRT05', 'VAR08', 2),
('CRT06', 'VAR05', 1);

-- 14. COUPON (6 hàng: 3 Store, 3 System; khoảng thời gian động quanh NOW())
INSERT INTO COUPON (coupon_id, coupon_code, coupon_type, discount_value, min_order_value, start_time, end_time, status, store_id) VALUES
('CPN01', 'TECH200K',  'Store',  200000.00,  500000.00, NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 90 DAY, 'Active',   'ST01'),
('CPN02', 'MODA50K',   'Store',   50000.00,  300000.00, NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 90 DAY, 'Active',   'ST02'),
('CPN03', 'HOME80K',   'Store',   80000.00,  500000.00, NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 90 DAY, 'Active',   'ST03'),
('CPN04', 'SYS100K',   'System', 100000.00,  800000.00, NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 90 DAY, 'Active',   NULL),
('CPN05', 'FREESHIP30','System',  30000.00,  200000.00, NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 90 DAY, 'Active',   NULL),
('CPN06', 'OLD150K',   'System', 150000.00, 1000000.00, NOW() - INTERVAL 90 DAY, NOW() - INTERVAL 10 DAY, 'Inactive', NULL);

-- 15. SHOP_ORDER (8 hàng: khởi tạo Pending để tương thích trigger 2.2)
INSERT INTO SHOP_ORDER (
    order_id, order_time, order_status, total_item_amount, shipping_fee, discount_amount,
    order_recipient_name, order_phone, delivery_address_at_order_time,
    buyer_id, store_id, address_id, coupon_id
) VALUES
('ORD01', NOW() - INTERVAL 11 DAY, 'Pending', 0.00, 30000.00, 0.00, 'Nguyễn Văn An',    '0912345601', '268 Lý Thường Kiệt, Phường 14, TP. Hồ Chí Minh',  'ACC12', 'ST01', 'ADR01', NULL),
('ORD02', NOW() - INTERVAL 10 DAY, 'Pending', 0.00, 25000.00, 0.00, 'Trần Thị Bình',    '0912345602', '19 Nguyễn Huệ, Phường Bến Nghé, TP. Hồ Chí Minh', 'ACC13', 'ST02', 'ADR02', NULL),
('ORD03', NOW() - INTERVAL 9 DAY,  'Pending', 0.00, 30000.00, 0.00, 'Nguyễn Văn An',    '0912345601', '268 Lý Thường Kiệt, Phường 14, TP. Hồ Chí Minh',  'ACC12', 'ST04', 'ADR01', NULL),
('ORD04', NOW() - INTERVAL 6 DAY,  'Pending', 0.00, 30000.00, 0.00, 'Lê Minh Cường',    '0912345603', '54 Trần Phú, Phường Hải Châu, Đà Nẵng',           'ACC14', 'ST03', 'ADR03', NULL),
('ORD05', NOW() - INTERVAL 4 DAY,  'Pending', 0.00, 20000.00, 0.00, 'Phạm Thị Mỹ Dung', '0912345604', '102 Xuân Thủy, Phường Dịch Vọng, Hà Nội',         'ACC15', 'ST01', 'ADR04', NULL),
('ORD06', NOW() - INTERVAL 3 DAY,  'Pending', 0.00, 25000.00, 0.00, 'Huỳnh Gia Huy',    '0912345605', '07 30 Tháng 4, Phường Xuân Khánh, Cần Thơ',       'ACC16', 'ST05', 'ADR05', NULL),
('ORD07', NOW() - INTERVAL 2 DAY,  'Pending', 0.00, 25000.00, 0.00, 'Đỗ Thu Trang',     '0912345606', '33 Lê Lợi, Phường Phú Hội, Thừa Thiên Huế',       'ACC17', 'ST02', 'ADR06', NULL),
('ORD08', NOW() - INTERVAL 1 DAY,  'Pending', 0.00, 30000.00, 0.00, 'Trần Thị Bình',    '0912345602', '19 Nguyễn Huệ, Phường Bến Nghé, TP. Hồ Chí Minh', 'ACC13', 'ST01', 'ADR02', NULL);

-- 16. PAYMENT (8 hàng: khởi tạo Pending, sẽ tự đồng bộ theo đơn hàng)
INSERT INTO PAYMENT (payment_id, payment_method, amount, status, completion_time, order_id) VALUES
('PAY01', 'BankTransfer', 30000.00, 'Pending', NULL, 'ORD01'),
('PAY02', 'COD',          25000.00, 'Pending', NULL, 'ORD02'),
('PAY03', 'BankTransfer', 30000.00, 'Pending', NULL, 'ORD03'),
('PAY04', 'COD',          30000.00, 'Pending', NULL, 'ORD04'),
('PAY05', 'BankTransfer', 20000.00, 'Pending', NULL, 'ORD05'),
('PAY06', 'BankTransfer', 25000.00, 'Pending', NULL, 'ORD06'),
('PAY07', 'COD',          25000.00, 'Pending', NULL, 'ORD07'),
('PAY08', 'COD',          30000.00, 'Pending', NULL, 'ORD08');

-- 17. ORDER_LINE (12 hàng: mỗi dòng khớp đúng store_id của đơn hàng)
INSERT INTO ORDER_LINE (order_id, sort_order, quantity, unit_price_at_order, product_name_at_order, variant_name_at_order, variant_id) VALUES
('ORD01', 1, 1, 22990000.00, 'iPhone 16 Pro 256GB',          'Titan Tự Nhiên - 256GB', 'VAR01'),
('ORD01', 2, 2,   450000.00, 'Pin sạc dự phòng Anker 10000', 'Đen - 10000mAh',         'VAR03'),
('ORD02', 1, 2,   320000.00, 'Áo thun Cotton Oversize',      'Trắng - L',              'VAR04'),
('ORD02', 2, 1,   590000.00, 'Áo khoác gió chống nước',      'Xanh Navy - M',          'VAR05'),
('ORD03', 1, 1,  1490000.00, 'Tai nghe Sony WH-CH720N',      'Đen - Over-Ear',         'VAR07'),
('ORD04', 1, 1,   890000.00, 'Ấm siêu tốc Lock&Lock 1.8L',   'Bạc - 1.8L',             'VAR06'),
('ORD05', 1, 1, 22990000.00, 'iPhone 16 Pro 256GB',          'Titan Tự Nhiên - 256GB', 'VAR01'),
('ORD05', 2, 1,   450000.00, 'Pin sạc dự phòng Anker 10000', 'Đen - 10000mAh',         'VAR03'),
('ORD06', 1, 3,   290000.00, 'Bình giữ nhiệt Elmich 500ml',  'Xanh Rêu - 500ml',       'VAR08'),
('ORD07', 1, 2,   350000.00, 'Áo thun Cotton Oversize',      'Đen - M',                'VAR09'),
('ORD08', 1, 1, 25990000.00, 'iPhone 16 Pro 256GB',          'Đen Titan - 512GB',      'VAR02'),
('ORD08', 2, 1,   450000.00, 'Pin sạc dự phòng Anker 10000', 'Đen - 10000mAh',         'VAR03');

-- Cập nhật tổng tiền hàng (đảm bảo chính xác cả khi chưa cài trigger 2.2)
UPDATE SHOP_ORDER o
SET o.total_item_amount = (
    SELECT COALESCE(SUM(ol.quantity * ol.unit_price_at_order), 0)
    FROM ORDER_LINE ol
    WHERE ol.order_id = o.order_id
)
WHERE o.order_id IN ('ORD01','ORD02','ORD03','ORD04','ORD05','ORD06','ORD07','ORD08');

-- Áp dụng mã giảm giá hợp lệ sau khi đã có tổng tiền hàng (qua UPDATE để thỏa trigger trg_coupon_bu)
UPDATE SHOP_ORDER SET coupon_id = 'CPN01', discount_amount = 200000.00 WHERE order_id = 'ORD01';
UPDATE SHOP_ORDER SET coupon_id = 'CPN02', discount_amount =  50000.00 WHERE order_id = 'ORD02';
UPDATE SHOP_ORDER SET coupon_id = 'CPN04', discount_amount = 100000.00 WHERE order_id = 'ORD03';
UPDATE SHOP_ORDER SET coupon_id = 'CPN03', discount_amount =  80000.00 WHERE order_id = 'ORD04';

-- Đồng bộ lại số tiền thanh toán (cả khi chưa cài trigger 2.2)
UPDATE PAYMENT p
JOIN SHOP_ORDER o ON p.order_id = o.order_id
SET p.amount = o.total_payment_amount
WHERE p.order_id IN ('ORD01','ORD02','ORD03','ORD04','ORD05','ORD06','ORD07','ORD08');

-- Chuyển trạng thái đơn hàng theo đúng vòng đời Pending -> Confirmed -> Shipping -> Delivered
UPDATE SHOP_ORDER SET order_status = 'Confirmed' WHERE order_id IN ('ORD01','ORD02','ORD03','ORD04','ORD05','ORD06','ORD07');
UPDATE SHOP_ORDER SET order_status = 'Shipping'  WHERE order_id IN ('ORD01','ORD02','ORD03','ORD04','ORD05','ORD06');
UPDATE SHOP_ORDER SET order_status = 'Delivered' WHERE order_id IN ('ORD01','ORD02','ORD03','ORD04','ORD05');

-- Cập nhật trạng thái thanh toán đã hoàn tất cho các đơn đã giao / đang giao bằng chuyển khoản
UPDATE PAYMENT
SET status = 'Paid', completion_time = NOW() - INTERVAL 1 DAY
WHERE order_id IN ('ORD01','ORD02','ORD03','ORD04','ORD05','ORD06');

-- 18. SHIPMENT (6 hàng - cho các đơn ở trạng thái Confirmed/Shipping/Delivered)
INSERT INTO SHIPMENT (shipment_id, tracking_number, status, start_time, delivery_time, order_id) VALUES
('SHP01', 'VNPOST-2026-0001', 'Delivered', NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 8 DAY, 'ORD01'),
('SHP02', 'GHN-2026-0002',    'Delivered', NOW() - INTERVAL 9 DAY,  NOW() - INTERVAL 7 DAY, 'ORD02'),
('SHP03', 'GHTK-2026-0003',   'Delivered', NOW() - INTERVAL 8 DAY,  NOW() - INTERVAL 6 DAY, 'ORD03'),
('SHP04', 'SPX-2026-0004',    'Delivered', NOW() - INTERVAL 5 DAY,  NOW() - INTERVAL 3 DAY, 'ORD04'),
('SHP05', 'SPX-2026-0005',    'Delivered', NOW() - INTERVAL 3 DAY,  NOW() - INTERVAL 1 DAY, 'ORD05'),
('SHP06', 'GHN-2026-0006',    'Shipping',  NOW() - INTERVAL 2 DAY,  NULL,                   'ORD06');

-- 19. REVIEW (6 hàng - chỉ đánh giá các dòng thuộc đơn đã Delivered)
INSERT INTO REVIEW (review_id, rating_score, content, reviewed_at_time, order_id, sort_order) VALUES
('REV01', 5, 'Máy chính hãng, đóng gói cẩn thận, giao rất nhanh.', NOW() - INTERVAL 7 DAY, 'ORD01', 1),
('REV02', 5, 'Pin dự phòng Anker sạc nhanh, nhỏ gọn dễ mang theo.',  NOW() - INTERVAL 7 DAY, 'ORD01', 2),
('REV03', 4, 'Vải áo cotton mát, form oversize đẹp đúng mô tả.',     NOW() - INTERVAL 6 DAY, 'ORD02', 1),
('REV04', 5, 'Tai nghe chống ồn tốt, âm thanh chi tiết rõ nét.',    NOW() - INTERVAL 5 DAY, 'ORD03', 1),
('REV05', 5, 'Ấm đun nước sôi nhanh, chất liệu inox chắc chắn.',    NOW() - INTERVAL 2 DAY, 'ORD04', 1),
('REV06', 5, 'Mua lần thứ hai cho người thân, rất hài lòng.',       NOW() - INTERVAL 1 DAY, 'ORD05', 1);
