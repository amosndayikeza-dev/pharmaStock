// ============================================================
// Client API pour le journal d'audit (Admin uniquement)
// ============================================================
import client from "./client";

export async function listAuditLogs(params = {}) {
  const { data } = await client.get("/audit/", { params });
  return data; // { count, next, previous, results }
}

// ============================================================
// Récupère TOUTES les entrées correspondant aux filtres
// (boucle sur les pages, plafonné à 50 pages = 1000 lignes)
// Utilisé pour l'export CSV.
// ============================================================
export async function fetchAllAuditLogs(params = {}) {
  const all = [];
  let page = 1;
  let hasNext = true;
  const safety = 50;

  while (hasNext && page <= safety) {
    const { data } = await client.get("/audit/", {
      params: { ...params, page },
    });
    if (Array.isArray(data.results)) all.push(...data.results);
    hasNext = !!data.next;
    page += 1;
  }
  return all;
}
