// ============================================================
// Ligne du tableau des utilisateurs
// Colonnes : avatar + username/email, rôle, statut, date création, actions
// - Masque le bouton désactiver pour le compte connecté (self)
// ============================================================
import { formatDate, initials } from "../../../utils/format";
import RoleBadge from "./RoleBadge";

export default function UserRow({
  user,
  currentUserId,
  canManage,
  onEdit,
  onDeactivate,
  onActivate,
}) {
  const isSelf = user.id === currentUserId;
  const isAdmin = user.role === "ADMIN";

  return (
    <tr className="hover:bg-surface-canvas transition-colors duration-state-change">
      <td className="px-4 py-3.5 whitespace-nowrap">
        <div className="flex items-center gap-3">
          <span
            className={
              isAdmin
                ? "w-9 h-9 rounded-full bg-amber-soft text-amber-dark font-label text-label-md flex items-center justify-center shrink-0"
                : "w-9 h-9 rounded-full bg-light-surface-container-low text-light-secondary font-label text-label-md flex items-center justify-center shrink-0"
            }
          >
            {initials(user.username)}
          </span>
          <div className="flex flex-col">
            <span className="font-label text-label-lg text-text-primary">
              {user.username}
              {isSelf && (
                <span className="ml-2 font-body text-label-md text-text-secondary">
                  (vous)
                </span>
              )}
            </span>
            <span className="font-body text-body-md text-text-secondary">
              {user.email || "—"}
            </span>
          </div>
        </div>
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap">
        <RoleBadge role={user.role} />
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap">
        {user.is_active ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-status-in-stock-bg text-status-in-stock-text px-3 py-1">
            <span
              className="w-1.5 h-1.5 rounded-full bg-status-in-stock-text"
              aria-hidden="true"
            />
            <span className="font-label text-label-sm whitespace-nowrap">Actif</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-status-expired-bg text-status-expired-text px-3 py-1">
            <span
              className="w-1.5 h-1.5 rounded-full bg-status-expired-text"
              aria-hidden="true"
            />
            <span className="font-label text-label-sm whitespace-nowrap">Inactif</span>
          </span>
        )}
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className="font-body text-body-md text-text-secondary tabular-nums">
          {formatDate(user.created_at)}
        </span>
      </td>

      <td className="px-4 py-3.5 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => onEdit(user)}
                aria-label={`Modifier ${user.username}`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-light-surface-container-low hover:text-text-primary transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  edit
                </span>
              </button>

              {!isSelf &&
                (user.is_active ? (
                  <button
                    type="button"
                    onClick={() => onDeactivate(user)}
                    aria-label={`Désactiver ${user.username}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-status-expired-bg hover:text-status-expired-text transition-colors duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      block
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onActivate(user)}
                    aria-label={`Activer ${user.username}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-status-in-stock-bg hover:text-status-in-stock-text transition-colors duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                  </button>
                ))}
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
