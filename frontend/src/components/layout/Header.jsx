// ============================================================
// Barre supérieure : salutation + notifications + avatar
// ============================================================
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { greeting, initials } from "../../utils/format";
import { ROLES } from "../../utils/constants";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const username = user?.username || "Utilisateur";
  const roleLabel = user?.role ? ROLES[user.role] || user.role : "";

  return (
    <header className="h-16 bg-surface-card border-b border-border-subtle px-8 flex items-center justify-between gap-4 shrink-0">
      <p className="font-headline text-title-lg text-text-primary">
        {greeting()}, {username}
      </p>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-card text-text-secondary border border-border-subtle hover:bg-light-surface-container-low hover:text-text-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              notifications
            </span>
          </button>
          <span
            className="absolute top-2 right-2 inline-block w-2 h-2 rounded-full bg-warm-amber ring-2 ring-surface-card"
            aria-hidden="true"
          />
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-label="Menu du profil"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full p-1 hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="w-9 h-9 rounded-full bg-amber-soft text-amber-dark font-label text-label-md flex items-center justify-center">
              {initials(username)}
            </span>
            <span className="material-symbols-outlined text-[18px] text-text-secondary" aria-hidden="true">
              expand_more
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-surface-card border border-border-subtle rounded-md shadow-md py-1 z-50">
              <div className="px-4 py-2 border-b border-border-subtle">
                <p className="font-label text-label-lg text-text-primary truncate">{username}</p>
                <p className="font-body text-label-md text-text-secondary truncate">{roleLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/settings");
                }}
                className="w-full text-left px-4 py-2 font-body text-body-md text-text-primary hover:bg-surface-canvas flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  settings
                </span>
                Paramètres
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 font-body text-body-md text-status-expired-text hover:bg-status-expired-bg flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  logout
                </span>
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
