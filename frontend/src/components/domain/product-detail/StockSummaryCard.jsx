// ============================================================
// Carte de résumé du stock
// - Grand chiffre = stock actuel
// - Barre de progression vs seuil de réappro
// - Encart sombre = valeur totale du stock
// ============================================================
import { formatCurrency } from "../../../utils/format";

// ============================================================
// Retourne la couleur de la barre selon le statut
// ============================================================
function barColor(status) {
  if (status === "EXPIRED") return "bg-light-error";
  if (status === "LOW_STOCK" || status === "EXPIRING") return "bg-warm-amber";
  return "bg-status-in-stock-text";
}

export default function StockSummaryCard({ product }) {
  const stock = Number(product.stock_qty) || 0;
  const reorder = Math.max(Number(product.reorder_level) || 0, 1);
  const ratio = Math.min(stock / (reorder * 4), 1);
  const percent = Math.round(ratio * 100);
  const above = Math.max(stock - reorder, 0);
  const totalValue = (Number(product.unit_price) || 0) * stock;

  return (
    <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col justify-between gap-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-headline text-title-lg text-text-primary">
          Résumé du stock
        </h2>
        {product.updated_at && (
          <span className="px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-secondary font-mono text-label-sm tabular-nums">
            MAJ {product.updated_at.slice(0, 10)}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-2.5">
        <span className="font-display text-display-lg text-text-primary tabular-nums">
          {stock}
        </span>
        <span className="font-body text-body-md text-text-secondary">
          unités en stock
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-text-secondary">
            Stock vs seuil de réapprovisionnement
          </span>
          <span className="font-label text-label-sm text-text-primary tabular-nums">
            {stock} / {product.reorder_level} min ({percent}%)
          </span>
        </div>

        <div
          className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden"
          role="progressbar"
          aria-valuenow={stock}
          aria-valuemin={0}
          aria-valuemax={product.reorder_level * 4}
        >
          <div
            className={`h-full rounded-full ${barColor(product.stock_status)}`}
            style={{ width: `${percent}%` }}
          />
        </div>

        <p className="font-body text-body-md text-text-secondary">
          {stock > product.reorder_level
            ? `${above} unité${above > 1 ? "s" : ""} au-dessus du seuil de réapprovisionnement.`
            : stock === product.reorder_level
            ? "Stock exactement au seuil de réapprovisionnement."
            : `Stock sous le seuil (${product.reorder_level - stock} unité${product.reorder_level - stock > 1 ? "s" : ""} manquante${product.reorder_level - stock > 1 ? "s" : ""}).`}
        </p>
      </div>

      <div className="bg-dark-feature text-on-dark-feature rounded-lg p-4 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-sm text-on-dark-feature/80">
            Valeur totale du stock
          </span>
          <span className="font-headline text-headline-md text-on-dark-feature tabular-nums">
            {formatCurrency(totalValue)}
          </span>
          <span className="font-label text-label-sm text-on-dark-feature/70 tabular-nums">
            {stock} unités × {formatCurrency(product.unit_price)} / unité
          </span>
        </div>
        <div className="w-11 h-11 rounded-full bg-warm-amber/20 text-warm-amber flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            payments
          </span>
        </div>
      </div>
    </section>
  );
}
