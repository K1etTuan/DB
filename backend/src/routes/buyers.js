import { Router } from "express";
import { pool } from "../config/db.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { toNullableString } from "../utils/validators.js";

const router = Router();

/**
 * GET /api/buyers/:buyerId/purchased-quantity
 * Calls MySQL function fn_total_purchased_quantity(buyer_id).
 */
router.get(
  "/:buyerId/purchased-quantity",
  asyncHandler(async (req, res) => {
    const buyerId = toNullableString(req.params.buyerId);
    if (!buyerId) {
      throw new AppError(400, "Mã người mua (buyer_id) không được để trống.");
    }

    const [rows] = await pool.execute(
      "SELECT fn_total_purchased_quantity(?) AS total_purchased_quantity",
      [buyerId],
    );

    const total = Number(rows[0]?.total_purchased_quantity ?? -1);
    if (total < 0) {
      throw new AppError(404, "Không tìm thấy người mua.", "BUYER_NOT_FOUND");
    }

    res.json({
      buyer_id: buyerId,
      total_purchased_quantity: total,
    });
  }),
);

export default router;
