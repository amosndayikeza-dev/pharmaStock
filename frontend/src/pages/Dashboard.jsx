// ============================================================
// Page Tableau de bord
// Agrège : KPI cards + bandeau sombre + actions rapides
//          + graphique mouvements + produits critiques
// ============================================================
import { useMemo } from "react";
import { useApi } from "../hooks/useApi";
import { fetchAllProducts } from "../api/products";
import { fetchAllMovements } from "../api/stock";
import { formatCurrency, formatNumber } from "../utils/format";

import KpiCard from "../components/domain/dashboard/KpiCard";
import DarkFeatureBanner from "../components/domain/dashboard/DarkFeatureBanner";
import QuickActionCard from "../components/domain/dashboard/QuickActionCard";
import WeeklyMovementsChart from "../components/domain/dashboard/WeeklyMovementsChart";
import CriticalProductsTable from "../components/domain/dashboard/CriticalProductsTable";

// ============================================================
// Retourne la date au format YYYY-MM-DD (heure locale)
// ============================================================
function localDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// ============================================================
// Agrège les mouvements en 7 jours (entrées / sorties par jour)
// ============================================================
function aggregateWeekly(movements) {
  const labels = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    days.push({
      dateKey: localDateKey(d),
      label: labels[d.getDay()],
      entries: 0,
      exits: 0,
    });
  }

  const map = Object.fromEntries(days.map((d) => [d.dateKey, d]));
  for (const m of movements) {
    const key = String(m.date || "").slice(0, 10);
    const bucket = map[key];
    if (!bucket) continue;
    const q = Number(m.quantity) || 0;
    if (m.type === "IN") bucket.entries += q;
    if (m.type === "OUT") bucket.exits += q;
  }
  return days;
}

// ============================================================
// Composant Dashboard
// ============================================================
export default function Dashboard() {
  const { data, loading, error } = useApi(async () => {
    const [products, movements] = await Promise.all([
      fetchAllProducts(),
      fetchAllMovements({
        date_from: localDateKey(
          new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
        ),
        date_to: localDateKey(new Date()),
      }),
    ]);
    return { products, movements };
  }, []);

  // -------- Calculs dérivés (mémoïsés) --------
  const derived = useMemo(() => {
    if (!data) return null;
    const { products, movements } = data;

    let stockValue = 0;
    let lowStock = 0;
    let expired = 0;
    let expiring = 0;
    let expiring30 = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    for (const p of products) {
      stockValue += Number(p.unit_price) * Number(p.stock_qty);
      if (p.stock_status === "LOW_STOCK") lowStock += 1;
      if (p.stock_status === "EXPIRED") expired += 1;
      if (p.stock_status === "EXPIRING") expiring += 1;

      if (p.expiry_date && p.is_active && p.stock_status !== "EXPIRED") {
        const d = new Date(p.expiry_date);
        if (d >= today && d <= in30) expiring30 += 1;
      }
    }

    // Produits critiques : LOW_STOCK / EXPIRING / EXPIRED
    // triés par sévérité puis par date de péremption
    const severityOrder = { EXPIRED: 0, LOW_STOCK: 1, EXPIRING: 2 };
    const criticalProducts = products
      .filter((p) => ["LOW_STOCK", "EXPIRING", "EXPIRED"].includes(p.stock_status))
      .sort((a, b) => {
        const sa = severityOrder[a.stock_status] ?? 9;
        const sb = severityOrder[b.stock_status] ?? 9;
        if (sa !== sb) return sa - sb;
        return (a.expiry_date || "9999") < (b.expiry_date || "9999") ? -1 : 1;
      })
      .slice(0, 5);

    const weeklyDays = aggregateWeekly(movements);

    return {
      totalProducts: products.length,
      stockValue,
      lowStock,
      expired,
      expiring,
      expiring30,
      criticalProducts,
      weeklyDays,
    };
  }, [data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-text-secondary font-body">
        Chargement du tableau de bord…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger les données : {error.message}
      </div>
    );
  }

  if (!derived) return null;

  const {
    totalProducts,
    stockValue,
    lowStock,
    expired,
    expiring,
    expiring30,
    criticalProducts,
    weeklyDays,
  } = derived;

  return (
    <>
      {/* En-tête de page */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-text-primary">
            Tableau de bord
          </h1>
          <p className="font-body text-body-md text-text-secondary">
            PharmaStock / Vue d'ensemble
          </p>
        </div>
      </div>

      {/* Ligne 1 : KPI */}
      <section
        aria-label="Indicateurs clés"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch"
      >
        <KpiCard
          icon="inventory_2"
          label="Total produits"
          value={formatNumber(totalProducts)}
          hint="Actifs dans l'inventaire"
          to="/products"
        />
        <KpiCard
          icon="payments"
          label="Valeur du stock"
          value={formatCurrency(stockValue)}
          hint="Mise à jour à l'instant"
          to="/reports"
        />
        <KpiCard
          icon="warning"
          label="Alertes stock bas"
          value={formatNumber(lowStock)}
          hint="Sous le seuil de réapprovisionnement"
          hintTone="warning"
          iconTone="warning"
          to="/alerts"
        />
        <KpiCard
          icon="event_busy"
          label="Périmés / Bientôt périmés"
          value={formatNumber(expired + expiring)}
          hint={
            expired > 0
              ? `${expired} périmé(s) — action requise`
              : "Aucun produit périmé"
          }
          hintTone={expired > 0 ? "error" : "neutral"}
          iconTone={expired > 0 ? "error" : "neutral"}
          to="/alerts"
        />
      </section>

      {/* Ligne 2 : bandeau sombre */}
      {expiring30 > 0 && (
        <DarkFeatureBanner
          title={`${expiring30} produit${expiring30 > 1 ? "s" : ""} expire${expiring30 > 1 ? "nt" : ""} dans les 30 prochains jours`}
          description="Inspectez les lots et mettez en quarantaine les produits à péremption proche avant toute dispensation."
          ctaLabel="Voir les alertes"
          ctaTo="/alerts"
        />
      )}

      {/* Ligne 3 : actions rapides */}
      <section
        aria-label="Actions rapides"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch"
      >
        <QuickActionCard
          icon="add_box"
          title="Enregistrer une entrée"
          description="Saisir une livraison fournisseur"
          to="/stock-movements?action=in"
        />
        <QuickActionCard
          icon="outbox"
          title="Enregistrer une sortie"
          description="Déclarer une dispensation ou perte"
          to="/stock-movements?action=out"
        />
        <QuickActionCard
          icon="medication"
          title="Ajouter un produit"
          description="Créer un SKU et ses seuils"
          to="/products/new"
        />
        <QuickActionCard
          icon="description"
          title="Générer un rapport"
          description="Exporter un état de stock"
          to="/reports"
        />
      </section>

      {/* Ligne 4 : graphique + produits critiques */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-6 bg-surface-card rounded-lg border border-border-subtle p-6 shadow-sm flex flex-col justify-between gap-5">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-title-lg text-text-primary">
                Mouvements hebdomadaires
              </h2>
              <p className="font-body text-label-md text-text-secondary">
                Unités reçues vs. sorties (7 derniers jours)
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-status-in-stock-text"
                  aria-hidden="true"
                />
                <span className="font-label text-label-md text-text-secondary">
                  Entrées
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-warm-amber"
                  aria-hidden="true"
                />
                <span className="font-label text-label-md text-text-secondary">
                  Sorties
                </span>
              </div>
            </div>
          </header>

          <WeeklyMovementsChart days={weeklyDays} />
        </div>

        <div className="xl:col-span-6">
          <CriticalProductsTable products={criticalProducts} />
        </div>
      </section>
    </>
  );
}
