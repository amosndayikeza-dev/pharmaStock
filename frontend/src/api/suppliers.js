// ============================================================
// Client API pour les fournisseurs
// ============================================================
import client from "./client";

export async function listSuppliers(params = {}) {
  const { data } = await client.get("/suppliers/", { params });
  return data;
}

export async function fetchAllSuppliers() {
  const all = [];
  let page = 1;
  let hasNext = true;
  const safety = 20;
  while (hasNext && page <= safety) {
    const { data } = await client.get("/suppliers/", { params: { page } });
    if (Array.isArray(data.results)) all.push(...data.results);
    hasNext = !!data.next;
    page += 1;
  }
  return all;
}

export async function createSupplier(payload) {
  const { data } = await client.post("/suppliers/", payload);
  return data;
}

export async function updateSupplier(id, payload) {
  const { data } = await client.patch(`/suppliers/${id}/`, payload);
  return data;
}

export async function deactivateSupplier(id) {
  const { data } = await client.patch(`/suppliers/${id}/deactivate/`);
  return data;
}

export async function activateSupplier(id) {
  const { data } = await client.patch(`/suppliers/${id}/activate/`);
  return data;
}
