// ============================================================
// Ligne d'alerte (produit nécessitant une action)
// - Fond teinté selon la sévérité
// - Icône + nom + code + badge + métriques secondaires
// - 2 boutons d'action (voir AlertRowActions)
// ============================================================
import { formatDate } from "../../../utils/format";

// ============================================================
// Styles par type d'alerte
// ============================================================
const STYLES = {
  expired: {
    row: "bg-status-expired-bg/35",
    iconBg: "bg-status-expired-bg",
    iconColor: "text-status-expired-text",
    icon: "error",
    badge: "bg-status-expired-bg text-status-expired-text",
    badgeDot: "bg-status-expired-text",
    badgeLabel: "Périmé",
  },
  expiring: {
    row: "bg-amber-soft/60",
    iconBg: "bg-status-low-stock-bg",
    iconColor: "text-status-low-stock-text",
    icon: "warning",
    badge: "bg-status-low-stock-bg text-status-low-stock-text",
    badgeDot: "bg-warm-amber",
    badgeLabel: "Bientôt périmé",
  },
  "low-stock": {
    row: "bg-amber-soft/60",
    iconBg: "bg-status-low-stock-bg",
    iconColor: "text-status-low-stock-text",
    icon: "inventory_2",
    badge: "bg-status-low-stock-bg text-status-low-stock-text",
    badgeDot: "bg-warm-amber",
    badgeLabel: "Stock bas",
  },
  "out-of-stock": {
    row: "bg-status-expired-bg/35",
    iconBg: "bg-dark-feature",
    iconColor: "text-warm-amber",
    icon: "block",
    badge: "bg-dark-feature text-on-dark-feature",
    badgeDot: "bg-warm-amber",
    badgeLabel: "Rupture",
  },
};

// ============================================================
// Calcule la ligne secondaire (stock restant + contexte)
// ============================================================
function secondaryMetrics(kind, product) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const stockLine = `Stock restant : ${product.stock_qty} unités`;

  if (kind === "expired" && product.expiry_date) {
    const expiry = new Date(product.expiry_date);
    const days = Math.max(0, Math.round((today - expiry) / (24 * 60 * 60 * 1000)));
    return {
      stockLine,
      contextLine: `Expiré depuis ${days} jour${days > 1 ? "s" : ""} (${formatDate(product.expiry_date)})`,
      contextColor: "text-status-expired-text",
    };
  }

  if (kind === "expiring" && product.expiry_date) {
    const expiry = new Date(product.expiry_date);
    const days = Math.max(0, Math.round((expiry - today) / (24 * 60 * 60 * 1000)));
    return {
      stockLine,
      contextLine: `Expire dans ${days} jour${days > 1 ? "s" : ""} (${formatDate(product.expiry_date)})`,
      contextColor: "text-amber-dark",
    };
  }

  if (kind === "low-stock") {
    return {
      stockLine: `${stockLine} (min ${product.reorder_level})`,
      contextLine: product.expiry_date
        ? `Expire le ${formatDate(product.expiry_date)}`
        : "",
      contextColor: "text-text-secondary",
    };
  }

  if (kind === "out-of-stock") {
    return {
      stockLine: "Stock restant : 0 unités",
      contextLine: product.supplier_name
        ? `Réapprovisionnement auprès de ${product.supplier_name}`
        : "Produit en rupture",
      contextColor: "text-text-secondary",
    };
  }

  return { stockLine, contextLine: "", contextColor: "text-text-secondary" };
}

import AlertRowActions from "./AlertRowActions";

export default function AlertRow({ kind, product, onStockOut, onRestock }) {
  const st = STYLES[kind] || STYLES.expired;
  const metrics = secondaryMetrics(kind, product);

  return (
    <div
      data-alert-type={kind}
      className={`${st.row} p-5 flex flex-wrap items-center justify-between gap-4`}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          className={`w-10 h-10 rounded flex items-center justify-center shrink-0 mt-0.5 ${st.iconBg}`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${st.iconColor}`}
            aria-hidden="true"
          >
            {st.icon}
          </span>
        </div>

        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-headline text-title-md text-text-primary">
              {product.name}
            </span>
            <span className="font-mono text-mono-md text-text-secondary">
              {product.code}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 ${st.badge}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${st.badgeDot}`}
                aria-hidden="true"
              />
              <span className="font-label text-label-sm whitespace-nowrap">
                {st.badgeLabel}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-body text-body-md text-text-primary tabular-nums">
              {metrics.stockLine}
            </span>
            {metrics.contextLine && (
              <span
                className={`font-label text-label-lg tabular-nums ${metrics.contextColor}`}
              >
                {metrics.contextLine}
              </span>
            )}
          </div>
        </div>
      </div>

      <AlertRowActions
        kind={kind}
        onStockOut={() => onStockOut(product)}
        onRestock={() => onRestock(product)}
      />
    </div>
  );
}
