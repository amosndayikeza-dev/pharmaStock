// ============================================================
// Client API pour les rapports PDF (backend Django + reportlab)
// Toutes les réponses sont des blobs (application/pdf)
// ============================================================
import client from "./client";

// ============================================================
// Chemins backend pour chaque type de rapport
// ============================================================
const ENDPOINTS = {
  expired: "/reports/expired/",
  expiring: "/reports/expiring/",
  weekly: "/reports/weekly/",
  stock: "/reports/stock/",
};

// ============================================================
// Récupère un rapport PDF sous forme de Blob
// params : { days?, weeks?, include_inactive? }
// ============================================================
export async function fetchReportBlob(kind, params = {}) {
  const url = ENDPOINTS[kind];
  if (!url) throw new Error(`Type de rapport inconnu : ${kind}`);

  // On filtre les params null/undefined/"" pour ne pas polluer la query
  const cleanParams = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== null && v !== undefined && v !== "") {
      cleanParams[k] = v;
    }
  }

  const { data } = await client.get(url, {
    params: cleanParams,
    responseType: "blob",
  });
  return data;
}

// ============================================================
// Construit un nom de fichier lisible pour le téléchargement
// ============================================================
export function buildFilename(kind, params = {}) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix =
    {
      expired: "perimes",
      expiring: `bientot_perimes_${params.days || 90}j`,
      weekly: `mouvements_${params.weeks || 4}sem`,
      stock:
        params.include_inactive === true ||
        params.include_inactive === "true"
          ? "etat_stock_inactifs"
          : "etat_stock",
    }[kind] || kind;
  return `rapport_${suffix}_${date}.pdf`;
}

// ============================================================
// Télécharge un rapport PDF (déclenche le téléchargement navigateur)
// ============================================================
export async function downloadReport(kind, params = {}) {
  const blob = await fetchReportBlob(kind, params);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = buildFilename(kind, params);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
