// ============================================================
// En-tête de la fiche produit
// - Breadcrumb retour
// - Titre + code + badge de statut
// - Boutons : Modifier / Désactiver / Enregistrer sortie
// ============================================================
import { Link } from "react-router-dom";
import ProductStatusBadge from "../products/ProductStatusBadge";

export default function ProductHeader({
  product,
  canManage,
  canStockOut,
  onDeactivate,
  onStockOut,
}) {
  return (
    <div className="flex flex-col gap-3">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors duration-state-change w-fit"
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          arrow_back
        </span>
        <span className="font-label text-label-md">Retour aux produits</span>
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-headline text-headline-lg text-text-primary">
            {product.name}
          </h1>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low text-light-secondary font-mono text-label-md tabular-nums">
            {product.code}
          </span>
          <ProductStatusBadge status={product.stock_status} />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canManage && (
            <Link
              to={`/products/${product.id}/edit`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-card text-text-primary border border-border-subtle px-4 py-2 hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px] text-text-secondary"
                aria-hidden="true"
              >
                edit
              </span>
              <span className="font-label text-label-md">Modifier</span>
            </Link>
          )}

          {canManage && product.is_active && (
            <button
              type="button"
              onClick={onDeactivate}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-card text-light-error border border-border-subtle px-4 py-2 hover:bg-status-expired-bg transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                block
              </span>
              <span className="font-label text-label-md">Désactiver</span>
            </button>
          )}

          {canStockOut && (
            <button
              type="button"
              onClick={onStockOut}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2 shadow-sm hover:bg-amber-dark transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                output
              </span>
              <span className="font-label text-label-lg">
                Enregistrer une sortie
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
