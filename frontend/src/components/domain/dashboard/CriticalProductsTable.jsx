// ============================================================
// Tableau compact des produits critiques du tableau de bord
// Affiche nom, stock, date de péremption et badge de statut
// ============================================================
import { Link } from "react-router-dom";
import { formatDate } from "../../../utils/format";
import { STOCK_STATUS } from "../../../utils/constants";

// ============================================================
// Sous-composant : badge de statut coloré
// ============================================================
function StatusBadge({ status }) {
  const info = STOCK_STATUS[status] || STOCK_STATUS.IN_STOCK;

  const styleMap = {
    success: "bg-status-in-stock-bg text-status-in-stock-text",
    warning: "bg-status-low-stock-bg text-status-low-stock-text",
    error: "bg-status-expired-bg text-status-expired-text",
    neutral: "bg-light-surface-container-low text-light-secondary",
  };

  const dotMap = {
    success: "bg-status-in-stock-text",
    warning: "bg-warm-amber",
    error: "bg-status-expired-text",
    neutral: "bg-light-secondary",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${styleMap[info.variant]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${dotMap[info.variant]}`}
        aria-hidden="true"
      />
      <span className="font-label text-label-sm">{info.label}</span>
    </span>
  );
}

// ============================================================
// Composant CriticalProductsTable
// Props :
//   - products : liste de produits (déjà filtrés côté page)
// ============================================================
export default function CriticalProductsTable({ products = [] }) {
  return (
    <div className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden flex flex-col h-full">
      <header className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-4">
        <h2 className="font-headline text-title-lg text-text-primary">
          Produits critiques
        </h2>
        <Link
          to="/products"
          className="font-label text-label-lg text-light-primary hover:text-amber-dark transition-colors duration-state-change"
        >
          Voir tout
        </Link>
      </header>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-canvas">
              <th className="px-3.5 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary">
                Produit
              </th>
              <th className="px-3 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary">
                Stock
              </th>
              <th className="px-3 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary">
                Péremption
              </th>
              <th className="px-3.5 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary">
                Statut
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan="4"
                  className="px-4 py-8 text-center font-body text-body-md text-text-secondary"
                >
                  Aucun produit critique 🎉
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-surface-canvas transition-colors duration-state-change"
                >
                  <td className="px-3.5 py-3.5 font-label text-label-lg text-text-primary">
                    {p.name}
                  </td>
                  <td className="px-3 py-3.5 font-body text-body-md text-text-primary tabular-nums">
                    {p.stock_qty}
                  </td>
                  <td className="px-3 py-3.5 font-body text-body-md text-text-secondary tabular-nums whitespace-nowrap">
                    {p.expiry_date ? formatDate(p.expiry_date) : "—"}
                  </td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap">
                    <StatusBadge status={p.stock_status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
