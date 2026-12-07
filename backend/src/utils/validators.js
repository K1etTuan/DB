import { AppError } from "./errors.js";

export function toNullableString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === "" ? null : trimmed;
}

export function toNullableNumber(value, fieldLabel) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new AppError(400, `${fieldLabel} phải là số hợp lệ.`);
  }
  return num;
}

export function requirePositiveInt(value, fieldLabel) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new AppError(400, `${fieldLabel} không được để trống.`);
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(400, `${fieldLabel} phải là số nguyên dương.`);
  }
  return num;
}

export function requireNonNegativeInt(value, fieldLabel) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new AppError(400, `${fieldLabel} không được để trống.`);
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0) {
    throw new AppError(400, `${fieldLabel} phải là số nguyên không âm.`);
  }
  return num;
}

export function requireNonNegativeNumber(value, fieldLabel) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new AppError(400, `${fieldLabel} không được để trống.`);
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new AppError(400, `${fieldLabel} phải là số không âm.`);
  }
  return num;
}

export function validateStatus(value, fieldLabel, defaultValue = "Active") {
  const normalized = toNullableString(value) ?? defaultValue;
  if (normalized !== "Active" && normalized !== "Inactive") {
    throw new AppError(400, `${fieldLabel} không hợp lệ: chỉ nhận Active hoặc Inactive.`);
  }
  return normalized;
}

export function validateIsoDate(value, fieldLabel) {
  const str = toNullableString(value);
  if (!str) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    throw new AppError(400, `${fieldLabel} phải có định dạng YYYY-MM-DD.`);
  }
  const parsed = new Date(`${str}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== str) {
    throw new AppError(400, `${fieldLabel} không phải ngày hợp lệ.`);
  }
  return str;
}

/**
 * Extract variant fields from either flat payload (frontend modal style) or nested body.variant.
 */
export function extractVariantInput(body = {}) {
  const src = body.variant && typeof body.variant === "object" ? body.variant : body;
  const hasVariant =
    Boolean(body.variant) ||
    src.variant_id !== undefined ||
    src.sku_code !== undefined ||
    src.unit_price !== undefined ||
    src.stock !== undefined;

  if (!hasVariant) return null;

  return {
    variant_id: toNullableString(src.variant_id),
    sku_code: toNullableString(src.sku_code),
    color: toNullableString(src.color),
    size: toNullableString(src.size),
    unit_price: src.unit_price,
    stock: src.stock,
    variant_status: src.variant_status ?? (body.variant ? src.status : undefined),
  };
}

export function validateVariantData(raw, { requireId = true } = {}) {
  const variant_id = toNullableString(raw.variant_id);
  if (requireId) {
    if (!variant_id) {
      throw new AppError(400, "Mã phân loại (variant_id) không được để trống.");
    }
    if (variant_id.length > 20) {
      throw new AppError(400, "Mã phân loại không được dài quá 20 ký tự.");
    }
  }

  const sku_code = toNullableString(raw.sku_code);
  if (!sku_code) {
    throw new AppError(400, "Mã SKU không được để trống.");
  }
  if (sku_code.length > 50) {
    throw new AppError(400, "Mã SKU không được dài quá 50 ký tự.");
  }

  const color = toNullableString(raw.color);
  if (color && color.length > 50) {
    throw new AppError(400, "Màu sắc không được dài quá 50 ký tự.");
  }

  const size = toNullableString(raw.size);
  if (size && size.length > 50) {
    throw new AppError(400, "Kích thước không được dài quá 50 ký tự.");
  }

  const unit_price = requireNonNegativeNumber(raw.unit_price, "Giá bán");
  const stock = requireNonNegativeInt(raw.stock ?? 0, "Tồn kho");
  const variant_status = validateStatus(raw.variant_status, "Trạng thái phân loại", "Active");

  return {
    variant_id,
    sku_code,
    color,
    size,
    unit_price,
    stock,
    variant_status,
  };
}
