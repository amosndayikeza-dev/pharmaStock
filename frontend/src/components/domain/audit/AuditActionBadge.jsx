// ============================================================
// Badge coloré pour une action d'audit
// CREATE / UPDATE / DEACTIVATE / LOGIN / LOGOUT ...
// ============================================================
import { ACTIONS } from "../../../utils/constants";

const STYLE_MAP = {
  success: "bg-status-in-stock-bg text-status-in-stock-text",
  warning: "bg-status-low-stock-bg text-status-low-stock-text",
  error: "bg-status-expired-bg text-status-expired-text",
  neutral: "bg-light-surface-container-low text-light-secondary",
};

export default function AuditActionBadge({ action }) {
  const info = ACTIONS[action] || { label: action, variant: "neutral" };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${STYLE_MAP[info.variant]}`}
    >
      <span className="font-label text-label-sm whitespace-nowrap">
        {info.label}
      </span>
    </span>
  );
}
