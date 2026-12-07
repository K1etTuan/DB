import { Router } from "express";
import { pool } from "../config/db.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();

/**
 * GET /api/reference-data
 * Returns categories and stores for dropdown filters and forms.
 */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const includeInactive = req.query.include_inactive === "true";

    const [categories] = await pool.execute(
      `SELECT
        category_id AS id,
        category_name AS name,
        description,
        parent_category_id
      FROM CATEGORY
      ORDER BY category_name ASC`,
    );

    const storeWhere = includeInactive ? "" : "WHERE S.status = 'Active'";
    const [stores] = await pool.execute(
      `SELECT
        S.store_id AS id,
        S.store_name AS name,
        SE.seller_type,
        S.status
      FROM STORE S
      JOIN SELLER SE ON SE.account_id = S.seller_id
      ${storeWhere}
      ORDER BY S.store_name ASC`,
    );

    res.json({
      categories,
      stores,
    });
  }),
);

export default router;
