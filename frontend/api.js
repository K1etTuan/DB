const defaultHost = window.location.hostname || "127.0.0.1";
const API_BASE_URL =
  window.SHOPEEDB_API_URL ||
  (window.location.port === "3000" ? "/api" : `http://${defaultHost}:3000/api`);

async function request(path, options = {}) {
  const { body, headers, ...rest } = options;
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Không thể kết nối tới backend (${API_BASE_URL}). Kiểm tra máy chủ backend đã chạy chưa.`);
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const message = data?.message || data?.error?.message || `Yêu cầu thất bại (HTTP ${response.status}).`;
    throw new Error(message);
  }

  return data;
}

function buildQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, String(value).trim());
    }
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  async checkHealth() {
    return request("/health");
  },

  async listProducts(filters = {}) {
    const qs = buildQuery({
      keyword: filters.keyword,
      category_id: filters.categoryId,
      store_id: filters.storeId,
      status: filters.status,
      min_price: filters.minPrice,
      max_price: filters.maxPrice,
    });
    const data = await request(`/products${qs}`);
    return data.items ?? [];
  },

  async saveProduct(product, { isEdit = false } = {}) {
    const payload = {
      product_id: product.product_id,
      product_name: product.product_name,
      category_id: product.category_id,
      store_id: product.store_id,
      product_status: product.product_status,
      variant_id: product.variant_id,
      sku_code: product.sku_code,
      color: product.color,
      size: product.size,
      unit_price: product.unit_price,
      stock: product.stock,
      variant_status: product.variant_status,
    };

    if (isEdit) {
      const data = await request(`/products/${encodeURIComponent(product.product_id)}`, {
        method: "PUT",
        body: payload,
      });
      return data.item;
    }

    const data = await request("/products", {
      method: "POST",
      body: payload,
    });
    return data.item;
  },

  async deleteProduct(productId) {
    return request(`/products/${encodeURIComponent(productId)}`, {
      method: "DELETE",
    });
  },

  async deleteVariant(variantId) {
    return request(`/variants/${encodeURIComponent(variantId)}`, {
      method: "DELETE",
    });
  },

  async getProductOptions() {
    return request("/reference-data");
  },

  async getSalesReport({ fromDate, toDate, sellerType, minRevenue }) {
    const qs = buildQuery({
      from_date: fromDate,
      to_date: toDate,
      seller_type: sellerType,
      min_revenue: minRevenue,
    });
    return request(`/reports/store-revenue${qs}`);
  },

  async getRestockSuggestion(variantId, days) {
    const qs = buildQuery({ days });
    const data = await request(`/variants/${encodeURIComponent(variantId)}/restock-suggestion${qs}`);
    return Number(data.suggested_quantity);
  },
};

export function newProductIds(existingRows = []) {
  const existingProductIds = new Set(existingRows.map((row) => row.product_id));
  const existingVariantIds = new Set(existingRows.map((row) => row.variant_id));

  let seq = existingRows.reduce((max, variant) => {
    const match = String(variant.product_id ?? "").match(/^SP-(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 1018) + 1;

  while (existingProductIds.has(`SP-${seq}`) || existingVariantIds.has(`VAR-${seq}-01`)) {
    seq += 1;
  }

  return {
    productId: `SP-${seq}`,
    variantId: `VAR-${seq}-01`,
    sku: `SKU-${seq}-01`,
  };
}
