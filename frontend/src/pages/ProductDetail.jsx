// ============================================================
// Page Fiche produit
// Route : /products/:id
// - Charge le produit + ses mouvements
// - Affiche header, infos, résumé stock, historique, évolution
// - Actions : Modifier / Désactiver / Enregistrer sortie
// ============================================================
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useApi } from "../hooks/useApi";
import { can } from "../utils/permissions";
import {
  deactivateProduct,
  getProduct,
} from "../api/products";
import { fetchAllMovements } from "../api/stock";

import ProductHeader from "../components/domain/product-detail/ProductHeader";
import ProductInfoCard from "../components/domain/product-detail/ProductInfoCard";
import StockSummaryCard from "../components/domain/product-detail/StockSummaryCard";
import MovementHistoryTable from "../components/domain/product-detail/MovementHistoryTable";
import StockEvolutionChart, {
  computeEvolutionPoints,
} from "../components/domain/product-detail/StockEvolutionChart";
import ConfirmDialog from "../components/ui/ConfirmDialog";

// ============================================================
// Transforme une erreur API en message lisible
// ============================================================
function formatApiError(err) {
  const data = err?.response?.data;
  if (!data) return err.message || "Erreur inconnue.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const parts = [];
  for (const [k, v] of Object.entries(data)) {
    parts.push(`${k} : ${Array.isArray(v) ? v[0] : String(v)}`);
  }
  return parts.join(" — ") || "Erreur de validation.";
}

// ============================================================
// Page
// ============================================================
export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = can(user, "products.manage");
  const canStockOut = can(user, "stock.out");

  const [confirmDeactivate, setConfirmDeactivate] = useState({
    open: false,
    loading: false,
  });

  // ---- Produit ----
  const {
    data: product,
    loading: loadingProduct,
    error: productError,
    refetch: refetchProduct,
  } = useApi(() => getProduct(id), [id]);

  // ---- Mouvements du produit ----
  const {
    data: movements,
    loading: loadingMovements,
    refetch: refetchMovements,
  } = useApi(() => fetchAllMovements({ product: id }), [id]);

  // ---- Points d'évolution (calculés depuis les mouvements) ----
  const evolutionPoints = useMemo(
    () => computeEvolutionPoints(movements || []),
    [movements]
  );

  // ---- Actions ----
  async function handleConfirmDeactivate() {
    if (!product) return;
    setConfirmDeactivate((c) => ({ ...c, loading: true }));
    try {
      await deactivateProduct(product.id);
      setConfirmDeactivate({ open: false, loading: false });
      refetchProduct();
      refetchMovements();
    } catch (e) {
      window.alert(formatApiError(e));
      setConfirmDeactivate((c) => ({ ...c, loading: false }));
    }
  }

  function handleStockOut() {
    navigate("/stock-movements");
  }

  // ---- Étapes de rendu ----
  if (loadingProduct) {
    return (
      <div className="flex items-center justify-center py-16 text-text-secondary font-body">
        Chargement du produit…
      </div>
    );
  }

  if (productError) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger le produit : {productError.message}
      </div>
    );
  }

  if (!product) return null;

  return (
    <>
      {/* En-tête */}
      <ProductHeader
        product={product}
        canManage={canManage}
        canStockOut={canStockOut}
        onDeactivate={() =>
          setConfirmDeactivate({ open: true, loading: false })
        }
        onStockOut={handleStockOut}
      />

      {/* Grille 2 colonnes : infos + résumé stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <ProductInfoCard product={product} />
        </div>
        <div className="lg:col-span-5">
          <StockSummaryCard product={product} />
        </div>
      </div>

      {/* Grille 2 colonnes : historique + évolution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <MovementHistoryTable
            movements={movements || []}
            loading={loadingMovements}
          />
        </div>
        <div className="lg:col-span-5">
          <StockEvolutionChart
            points={evolutionPoints}
            reorderLevel={product.reorder_level}
          />
        </div>
      </div>

      {/* Confirmation désactivation */}
      <ConfirmDialog
        open={confirmDeactivate.open}
        title="Désactiver le produit"
        message={
          product
            ? `Désactiver « ${product.name} » ? Il ne pourra plus être utilisé dans les mouvements tant qu'il restera inactif.`
            : ""
        }
        confirmLabel="Désactiver"
        danger
        loading={confirmDeactivate.loading}
        onConfirm={handleConfirmDeactivate}
        onCancel={() =>
          setConfirmDeactivate({ open: false, loading: false })
        }
      />
    </>
  );
}
