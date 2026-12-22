// ============================================================
// Chip utilisateur : avatar (initiales) + nom + pastille de rôle
// L'avatar est ambre pour les admins, gris sinon (comme la maquette)
// ============================================================
import { initials } from "../../../utils/format";
import { ROLES } from "../../../utils/constants";

export default function UserChip({ username, role }) {
  if (!username) {
    return <span className="font-body text-body-md text-text-secondary">—</span>;
  }
  const isAdmin = role === "ADMIN";
  const roleLabel = ROLES[role] || role || "";

  return (
    <div className="flex items-center gap-2">
      <span
        className={
          isAdmin
            ? "w-7 h-7 rounded-full bg-amber-soft text-amber-dark font-label text-label-sm flex items-center justify-center shrink-0"
            : "w-7 h-7 rounded-full bg-light-surface-container-low text-light-secondary font-label text-label-sm flex items-center justify-center shrink-0"
        }
      >
        {initials(username)}
      </span>
      <div className="flex items-center gap-1.5">
        <span className="font-label text-label-lg text-text-primary">
          {username}
        </span>
        {roleLabel && (
          <span className="rounded-full bg-light-surface-container-low text-light-secondary px-2 py-0.5 font-label text-label-sm whitespace-nowrap">
            {roleLabel}
          </span>
        )}
      </div>
    </div>
  );
}
