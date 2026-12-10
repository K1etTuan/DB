import { Router } from "express";
import { pool } from "../config/db.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import {
  requirePositiveInt,
  toNullableString,
  validateVariantData,
} from "../utils/validators.js";

const router = Router();

/**
 * PUT /api/variants/:variantId
 * Update a single variant directly.
 */
router.put(
  "/:variantId",
  asyncHandler(async (req, res) => {
    const variantId = toNullableString(req.params.variantId);
    if (!variantId) {
      throw new AppError(400, "Mã phân loại không được để trống.");
    }

    const validated = validateVariantData(
      {
        ...(req.body ?? {}),
        variant_id: variantId,
        variant_status: req.body?.variant_status ?? req.body?.status,
      },
      { requireId: false },
    );

    const [result] = await pool.execute(
      `UPDATE VARIANT
       SET sku_code = ?, color = ?, size = ?, unit_price = ?, stock = ?, status = ?
       WHERE variant_id = ?`,
      [
        validated.sku_code,
        validated.color,
        validated.size,
        validated.unit_price,
        validated.stock,
        validated.variant_status,
        variantId,
      ],
    );

    if (result.affectedRows === 0) {
      throw new AppError(404, "Không tìm thấy phân loại cần cập nhật.", "VARIANT_NOT_FOUND");
    }

    const [rows] = await pool.execute(
      `SELECT
        variant_id, sku_code, color, size, unit_price, stock, status AS variant_status, product_id
       FROM VARIANT
       WHERE variant_id = ?`,
      [variantId],
    );

    res.json({
      message: "Đã cập nhật phân loại thành công.",
      item: rows[0],
    });
  }),
);

/**
 * DELETE /api/variants/:variantId
 * Delete a variant (blocked by MySQL FK if referenced in ORDER_LINE or CART_ITEM).
 */
router.delete(
  "/:variantId",
  asyncHandler(async (req, res) => {
    const variantId = toNullableString(req.params.variantId);
    if (!variantId) {
      throw new AppError(400, "Mã phân loại không được để trống.");
    }

    const [result] = await pool.execute(
      "DELETE FROM VARIANT WHERE variant_id = ?",
      [variantId],
    );

    if (result.affectedRows === 0) {
      throw new AppError(404, "Không tìm thấy phân loại cần xóa.", "VARIANT_NOT_FOUND");
    }

    res.json({
      message: "Đã xóa phân loại thành công.",
      variant_id: variantId,
    });
  }),
);

/**
 * GET /api/variants/:variantId/restock-suggestion?days=14
 * Calls MySQL function fn_suggest_restock(variant_id, days).
 */
router.get(
  "/:variantId/restock-suggestion",
  asyncHandler(async (req, res) => {
    const variantId = toNullableString(req.params.variantId);
    if (!variantId) {
      throw new AppError(400, "Mã phân loại không được để trống.");
    }

    const days = requirePositiveInt(req.query.days, "Số ngày dự trữ (days)");

    const [rows] = await pool.execute(
      "SELECT fn_suggest_restock(?, ?) AS suggested_quantity",
      [variantId, days],
    );

    const suggestedQuantity = Number(rows[0]?.suggested_quantity ?? -1);
    if (suggestedQuantity < 0) {
      throw new AppError(
        404,
        "Không tìm thấy phân loại hoặc tham số tính gợi ý không hợp lệ.",
        "VARIANT_NOT_FOUND",
      );
    }

    res.json({
      variant_id: variantId,
      days,
      suggested_quantity: suggestedQuantity,
    });
  }),
);

export default router;
