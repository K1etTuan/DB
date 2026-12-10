import { Router } from "express";
import { pool } from "../config/db.js";
import { asyncHandler } from "../utils/errors.js";
import {
  toNullableNumber,
  toNullableString,
  validateIsoDate,
} from "../utils/validators.js";

const router = Router();

/**
 * GET /api/reports/store-revenue
 * Calls sp_ThongKeDoanhThuCuaHang(from_date, to_date, seller_type, min_revenue).
 */
router.get(
  "/store-revenue",
  asyncHandler(async (req, res) => {
    const fromDate = validateIsoDate(req.query.from_date, "Từ ngày (from_date)");
    const toDate = validateIsoDate(req.query.to_date, "Đến ngày (to_date)");
    const sellerType = toNullableString(req.query.seller_type);
    const minRevenue = toNullableNumber(req.query.min_revenue, "Doanh thu tối thiểu (min_revenue)");

    const [resultSets] = await pool.execute(
      "CALL sp_ThongKeDoanhThuCuaHang(?, ?, ?, ?)",
      [fromDate, toDate, sellerType, minRevenue],
    );

    const stores = (resultSets[0] ?? []).map((row) => ({
      store_id: row.store_id,
      store_name: row.store_name,
      seller_type: row.seller_type,
      total_orders: Number(row.total_orders),
      total_items_sold: Number(row.total_items_sold),
      total_revenue: Number(row.total_revenue),
      avg_revenue_per_order: Number(row.avg_revenue_per_order),
    }));

    const revenue = stores.reduce((sum, s) => sum + s.total_revenue, 0);
    const orderCount = stores.reduce((sum, s) => sum + s.total_orders, 0);
    const average = orderCount > 0 ? Math.round((revenue / orderCount) * 100) / 100 : 0;

    res.json({
      revenue,
      orderCount,
      average,
      stores,
      source: "mysql",
    });
  }),
);

export default router;
