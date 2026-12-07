import { Router } from "express";
import { pool, withTransaction } from "../config/db.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import {
  extractVariantInput,
  toNullableNumber,
  toNullableString,
  validateVariantData,
} from "../utils/validators.js";

const router = Router();

const VARIANT_ROW_SELECT = `
  SELECT
    P.product_id,
    P.product_name,
    P.description,
    C.category_id,
    C.category_name,
    S.store_id,
    S.store_name,
    V.variant_id,
    V.sku_code,
    V.color,
    V.size,
    V.unit_price,
    V.stock,
    P.status AS product_status,
    V.status AS variant_status,
    P.created_at
  FROM PRODUCT P
  JOIN STORE S ON S.store_id = P.store_id
  JOIN CATEGORY C ON C.category_id = P.category_id
  LEFT JOIN VARIANT V ON V.product_id = P.product_id
`;

/**
 * GET /api/products
 * Calls sp_TimKiemSanPham(keyword, category_id, store_id, status, min_price, max_price).
 */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const keyword = toNullableString(req.query.keyword);
    const categoryId = toNullableString(req.query.category_id);
    const storeId = toNullableString(req.query.store_id);
    const status = toNullableString(req.query.status);
    const minPrice = toNullableNumber(req.query.min_price, "Giá tối thiểu");
    const maxPrice = toNullableNumber(req.query.max_price, "Giá tối đa");

    const [resultSets] = await pool.execute(
      "CALL sp_TimKiemSanPham(?, ?, ?, ?, ?, ?)",
      [keyword, categoryId, storeId, status, minPrice, maxPrice],
    );

    const items = resultSets[0] ?? [];
    res.json({
      items,
      total: items.length,
    });
  }),
);

/**
 * GET /api/products/:productId
 * Fetch one product along with all of its variants.
 */
router.get(
  "/:productId",
  asyncHandler(async (req, res) => {
    const productId = toNullableString(req.params.productId);
    if (!productId) {
      throw new AppError(400, "Mã sản phẩm không được để trống.");
    }

    const [productRows] = await pool.execute(
      `SELECT
        P.product_id,
        P.product_name,
        P.description,
        P.created_at,
        P.status AS product_status,
        P.store_id,
        S.store_name,
        P.category_id,
        C.category_name
      FROM PRODUCT P
      JOIN STORE S ON S.store_id = P.store_id
      JOIN CATEGORY C ON C.category_id = P.category_id
      WHERE P.product_id = ?`,
      [productId],
    );

    if (productRows.length === 0) {
      throw new AppError(404, "Không tìm thấy sản phẩm.", "PRODUCT_NOT_FOUND");
    }

    const [variants] = await pool.execute(
      `SELECT
        variant_id,
        sku_code,
        color,
        size,
        unit_price,
        stock,
        status AS variant_status,
        product_id
      FROM VARIANT
      WHERE product_id = ?
      ORDER BY unit_price ASC, variant_id ASC`,
      [productId],
    );

    res.json({
      product: productRows[0],
      variants,
    });
  }),
);

/**
 * POST /api/products
 * Calls sp_ThemSanPham for PRODUCT and optionally inserts initial VARIANT in one transaction.
 */
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const productId = toNullableString(body.product_id);
    const productName = toNullableString(body.product_name);
    const description = body.description === undefined ? null : toNullableString(body.description);
    const productStatus = toNullableString(body.product_status ?? body.status) ?? "Active";
    const storeId = toNullableString(body.store_id);
    const categoryId = toNullableString(body.category_id);

    const rawVariant = extractVariantInput(body);
    const validatedVariant = rawVariant ? validateVariantData(rawVariant, { requireId: true }) : null;

    const created = await withTransaction(async (conn) => {
      await conn.execute("CALL sp_ThemSanPham(?, ?, ?, ?, ?, ?)", [
        productId,
        productName,
        description,
        productStatus,
        storeId,
        categoryId,
      ]);

      if (validatedVariant) {
        await conn.execute(
          `INSERT INTO VARIANT (variant_id, sku_code, color, size, unit_price, stock, status, product_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            validatedVariant.variant_id,
            validatedVariant.sku_code,
            validatedVariant.color,
            validatedVariant.size,
            validatedVariant.unit_price,
            validatedVariant.stock,
            validatedVariant.variant_status,
            productId,
          ],
        );
      }

      const [rows] = await conn.execute(
        `${VARIANT_ROW_SELECT} WHERE P.product_id = ? ${validatedVariant ? "AND V.variant_id = ?" : ""}`,
        validatedVariant ? [productId, validatedVariant.variant_id] : [productId],
      );
      return rows[0];
    });

    res.status(201).json({
      message: "Đã thêm sản phẩm thành công.",
      item: created,
    });
  }),
);

/**
 * PUT /api/products/:productId
 * Calls sp_CapNhatSanPham for PRODUCT and optionally updates the specified VARIANT in one transaction.
 */
router.put(
  "/:productId",
  asyncHandler(async (req, res) => {
    const productId = toNullableString(req.params.productId);
    const body = req.body ?? {};
    const productName = toNullableString(body.product_name);
    const productStatus = toNullableString(body.product_status ?? body.status);
    const storeId = toNullableString(body.store_id);
    const categoryId = toNullableString(body.category_id);

    const rawVariant = extractVariantInput(body);
    const validatedVariant = rawVariant ? validateVariantData(rawVariant, { requireId: true }) : null;

    const updated = await withTransaction(async (conn) => {
      // Preserve existing description if the caller omits it (e.g. current frontend modal)
      let resolvedDescription = body.description === undefined ? undefined : toNullableString(body.description);
      if (resolvedDescription === undefined) {
        const [existing] = await conn.execute(
          "SELECT description FROM PRODUCT WHERE product_id = ?",
          [productId],
        );
        resolvedDescription = existing[0]?.description ?? null;
      }

      await conn.execute("CALL sp_CapNhatSanPham(?, ?, ?, ?, ?, ?)", [
        productId,
        productName,
        resolvedDescription,
        productStatus,
        storeId,
        categoryId,
      ]);

      if (validatedVariant) {
        const [result] = await conn.execute(
          `UPDATE VARIANT
           SET sku_code = ?, color = ?, size = ?, unit_price = ?, stock = ?, status = ?
           WHERE variant_id = ? AND product_id = ?`,
          [
            validatedVariant.sku_code,
            validatedVariant.color,
            validatedVariant.size,
            validatedVariant.unit_price,
            validatedVariant.stock,
            validatedVariant.variant_status,
            validatedVariant.variant_id,
            productId,
          ],
        );

        if (result.affectedRows === 0) {
          throw new AppError(
            404,
            "Không tìm thấy phân loại thuộc sản phẩm này để cập nhật.",
            "VARIANT_NOT_FOUND",
          );
        }
      }

      const [rows] = await conn.execute(
        `${VARIANT_ROW_SELECT} WHERE P.product_id = ? ${validatedVariant ? "AND V.variant_id = ?" : "LIMIT 1"}`,
        validatedVariant ? [productId, validatedVariant.variant_id] : [productId],
      );
      return rows[0];
    });

    res.json({
      message: "Đã cập nhật sản phẩm thành công.",
      item: updated,
    });
  }),
);

/**
 * DELETE /api/products/:productId
 * Calls sp_XoaSanPham (enforces rule: fails if variants or images still exist).
 */
router.delete(
  "/:productId",
  asyncHandler(async (req, res) => {
    const productId = toNullableString(req.params.productId);
    await pool.execute("CALL sp_XoaSanPham(?)", [productId]);

    res.json({
      message: "Đã xóa sản phẩm thành công.",
      product_id: productId,
    });
  }),
);

/**
 * POST /api/products/:productId/variants
 * Add an additional variant to an existing product.
 */
router.post(
  "/:productId/variants",
  asyncHandler(async (req, res) => {
    const productId = toNullableString(req.params.productId);
    if (!productId) {
      throw new AppError(400, "Mã sản phẩm không được để trống.");
    }

    const validated = validateVariantData(
      {
        ...(req.body ?? {}),
        variant_status: req.body?.variant_status ?? req.body?.status,
      },
      { requireId: true },
    );

    const [productExists] = await pool.execute(
      "SELECT 1 FROM PRODUCT WHERE product_id = ?",
      [productId],
    );
    if (productExists.length === 0) {
      throw new AppError(404, "Không tìm thấy sản phẩm để thêm phân loại.", "PRODUCT_NOT_FOUND");
    }

    await pool.execute(
      `INSERT INTO VARIANT (variant_id, sku_code, color, size, unit_price, stock, status, product_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        validated.variant_id,
        validated.sku_code,
        validated.color,
        validated.size,
        validated.unit_price,
        validated.stock,
        validated.variant_status,
        productId,
      ],
    );

    const [rows] = await pool.execute(
      `${VARIANT_ROW_SELECT} WHERE P.product_id = ? AND V.variant_id = ?`,
      [productId, validated.variant_id],
    );

    res.status(201).json({
      message: "Đã thêm phân loại thành công.",
      item: rows[0],
    });
  }),
);

export default router;
