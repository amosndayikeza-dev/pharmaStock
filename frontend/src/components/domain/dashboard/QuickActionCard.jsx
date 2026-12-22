// ============================================================
// Carte d'action rapide (icône + titre + description)
// Rendue cliquable via le prop `to`
// ============================================================
import { Link } from "react-router-dom";

// ============================================================
// Composant QuickActionCard
// Props :
//   - icon        : nom Material Symbols
//   - title       : titre de l'action
//   - description : courte description
//   - to          : route cible (React Router)
// ============================================================
export default function QuickActionCard({ icon, title, description, to }) {
  return (
    <Link
      to={to}
      className="bg-surface-card rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow duration-state-change flex flex-col justify-between gap-4 h-full"
    >
      <div className="w-9 h-9 rounded bg-light-surface-container-low text-text-secondary flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          {icon}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-headline text-title-lg text-text-primary">
          {title}
        </h3>
        <div className="flex items-end justify-between gap-2">
          <p className="font-body text-body-md text-text-secondary">
            {description}
          </p>
          <span
            className="material-symbols-outlined text-[18px] text-warm-amber shrink-0"
            aria-hidden="true"
          >
            chevron_right
          </span>
        </div>
      </div>
    </Link>
  );
}
