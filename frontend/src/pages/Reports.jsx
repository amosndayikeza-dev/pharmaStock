// ============================================================
// Page Rapports & Analyses
// - 4 cartes de sélection (périmés, bientôt périmés, hebdo, état stock)
// - Barre de filtres contextuelle (paramètres propres à chaque rapport)
// - Bande de 4 KPI de synthèse
// - Aperçu PDF (iframe) + Actualiser / Imprimer / Télécharger
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { useApi } from "../hooks/useApi";
import { fetchAllProducts } from "../api/products";
import {
  buildFilename,
  downloadReport,
  fetchReportBlob,
} from "../api/reports";
import { formatCurrency, formatNumber } from "../utils/format";

import ReportCard from "../components/domain/reports/ReportCard";
import ReportKpiStrip from "../components/domain/reports/ReportKpiStrip";
import ReportPreviewSheet from "../components/domain/reports/ReportPreviewSheet";
import PrintActionsBar from "../components/domain/reports/PrintActionsBar";

// ============================================================
// Définition des 4 types de rapports (cartes + paramètres par défaut)
// ============================================================
const REPORT_DEFS = [
  {
    id: "expired",
    icon: "event_busy",
    title: "Produits périmés",
    description: "Liste des produits dont la date de péremption est dépassée",
    defaults: {},
  },
  {
    id: "expiring",
    icon: "schedule",
    title: "Bientôt périmés",
    description: "Produits dont la péremption survient dans les 90 jours",
    defaults: { days: 90 },
  },
  {
    id: "weekly",
    icon: "swap_vert",
    title: "Mouvements hebdomadaires",
    description: "Entrées et sorties par semaine",
    defaults: { weeks: 4 },
  },
  {
    id: "stock",
    icon: "inventory_2",
    title: "État du stock & valorisation",
    description: "Quantités actuelles et valeur totale du stock",
    defaults: { include_inactive: false },
  },
];

// ============================================================
// Calcule les 4 KPI de synthèse depuis la liste des produits
// ============================================================
function computeKpis(products) {
  const totalSKUs = products.length;
  const unitsOnHand = products.reduce(
    (s, p) => s + (Number(p.stock_qty) || 0),
    0
  );
  const totalValuation = products.reduce(
    (s, p) => s + (Number(p.unit_price) || 0) * (Number(p.stock_qty) || 0),
    0
  );
  const flaggedItems = products.filter((p) =>
    ["LOW_STOCK", "EXPIRING", "EXPIRED"].includes(p.stock_status)
  ).length;

  return [
    { label: "Total SKU", value: formatNumber(totalSKUs) },
    { label: "Unités en stock", value: formatNumber(unitsOnHand) },
    { label: "Valorisation totale", value: formatCurrency(totalValuation) },
    {
      label: "Produits signalés",
      value: formatNumber(flaggedItems),
      tone: "primary",
    },
  ];
}

// ============================================================
// Page
// ============================================================
export default function Reports() {
  const [kind, setKind] = useState("expired");
  const [params, setParams] = useState({});

  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // ---- Produits (pour les KPI) ----
  const { data: products } = useApi(() => fetchAllProducts(), []);
  const kpis = useMemo(() => computeKpis(products || []), [products]);

  // ---- Récupération du PDF (auto sur changement) ----
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    fetchReportBlob(kind, params)
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err?.response?.data?.detail ||
          err?.message ||
          "Impossible de générer le rapport.";
        setError(msg);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, JSON.stringify(params), refreshKey]);

  // ---- Révocation de l'ancienne URL blob ----
  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  // ---- Sélection d'un rapport ----
  function selectReport(def) {
    setKind(def.id);
    setParams(def.defaults || {});
  }

  // ---- Mise à jour d'un paramètre ----
  function updateParam(key, value) {
    setParams((p) => ({ ...p, [key]: value }));
  }

  // ---- Actualiser (relance la requête) ----
  function handleRefresh() {
    setRefreshKey((k) => k + 1);
  }

  // ---- Télécharger ----
  async function handleDownload() {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadReport(kind, params);
    } catch (err) {
      window.alert(
        "Erreur lors du téléchargement : " +
          (err?.message || "erreur inconnue")
      );
    } finally {
      setDownloading(false);
    }
  }

  // ---- Imprimer (ouvre le PDF dans un nouvel onglet) ----
  const handlePrint = useCallback(async () => {
    try {
      const blob = await fetchReportBlob(kind, params);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      // On laisse l'URL vivre pour que le nouvel onglet puisse l'utiliser
    } catch (err) {
      window.alert(
        "Erreur lors de l'impression : " + (err?.message || "erreur inconnue")
      );
    }
  }, [kind, params]);

  const currentDef = REPORT_DEFS.find((d) => d.id === kind);

  return (
    <>
      {/* En-tête de page */}
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-text-primary">
          Rapports & Analyses
        </h1>
        <p className="font-body text-body-md text-text-secondary">
          Générez et imprimez les rapports de stock
        </p>
      </div>

      {/* Ligne 1 : 4 cartes de sélection */}
      <section
        aria-label="Types de rapports"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        {REPORT_DEFS.map((def) => (
          <ReportCard
            key={def.id}
            icon={def.icon}
            title={def.title}
            description={def.description}
            selected={kind === def.id}
            onClick={() => selectReport(def)}
          />
        ))}
      </section>

      {/* Carte de prévisualisation + filtres + actions */}
      <section
        aria-label="Aperçu et export du rapport"
        className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col gap-5"
      >
        {/* Barre de filtres + actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
          <div className="flex flex-wrap items-center gap-3">
            {/* Paramètre spécifique au rapport courant */}
            {kind === "expiring" && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="param-days"
                  className="font-label text-label-md text-text-secondary"
                >
                  Seuil (jours)
                </label>
                <input
                  id="param-days"
                  type="number"
                  min="1"
                  max="365"
                  value={params.days ?? 90}
                  onChange={(e) =>
                    updateParam(
                      "days",
                      Math.max(
                        1,
                        Math.min(365, parseInt(e.target.value || "90", 10))
                      )
                    )
                  }
                  className="w-24 rounded-full bg-surface-canvas border border-border-subtle px-3 py-2 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            )}

            {kind === "weekly" && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="param-weeks"
                  className="font-label text-label-md text-text-secondary"
                >
                  Nombre de semaines
                </label>
                <input
                  id="param-weeks"
                  type="number"
                  min="1"
                  max="52"
                  value={params.weeks ?? 4}
                  onChange={(e) =>
                    updateParam(
                      "weeks",
                      Math.max(
                        1,
                        Math.min(52, parseInt(e.target.value || "4", 10))
                      )
                    )
                  }
                  className="w-24 rounded-full bg-surface-canvas border border-border-subtle px-3 py-2 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            )}

            {kind === "stock" && (
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!params.include_inactive}
                  onChange={(e) =>
                    updateParam("include_inactive", e.target.checked)
                  }
                  className="rounded-sm border-border-subtle text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-text-secondary">
                  Inclure les produits inactifs
                </span>
              </label>
            )}

            {kind === "expired" && (
              <span className="font-body text-body-md text-text-secondary">
                Aucun paramètre — tous les produits périmés actifs sont inclus.
              </span>
            )}
          </div>

          <PrintActionsBar
            onRefresh={handleRefresh}
            onPrint={handlePrint}
            onDownload={handleDownload}
            refreshing={loading}
            downloading={downloading}
          />
        </div>

        {/* KPI de synthèse */}
        <ReportKpiStrip kpis={kpis} />

        {/* Aperçu PDF */}
        <ReportPreviewSheet
          blobUrl={blobUrl}
          loading={loading}
          error={error}
        />

        {/* Pied d'information */}
        {currentDef && !loading && !error && (
          <p className="font-body text-label-md text-text-secondary text-center">
            Rapport « {currentDef.title} » — {buildFilename(kind, params)}
          </p>
        )}
      </section>
    </>
  );
}
