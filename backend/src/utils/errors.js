/**
 * Application-level HTTP error with machine-readable code and status.
 */
export class AppError extends Error {
  constructor(statusCode, message, code = "BAD_REQUEST") {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Wrap an async Express route handler so rejected promises reach errorMiddleware.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Translate mysql2 driver/database errors into consistent AppError responses.
 */
export function mapMysqlError(err) {
  if (err instanceof AppError) return err;

  // Custom SIGNAL SQLSTATE '45000' raised by stored procedures & triggers
  if (err?.sqlState === "45000" || err?.errno === 1644) {
    const message = err.sqlMessage || "Thao tác vi phạm ràng buộc nghiệp vụ.";
    let statusCode = 400;
    if (message.startsWith("Không thể xóa")) statusCode = 409;
    else if (message.startsWith("Không tìm thấy")) statusCode = 404;
    return new AppError(statusCode, message, "DB_BUSINESS_RULE");
  }

  switch (err?.code) {
    case "ER_DUP_ENTRY": {
      const sqlMsg = err.sqlMessage || "";
      if (sqlMsg.includes("uq_variant_sku")) {
        return new AppError(409, "Mã SKU đã được sử dụng cho một phân loại khác.", "DUPLICATE_SKU");
      }
      if (sqlMsg.includes("VARIANT.PRIMARY") || sqlMsg.includes("pk_variant")) {
        return new AppError(409, "Mã phân loại (variant_id) đã tồn tại.", "DUPLICATE_VARIANT_ID");
      }
      if (sqlMsg.includes("PRODUCT.PRIMARY") || sqlMsg.includes("pk_product")) {
        return new AppError(409, "Mã sản phẩm (product_id) đã tồn tại.", "DUPLICATE_PRODUCT_ID");
      }
      return new AppError(409, "Dữ liệu bị trùng lặp trong cơ sở dữ liệu.", "DUPLICATE_ENTRY");
    }
    case "ER_NO_REFERENCED_ROW_2":
      return new AppError(
        400,
        "Mã tham chiếu không tồn tại (cửa hàng, danh mục hoặc sản phẩm).",
        "FOREIGN_KEY_NOT_FOUND",
      );
    case "ER_ROW_IS_REFERENCED_2":
      return new AppError(
        409,
        "Không thể xóa vì dữ liệu đang được tham chiếu ở đơn hàng hoặc giỏ hàng; hãy chuyển trạng thái sang Inactive.",
        "FOREIGN_KEY_IN_USE",
      );
    case "ER_CHECK_CONSTRAINT_VIOLATED":
      return new AppError(400, "Dữ liệu không hợp lệ theo ràng buộc CHECK của bảng.", "CHECK_VIOLATION");
    case "ER_DATA_TOO_LONG":
      return new AppError(400, "Giá trị nhập vào vượt quá độ dài tối đa cho phép.", "DATA_TOO_LONG");
    case "ER_TRUNCATED_WRONG_VALUE":
    case "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD":
      return new AppError(400, "Định dạng dữ liệu không hợp lệ.", "INVALID_VALUE");
    case "ER_SP_DOES_NOT_EXIST":
      return new AppError(
        503,
        `Thiếu stored procedure/function trong ShopeeDB (${err.sqlMessage || "ER_SP_DOES_NOT_EXIST"}). Hãy chạy lại database/main.sql trong MySQL.`,
        "DB_ROUTINE_MISSING",
      );
    case "ECONNREFUSED":
    case "ER_ACCESS_DENIED_ERROR":
    case "ER_BAD_DB_ERROR":
    case "ENOTFOUND":
      return new AppError(
        503,
        "Không thể kết nối tới MySQL (ShopeeDB). Kiểm tra dịch vụ MySQL và cấu hình .env.",
        "DB_UNAVAILABLE",
      );
    default:
      return null;
  }
}

/**
 * Global Express error-handling middleware.
 */
export function errorMiddleware(err, _req, res, _next) {
  const mapped = mapMysqlError(err);
  if (mapped) {
    return res.status(mapped.statusCode).json({
      error: {
        code: mapped.code,
        message: mapped.message,
      },
      message: mapped.message,
    });
  }

  console.error("Unhandled server error:", err);
  return res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Lỗi hệ thống máy chủ.",
    },
    message: "Lỗi hệ thống máy chủ.",
  });
}
