// ============================================================
// Page Mouvements de stock
// - Filtres : type (tous / IN / OUT), plage de dates, recherche
// - Tableau unifié des entrées et sorties (pagination client 20/page)
// - Panneau latéral « Enregistrer une sortie » (si permission)
// - Modale « Enregistrer une entrée » (si permission)
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useApi } from "../hooks/useApi";
import { can } from "../utils/permissions";
import { fetchAllMovements } from "../api/stock";
import { fetchAllProducts } from "../api/products";
import { fetchAllSuppliers } from "../api/suppliers";

import StockMovementRow from "../components/domain/stock/StockMovementRow";
import StockOutForm from "../components/domain/stock/StockOutForm";
import StockInFormModal from "../components/domain/stock/StockInFormModal";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 20;

// ============================================================
// Formate une date locale en YYYY-MM-DD
// ============================================================
function localDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ============================================================
// Renvoie un objet Date à J - n jours
// ============================================================
function subDays(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

// ============================================================
// Page
// ============================================================
export default function StockMovements() {
  const { user } = useAuth();
  const canStockIn = can(user, "stock.in");
  const canStockOut = can(user, "stock.out");

  // ---- Filtres ----
  const [typeFilter, setTypeFilter] = useState("all"); // all | IN | OUT
  const [dateRange, setDateRange] = useState("30d"); // 7d | 30d | 90d | all
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // ---- Modale Stock In ----
  const [stockInOpen, setStockInOpen] = useState(false);

  // ---- Produits & fournisseurs (pour les formulaires) ----
  const {
    data: products,
    refetch: refetchProducts,
  } = useApi(() => fetchAllProducts(), []);

  const { data: suppliers } = useApi(() => fetchAllSuppliers(), []);

  // ---- Paramètres API (type + date) ----
  const params = useMemo(() => {
    const p = {};
    if (typeFilter !== "all") p.type = typeFilter;
    if (dateRange !== "all") {
      const days = { "7d": 7, "30d": 30, "90d": 90 }[dateRange] || 30;
      p.date_from = localDateKey(subDays(days));
      p.date_to = localDateKey(new Date());
    }
    return p;
  }, [typeFilter, dateRange]);

  // ---- Récupère TOUS les mouvements correspondant aux filtres ----
  const {
    data: allMovements,
    loading,
    error,
    refetch: refetchMovements,
  } = useApi(() => fetchAllMovements(params), [params]);

  // ---- Recherche côté client ----
  const filtered = useMemo(() => {
    const list = allMovements || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((m) => {
      const hay = [
        m.product_name,
        m.product_code,
        m.user_username,
        m.note,
        m.supplier_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allMovements, search]);

  // ---- Pagination côté client ----
  useEffect(() => {
    setPage(1);
  }, [search, typeFilter, dateRange]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = from + paged.length - 1;

  // ---- Callbacks succès ----
  function handleStockInSuccess() {
    setStockInOpen(false);
    refetchMovements();
    refetchProducts();
  }

  function handleStockOutSuccess() {
    refetchMovements();
    refetchProducts();
  }

  // ---- Rendu d'erreur ----
  if (error && !loading) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger les mouvements : {error.message}
      </div>
    );
  }

  // ---- Grille dynamique selon permission ----
  const gridCls = canStockOut
    ? "grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-5 items-start"
    : "grid grid-cols-1 gap-5";

  return (
    <>
      {/* En-tête de page */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-text-primary">
            Mouvements de stock
          </h1>
          <p className="font-body text-body-md text-text-secondary">
            Suivez toutes les entrées et sorties de stock
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {canStockIn && (
            <button
              type="button"
              onClick={() => setStockInOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-card text-text-primary border border-light-outline px-5 py-2.5 hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                south_west
              </span>
              <span className="font-label text-label-lg">Enregistrer une entrée</span>
            </button>
          )}

          {canStockOut && (
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("stock-out-title")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                north_east
              </span>
              <span className="font-label text-label-lg">Enregistrer une sortie</span>
            </button>
          )}
        </div>
      </div>

      {/* Barre de filtres */}
      <section
        aria-label="Filtres des mouvements"
        className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2" role="group">
          {[
            { id: "all", label: "Tous les mouvements" },
            { id: "IN", label: "Entrées" },
            { id: "OUT", label: "Sorties" },
          ].map((t) => {
            const active = typeFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTypeFilter(t.id)}
                className={
                  active
                    ? "rounded-full px-3.5 py-1.5 border border-warm-amber bg-amber-soft text-amber-dark font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
                    : "rounded-full px-3.5 py-1.5 border border-border-subtle bg-surface-card text-text-secondary hover:bg-surface-canvas font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              calendar_today
            </span>
            <select
              aria-label="Plage de dates"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-full bg-surface-canvas border border-border-subtle pl-9 pr-8 py-2 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              <option value="7d">7 derniers jours</option>
              <option value="30d">30 derniers jours</option>
              <option value="90d">90 derniers jours</option>
              <option value="all">Tout l'historique</option>
            </select>
          </div>

          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              placeholder="Rechercher produit ou opérateur..."
              aria-label="Rechercher un mouvement"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64 rounded-full bg-surface-canvas border border-border-subtle pl-10 pr-4 py-2 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Grille principale : tableau + panneau */}
      <div className={gridCls}>
        {/* Tableau des mouvements */}
        <section className="min-w-0 bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle bg-surface-canvas">
                  {[
                    "Date & heure",
                    "Produit",
                    "Type",
                    "Quantité",
                    "Motif",
                    "Opérateur",
                    "Note",
                  ].map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="px-2.5 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {loading ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-8 text-center font-body text-body-md text-text-secondary"
                    >
                      Chargement…
                    </td>
                  </tr>
                ) : paged.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-8 text-center font-body text-body-md text-text-secondary"
                    >
                      Aucun mouvement sur cette période.
                    </td>
                  </tr>
                ) : (
                  paged.map((m) => (
                    <StockMovementRow
                      key={`${m.type}-${m.id}`}
                      movement={m}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pied de tableau : compteur + pagination */}
          {!loading && total > 0 && (
            <div className="px-5 py-3.5 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4 bg-surface-card">
              <p className="font-body text-label-md text-text-secondary">
                Affichage de {from} à {to} sur {total} mouvement
                {total > 1 ? "s" : ""}
              </p>
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={setPage}
              />
            </div>
          )}
        </section>

        {/* Panneau latéral Stock Out (si permission) */}
        {canStockOut && (
          <StockOutForm
            products={products || []}
            onSuccess={handleStockOutSuccess}
          />
        )}
      </div>

      {/* Modale Stock In */}
      {canStockIn && (
        <StockInFormModal
          open={stockInOpen}
          products={products || []}
          suppliers={suppliers || []}
          onClose={() => setStockInOpen(false)}
          onSuccess={handleStockInSuccess}
        />
      )}
    </>
  );
}
