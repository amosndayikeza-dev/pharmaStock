// ============================================================
// Client API pour les catégories
// ============================================================
import client from "./client";

export async function listCategories(params = {}) {
  const { data } = await client.get("/categories/", { params });
  return data;
}

export async function fetchAllCategories() {
  const all = [];
  let page = 1;
  let hasNext = true;
  const safety = 20;
  while (hasNext && page <= safety) {
    const { data } = await client.get("/categories/", { params: { page } });
    if (Array.isArray(data.results)) all.push(...data.results);
    hasNext = !!data.next;
    page += 1;
  }
  return all;
}

export async function createCategory(payload) {
  const { data } = await client.post("/categories/", payload);
  return data;
}

export async function updateCategory(id, payload) {
  const { data } = await client.patch(`/categories/${id}/`, payload);
  return data;
}
