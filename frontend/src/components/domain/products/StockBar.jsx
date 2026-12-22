// ============================================================
// Barre de progression du stock (14 × 6 px)
// Couleur selon le statut, largeur proportionnelle au seuil
// ============================================================
const COLOR_MAP = {
  IN_STOCK: "bg-status-in-stock-text",
  LOW_STOCK: "bg-warm-amber",
  EXPIRING: "bg-warm-amber",
  EXPIRED: "bg-light-error",
  INACTIVE: "bg-light-outline",
};

export default function StockBar({ stockQty, reorderLevel, status }) {
  const qty = Number(stockQty) || 0;
  const ref = Math.max((Number(reorderLevel) || 0) * 4, 1);
  const ratio = Math.min(qty / ref, 1);
  const width = qty > 0 ? Math.max(ratio * 100, 8) : 0;

  return (
    <div
      className="w-14 h-1.5 rounded-full bg-light-surface-container-low overflow-hidden"
      aria-hidden="true"
    >
      {width > 0 && (
        <div
          className={`h-full rounded-full ${COLOR_MAP[status] || "bg-light-outline"}`}
          style={{ width: `${width}%` }}
        />
      )}
    </div>
  );
}
