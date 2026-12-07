import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { pool } from "../src/config/db.js";
import { mapMysqlError } from "../src/utils/errors.js";

function startTestServer() {
  const app = createApp();
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

describe("MySQL error mapping", () => {
  it("maps SQLSTATE 45000 validation error to 400", () => {
    const mapped = mapMysqlError({
      sqlState: "45000",
      errno: 1644,
      sqlMessage: "Tên sản phẩm không được để trống.",
    });
    assert.equal(mapped.statusCode, 400);
    assert.equal(mapped.message, "Tên sản phẩm không được để trống.");
  });

  it("maps sp_XoaSanPham block error to 409", () => {
    const mapped = mapMysqlError({
      sqlState: "45000",
      sqlMessage: "Không thể xóa sản phẩm vì đã có phân loại liên kết; hãy chuyển trạng thái sản phẩm sang Inactive.",
    });
    assert.equal(mapped.statusCode, 409);
  });

  it("maps duplicate SKU entry to 409", () => {
    const mapped = mapMysqlError({
      code: "ER_DUP_ENTRY",
      sqlMessage: "Duplicate entry 'SKU-1' for key 'variant.uq_variant_sku'",
    });
    assert.equal(mapped.statusCode, 409);
    assert.match(mapped.message, /SKU/);
  });

  it("maps ER_SP_DOES_NOT_EXIST to 503 DB_ROUTINE_MISSING", () => {
    const mapped = mapMysqlError({
      code: "ER_SP_DOES_NOT_EXIST",
      errno: 1305,
      sqlMessage: "PROCEDURE shopeedb.sp_TimKiemSanPham does not exist",
    });
    assert.equal(mapped.statusCode, 503);
    assert.equal(mapped.code, "DB_ROUTINE_MISSING");
    assert.match(mapped.message, /main\.sql/);
  });
});

describe("API routes with mocked MySQL pool", () => {
  const originalExecute = pool.execute.bind(pool);
  const originalGetConnection = pool.getConnection.bind(pool);
  let testServer;

  after(async () => {
    pool.execute = originalExecute;
    pool.getConnection = originalGetConnection;
    if (testServer) {
      await new Promise((resolve) => testServer.close(resolve));
    }
  });

  it("GET /api/products calls sp_TimKiemSanPham and returns items", async () => {
    const { server, baseUrl } = await startTestServer();
    testServer = server;

    let capturedSql = "";
    let capturedParams = [];
    pool.execute = async (sql, params) => {
      capturedSql = sql;
      capturedParams = params;
      return [[[{ product_id: "P01", variant_id: "V01", unit_price: 120000 }]]];
    };

    const res = await fetch(`${baseUrl}/api/products?keyword=Ao&min_price=50000`);
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(capturedSql, "CALL sp_TimKiemSanPham(?, ?, ?, ?, ?, ?)");
    assert.deepEqual(capturedParams, ["Ao", null, null, null, 50000, null]);
    assert.equal(data.total, 1);
    assert.equal(data.items[0].product_id, "P01");
  });

  it("GET /api/reports/store-revenue validates date format and aggregates summary", async () => {
    const { server, baseUrl } = await startTestServer();
    testServer.close();
    testServer = server;

    const badRes = await fetch(`${baseUrl}/api/reports/store-revenue?from_date=2025/01/01&to_date=2025-12-31`);
    assert.equal(badRes.status, 400);

    pool.execute = async () => [[
      [
        {
          store_id: "ST01",
          store_name: "Nam Fashion",
          seller_type: "Business",
          total_orders: 2,
          total_items_sold: 4,
          total_revenue: 1000000,
          avg_revenue_per_order: 500000,
        },
        {
          store_id: "ST02",
          store_name: "Sơn Mobile",
          seller_type: "Business",
          total_orders: 2,
          total_items_sold: 2,
          total_revenue: 3000000,
          avg_revenue_per_order: 1500000,
        },
      ],
    ]];

    const okRes = await fetch(`${baseUrl}/api/reports/store-revenue?from_date=2025-01-01&to_date=2025-12-31`);
    const body = await okRes.json();

    assert.equal(okRes.status, 200);
    assert.equal(body.revenue, 4000000);
    assert.equal(body.orderCount, 4);
    assert.equal(body.average, 1000000);
    assert.equal(body.source, "mysql");
    assert.equal(body.stores.length, 2);
  });

  it("POST /api/products runs sp_ThemSanPham + VARIANT insert in transaction and rolls back on error", async () => {
    const { server, baseUrl } = await startTestServer();
    testServer.close();
    testServer = server;

    const events = [];
    pool.getConnection = async () => ({
      beginTransaction: async () => events.push("begin"),
      commit: async () => events.push("commit"),
      rollback: async () => events.push("rollback"),
      release: () => events.push("release"),
      execute: async (sql) => {
        events.push(sql.trim().split(/\s+/)[0]);
        if (sql.includes("INSERT INTO VARIANT")) {
          const err = new Error("dup");
          err.code = "ER_DUP_ENTRY";
          err.sqlMessage = "Duplicate entry for key 'uq_variant_sku'";
          throw err;
        }
        return [[]];
      },
    });

    const res = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: "SP-999",
        product_name: "Test",
        store_id: "ST01",
        category_id: "CAT01",
        variant_id: "VAR-999",
        sku_code: "DUP-SKU",
        unit_price: 100000,
        stock: 5,
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 409);
    assert.match(body.message, /SKU/);
    assert.deepEqual(events, ["begin", "CALL", "INSERT", "rollback", "release"]);
  });

  it("GET /api/variants/:id/restock-suggestion validates days and calls fn_suggest_restock", async () => {
    const { server, baseUrl } = await startTestServer();
    testServer.close();
    testServer = server;

    const badRes = await fetch(`${baseUrl}/api/variants/V01/restock-suggestion?days=0`);
    assert.equal(badRes.status, 400);

    pool.execute = async () => [[{ suggested_quantity: 12 }]];
    const okRes = await fetch(`${baseUrl}/api/variants/V01/restock-suggestion?days=14`);
    const body = await okRes.json();

    assert.equal(okRes.status, 200);
    assert.equal(body.suggested_quantity, 12);
    assert.equal(body.days, 14);
  });

  it("serves static frontend modules without CORS block and allows same-origin + 127.0.0.1 API calls", async () => {
    const { server, baseUrl } = await startTestServer();
    testServer.close();
    testServer = server;

    const prevCors = process.env.CORS_ORIGIN;
    process.env.CORS_ORIGIN = "http://localhost:5173";
    try {
      const { server: s2, baseUrl: url2 } = await startTestServer();
      testServer.close();
      testServer = s2;

      const jsRes = await fetch(`${url2}/app.js`, {
        headers: { Origin: url2 },
      });
      assert.equal(jsRes.status, 200);

      pool.execute = async () => [[{ 1: 1 }]];
      const sameOriginApi = await fetch(`${url2}/api/health`, {
        headers: { Origin: url2 },
      });
      assert.equal(sameOriginApi.status, 200);

      const loopback5173Api = await fetch(`${url2}/api/health`, {
        headers: { Origin: "http://127.0.0.1:5173" },
      });
      assert.equal(loopback5173Api.status, 200);
    } finally {
      if (prevCors === undefined) delete process.env.CORS_ORIGIN;
      else process.env.CORS_ORIGIN = prevCors;
    }
  });
});
