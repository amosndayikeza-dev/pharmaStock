// ============================================================
// Sidebar de navigation — entrées filtrées par rôle
// - Largeur fixe (w-60), collée à gauche
// - overflow-y-auto : si le menu dépasse la hauteur du viewport,
//   la sidebar défile toute seule (sans faire bouger le header)
// ============================================================
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { can } from "../../utils/permissions";
import { cn } from "../../utils/cn";

const NAV_MENU = [
  { to: "/dashboard", label: "Tableau de bord", icon: "dashboard", perm: null },
  { to: "/products", label: "Produits", icon: "medication", perm: "products.view" },
  { to: "/categories-suppliers", label: "Catégories", icon: "category", perm: "categories.manage" },
  { to: "/stock-movements", label: "Mouvements de stock", icon: "swap_horiz", perm: "stock.view" },
  { to: "/alerts", label: "Alertes", icon: "warning", perm: "alerts.view" },
  { to: "/reports", label: "Rapports", icon: "bar_chart", perm: "reports.view" },
  { to: "/audit-log", label: "Journal d'audit", icon: "history", perm: "audit.view" },
];

const NAV_SETTINGS = [
  { to: "/users", label: "Utilisateurs", icon: "group", perm: "users.manage" },
  { to: "/settings", label: "Paramètres", icon: "settings", perm: "settings.view" },
];

function NavItem({ to, label, icon }) {
  return (
    <li>
      <NavLink
        to={to}
        className={({ isActive }) =>
          cn(
            "flex items-center gap-3 px-3 py-2.5 rounded transition-colors duration-state-change",
            isActive
              ? "bg-amber-soft text-amber-dark font-medium"
              : "text-text-secondary hover:bg-surface-canvas hover:text-text-primary"
          )
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={cn(
                "material-symbols-outlined text-[20px]",
                isActive ? "text-warm-amber" : ""
              )}
              aria-hidden="true"
            >
              {icon}
            </span>
            <span className="font-body text-body-md">{label}</span>
          </>
        )}
      </NavLink>
    </li>
  );
}

export default function Sidebar() {
  const { user } = useAuth();
  const menuItems = NAV_MENU.filter((it) => !it.perm || can(user, it.perm));
  const settingsItems = NAV_SETTINGS.filter((it) => !it.perm || can(user, it.perm));

  return (
    <aside className="w-60 shrink-0 bg-surface-card border-r border-border-subtle flex flex-col p-4 gap-6 overflow-y-auto">
      <div className="flex items-center gap-2.5 px-3 py-2">
        <div className="w-8 h-8 rounded bg-amber-soft flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px] text-warm-amber" aria-hidden="true">
            local_pharmacy
          </span>
        </div>
        <span className="font-headline text-title-lg text-text-primary">PharmaStock</span>
      </div>

      <nav aria-label="Menu principal" className="flex-1 flex flex-col gap-6">
        <div>
          <p className="font-label text-label-sm uppercase tracking-wider text-text-secondary px-3 mb-2">
            MENU
          </p>
          <ul className="flex flex-col gap-1">
            {menuItems.map((it) => (
              <NavItem key={it.to} {...it} />
            ))}
          </ul>
        </div>

        {settingsItems.length > 0 && (
          <div>
            <p className="font-label text-label-sm uppercase tracking-wider text-text-secondary px-3 mb-2">
              PARAMÈTRES
            </p>
            <ul className="flex flex-col gap-1">
              {settingsItems.map((it) => (
                <NavItem key={it.to} {...it} />
              ))}
            </ul>
          </div>
        )}
      </nav>
    </aside>
  );
}
