// ============================================================
// Ligne de produit dans le tableau
// Affiche code, nom, catégorie, fournisseur, stock, prix, péremption,
// badge de statut et actions (modifier / désactiver)
// ============================================================
import { Link } from "react-router-dom";
import { formatCurrency, formatDate } from "../../../utils/format";
import ProductStatusBadge from "./ProductStatusBadge";
import StockBar from "./StockBar";

export default function ProductRow({ product, canManage, onDeactivate }) {
  const p = product;
  const isExpired = p.stock_status === "EXPIRED";
  const isExpiring = p.stock_status === "EXPIRING";

  return (
    <tr className="hover:bg-surface-canvas transition-colors duration-state-change">
      <td className="px-3 py-3.5 whitespace-nowrap">
        <span className="font-mono text-mono-md text-text-secondary">{p.code}</span>
      </td>

      <td className="px-3 py-3.5">
        <Link
          to={`/products/${p.id}`}
          className="font-label text-label-lg text-text-primary hover:text-light-primary transition-colors duration-state-change"
        >
          {p.name}
        </Link>
      </td>

      <td className="px-3 py-3.5">
        <span className="font-body text-body-md text-text-secondary">
          {p.category_name || "—"}
        </span>
      </td>

      <td className="px-3 py-3.5">
        <span className="font-body text-body-md text-text-secondary">
          {p.supplier_name || "—"}
        </span>
      </td>

      <td className="px-3 py-3.5 whitespace-nowrap">
        <div className="flex items-center gap-2.5">
          <span className="font-label text-label-lg text-text-primary tabular-nums w-8">
            {p.stock_qty}
          </span>
          <StockBar
            stockQty={p.stock_qty}
            reorderLevel={p.reorder_level}
            status={p.stock_status}
          />
        </div>
      </td>

      <td className="px-3 py-3.5 whitespace-nowrap">
        <span className="font-body text-body-md text-text-primary tabular-nums">
          {formatCurrency(p.unit_price)}
        </span>
      </td>

      <td className="px-3 py-3.5 whitespace-nowrap">
        {p.expiry_date ? (
          <div className="inline-flex items-center gap-1.5">
            {(isExpired || isExpiring) && (
              <span
                className={`material-symbols-outlined text-[16px] ${
                  isExpired ? "text-light-error" : "text-warm-amber"
                }`}
                aria-label={isExpired ? "Périmé" : "Bientôt périmé"}
              >
                warning
              </span>
            )}
            <span
              className={`font-body text-body-md tabular-nums ${
                isExpired ? "text-status-expired-text" : "text-text-secondary"
              }`}
            >
              {formatDate(p.expiry_date)}
            </span>
          </div>
        ) : (
          <span className="font-body text-body-md text-text-secondary">—</span>
        )}
      </td>

      <td className="px-3 py-3.5 whitespace-nowrap">
        <ProductStatusBadge status={p.stock_status} />
      </td>

      <td className="px-3 py-3.5 text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1">
          {canManage && (
            <>
              <Link
                to={`/products/${p.id}/edit`}
                aria-label={`Modifier ${p.name}`}
                className="p-1.5 rounded text-text-secondary hover:bg-light-surface-container-low hover:text-text-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  edit
                </span>
              </Link>
              <button
                type="button"
                onClick={() => onDeactivate(p)}
                aria-label={`Désactiver ${p.name}`}
                className="p-1.5 rounded text-text-secondary hover:bg-status-expired-bg hover:text-status-expired-text transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  block
                </span>
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
