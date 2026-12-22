// ============================================================
// Client API pour l'entité Produit
// ============================================================
import client from "./client";

export async function listProducts(params = {}) {
  const { data } = await client.get("/products/", { params });
  return data;
}

export async function fetchAllProducts(params = {}) {
  const all = [];
  let page = 1;
  let hasNext = true;
  const safety = 50;

  while (hasNext && page <= safety) {
    const { data } = await client.get("/products/", {
      params: { ...params, page },
    });
    if (Array.isArray(data.results)) all.push(...data.results);
    hasNext = !!data.next;
    page += 1;
  }
  return all;
}

export async function getProduct(id) {
  const { data } = await client.get(`/products/${id}/`);
  return data;
}

export async function createProduct(payload) {
  const { data } = await client.post("/products/", payload);
  return data;
}

export async function updateProduct(id, payload) {
  const { data } = await client.patch(`/products/${id}/`, payload);
  return data;
}

export async function deactivateProduct(id) {
  const { data } = await client.patch(`/products/${id}/deactivate/`);
  return data;
}

export async function activateProduct(id) {
  const { data } = await client.patch(`/products/${id}/activate/`);
  return data;
}
