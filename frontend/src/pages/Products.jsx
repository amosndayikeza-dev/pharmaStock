// ============================================================
// Page Liste des produits
// - Recherche debouncée (300 ms)
// - Filtres catégorie / fournisseur / statut
// - Pagination serveur (20 produits / page)
// - Actions : voir, modifier, désactiver
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import { useDebounce } from "../hooks/useDebounce";
import { useAuth } from "../hooks/useAuth";
import { can } from "../utils/permissions";
import { listProducts, deactivateProduct } from "../api/products";
import { fetchAllCategories } from "../api/categories";
import { fetchAllSuppliers } from "../api/suppliers";

import ProductFilterToolbar from "../components/domain/products/ProductFilterToolbar";
import ProductTable from "../components/domain/products/ProductTable";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 20;

export default function Products() {
  const { user } = useAuth();
  const canManage = can(user, "products.manage");

  // --- Filtres ---
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [categoryId, setCategoryId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [chip, setChip] = useState("all");
  const [page, setPage] = useState(1);

  // --- Listes de référence (chargées une fois) ---
  const { data: categories } = useApi(() => fetchAllCategories(), []);
  const { data: suppliers } = useApi(() => fetchAllSuppliers(), []);

  // --- Reset page à chaque changement de filtre ---
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, categoryId, supplierId, chip]);

  // --- Paramètres de requête ---
  const params = useMemo(() => {
    const p = { page };
    if (debouncedSearch) p.search = debouncedSearch;
    if (categoryId) p.category = categoryId;
    if (supplierId) p.supplier = supplierId;
    if (chip === "active") p.is_active = "true";
    if (chip === "low-stock") p.stock_status = "LOW_STOCK";
    if (chip === "expiring-soon") p.stock_status = "EXPIRING";
    if (chip === "expired") p.stock_status = "EXPIRED";
    if (chip === "inactive") p.is_active = "false";
    return p;
  }, [page, debouncedSearch, categoryId, supplierId, chip]);

  // --- Requête paginée ---
  const { data, loading, error, refetch } = useApi(
    () => listProducts(params),
    [params]
  );

  const results = data?.results || [];
  const total = data?.count || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = from + results.length - 1;

  // --- Action : désactiver un produit ---
  async function handleDeactivate(product) {
    if (!window.confirm(`Désactiver « ${product.name} » ?`)) return;
    try {
      await deactivateProduct(product.id);
      refetch();
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        e?.response?.data?.product?.[0] ||
        "Erreur lors de la désactivation.";
      window.alert(msg);
    }
  }

  // --- Rendu d'erreur ---
  if (error && !loading) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger les produits : {error.message}
      </div>
    );
  }

  return (
    <>
      {/* En-tête de page */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-text-primary">
            Produits
          </h1>
          <p className="font-body text-body-md text-text-secondary">
            Gérez l'inventaire pharmaceutique
          </p>
        </div>

        {canManage && (
          <Link
            to="/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Ajouter un produit</span>
          </Link>
        )}
      </div>

      {/* Carte tableau */}
      <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden flex flex-col">
        <ProductFilterToolbar
          search={search}
          onSearchChange={setSearch}
          categoryId={categoryId}
          onCategoryChange={setCategoryId}
          supplierId={supplierId}
          onSupplierChange={setSupplierId}
          categories={categories || []}
          suppliers={suppliers || []}
          activeChip={chip}
          onChipChange={setChip}
        />

        <ProductTable
          products={results}
          loading={loading}
          canManage={canManage}
          onDeactivate={handleDeactivate}
        />

        {/* Pagination */}
        <div className="px-5 py-3.5 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4 bg-surface-card">
          <p className="font-body text-label-md text-text-secondary">
            {total === 0
              ? "Aucun produit"
              : `Affichage de ${from} à ${to} sur ${total} produit${total > 1 ? "s" : ""}`}
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </section>
    </>
  );
}
