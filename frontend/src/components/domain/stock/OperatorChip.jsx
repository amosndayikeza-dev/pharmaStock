// ============================================================
// Chip opérateur : avatar (initiales) + nom d'utilisateur
// ============================================================
import { initials } from "../../../utils/format";

export default function OperatorChip({ username, highlight = false }) {
  if (!username) {
    return <span className="font-body text-body-md text-text-secondary">—</span>;
  }
  return (
    <div className="flex items-center gap-2">
      <span
        className={
          highlight
            ? "w-6 h-6 rounded-full bg-amber-soft text-amber-dark font-label text-label-sm flex items-center justify-center shrink-0"
            : "w-6 h-6 rounded-full bg-light-surface-container-low text-light-secondary font-label text-label-sm flex items-center justify-center shrink-0"
        }
      >
        {initials(username)}
      </span>
      <span className="font-body text-body-md text-text-primary">
        {username}
      </span>
    </div>
  );
}
