// ============================================================
// Client API pour les mouvements de stock
// ============================================================
import client from "./client";

export async function listMovements(params = {}) {
  const { data } = await client.get("/stock/movements/", { params });
  return data;
}

export async function fetchAllMovements(params = {}) {
  const all = [];
  let page = 1;
  let hasNext = true;
  const safety = 20;

  while (hasNext && page <= safety) {
    const { data } = await client.get("/stock/movements/", {
      params: { ...params, page },
    });
    if (Array.isArray(data.results)) all.push(...data.results);
    hasNext = !!data.next;
    page += 1;
  }
  return all;
}

export async function recordStockIn(payload) {
  const { data } = await client.post("/stock/in/", payload);
  return data;
}

export async function recordStockOut(payload) {
  const { data } = await client.post("/stock/out/", payload);
  return data;
}
