// ============================================================
// Page Centre d'alertes
// - 4 KPI : Périmés (rouge), Bientôt périmés ≤30j (ambre),
//           Stock bas (orange), Rupture (sombre)
// - Filtre chips : Tous / Périmés / Bientôt périmés / Stock bas / Rupture
// - Liste d'alertes triées par sévérité
// - Actions : redirection vers /stock-movements
// ============================================================
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import { fetchAllProducts } from "../api/products";
import { formatNumber } from "../utils/format";

import AlertKpiCard from "../components/domain/alerts/AlertKpiCard";
import AlertRow from "../components/domain/alerts/AlertRow";

// ============================================================
// Seuils
// ============================================================
const EXPIRING_THRESHOLD_DAYS = 30;

const FILTERS = [
  { id: "all", label: "Toutes les alertes" },
  { id: "expired", label: "Périmés" },
  { id: "expiring", label: "Bientôt périmés" },
  { id: "low-stock", label: "Stock bas" },
  { id: "out-of-stock", label: "Rupture" },
];

// ============================================================
// Construit les 4 buckets à partir de la liste de produits
// Ordre de priorité : expired > out-of-stock > low-stock > expiring
// (un produit n'apparaît que dans un seul bucket)
// ============================================================
function computeBuckets(products) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const limit = new Date(today.getTime() + EXPIRING_THRESHOLD_DAYS * 24 * 60 * 60 * 1000);

  const buckets = {
    expired: [],
    expiring: [],
    "low-stock": [],
    "out-of-stock": [],
  };

  for (const p of products) {
    if (!p.is_active) continue;

    if (p.stock_status === "EXPIRED") {
      buckets.expired.push(p);
    } else if (p.stock_qty === 0) {
      buckets["out-of-stock"].push(p);
    } else if (p.stock_status === "LOW_STOCK") {
      buckets["low-stock"].push(p);
    } else if (p.expiry_date) {
      const d = new Date(p.expiry_date);
      if (d >= today && d <= limit) {
        buckets.expiring.push(p);
      }
    }
  }

  return buckets;
}

// ============================================================
// Page
// ============================================================
export default function AlertsCenter() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  // ---- Récupération des produits ----
  const { data: products, loading, error, refetch } = useApi(
    () => fetchAllProducts(),
    []
  );

  // ---- Buckets calculés ----
  const buckets = useMemo(() => computeBuckets(products || []), [products]);

  // ---- Liste unifiée pour l'affichage ----
  const allAlerts = useMemo(() => {
    const list = [];
    for (const p of buckets.expired) {
      list.push({ kind: "expired", product: p });
    }
    for (const p of buckets["out-of-stock"]) {
      list.push({ kind: "out-of-stock", product: p });
    }
    for (const p of buckets["low-stock"]) {
      list.push({ kind: "low-stock", product: p });
    }
    for (const p of buckets.expiring) {
      list.push({ kind: "expiring", product: p });
    }
    return list;
  }, [buckets]);

  // ---- Filtrage selon le chip actif ----
  const visible = useMemo(() => {
    if (filter === "all") return allAlerts;
    return allAlerts.filter((a) => a.kind === filter);
  }, [allAlerts, filter]);

  // ---- Actions ----
  function handleStockOut() {
    navigate("/stock-movements");
  }

  function handleRestock() {
    navigate("/stock-movements");
  }

  // ---- Erreur de chargement ----
  if (error && !loading) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger les alertes : {error.message}
      </div>
    );
  }

  return (
    <>
      {/* En-tête */}
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-text-primary">
          Centre d'alertes
        </h1>
        <p className="font-body text-body-md text-text-secondary">
          Produits nécessitant une action immédiate
        </p>
      </div>

      {/* Bande de 4 KPI */}
      <section
        aria-label="Résumé des alertes"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        <AlertKpiCard
          tone="expired"
          icon="dangerous"
          value={formatNumber(buckets.expired.length)}
          label="Périmés"
          onClick={() => setFilter("expired")}
        />
        <AlertKpiCard
          tone="expiring"
          icon="schedule"
          value={formatNumber(buckets.expiring.length)}
          label={`Bientôt périmés (≤${EXPIRING_THRESHOLD_DAYS} j)`}
          onClick={() => setFilter("expiring")}
        />
        <AlertKpiCard
          tone="low"
          icon="trending_down"
          value={formatNumber(buckets["low-stock"].length)}
          label="Stock bas"
          onClick={() => setFilter("low-stock")}
        />
        <AlertKpiCard
          tone="out"
          icon="inventory"
          value={formatNumber(buckets["out-of-stock"].length)}
          label="Rupture"
          onClick={() => setFilter("out-of-stock")}
        />
      </section>

      {/* Carte liste */}
      <section
        aria-label="Liste des alertes"
        className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden"
      >
        {/* Chips de filtre */}
        <div className="p-4 border-b border-border-subtle flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filtrer les alertes"
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={
                    active
                      ? "rounded-full px-4 py-1.5 border border-warm-amber bg-amber-soft text-amber-dark font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
                      : "rounded-full px-4 py-1.5 border border-border-subtle bg-surface-card text-text-secondary hover:bg-surface-canvas font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
                  }
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            aria-label="Actualiser les alertes"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-text-secondary border border-border-subtle hover:bg-light-surface-container-low disabled:opacity-50 transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              refresh
            </span>
          </button>
        </div>

        {/* Liste */}
        <div className="divide-y divide-border-subtle">
          {loading ? (
            <div className="p-8 text-center font-body text-body-md text-text-secondary">
              Chargement des alertes…
            </div>
          ) : visible.length === 0 ? (
            <div className="p-8 text-center font-body text-body-md text-text-secondary">
              Aucune alerte pour ce filtre 🎉
            </div>
          ) : (
            visible.map(({ kind, product }) => (
              <AlertRow
                key={`${kind}-${product.id}`}
                kind={kind}
                product={product}
                onStockOut={handleStockOut}
                onRestock={handleRestock}
              />
            ))
          )}
        </div>
      </section>
    </>
  );
}
