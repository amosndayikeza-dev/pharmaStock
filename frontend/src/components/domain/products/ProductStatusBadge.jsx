// ============================================================
// Badge coloré du statut d'un produit
// Variantes : IN_STOCK, LOW_STOCK, EXPIRING, EXPIRED, INACTIVE
// ============================================================
import { STOCK_STATUS } from "../../../utils/constants";

const STYLE_MAP = {
  success: "bg-status-in-stock-bg text-status-in-stock-text",
  warning: "bg-status-low-stock-bg text-status-low-stock-text",
  error: "bg-status-expired-bg text-status-expired-text",
  neutral: "bg-light-surface-container-low text-light-secondary",
};

const DOT_MAP = {
  success: "bg-status-in-stock-text",
  warning: "bg-warm-amber",
  error: "bg-status-expired-text",
  neutral: "bg-light-secondary",
};

export default function ProductStatusBadge({ status }) {
  const info = STOCK_STATUS[status] || STOCK_STATUS.IN_STOCK;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${STYLE_MAP[info.variant]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${DOT_MAP[info.variant]}`}
        aria-hidden="true"
      />
      <span className="font-label text-label-sm">{info.label}</span>
    </span>
  );
}
