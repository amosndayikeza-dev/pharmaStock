// ============================================================
// Carte KPI (indicateur clé) du tableau de bord
// Affiche icône + libellé + grande valeur + texte secondaire
// Rendue cliquable si le prop `to` est fourni
// ============================================================
import { Link } from "react-router-dom";
import { cn } from "../../../utils/cn";

// ============================================================
// Classes CSS des tons d'icône et de hint
// ============================================================
const ICON_TONES = {
  neutral: "text-text-secondary",
  warning: "text-warm-amber",
  error: "text-light-error",
  success: "text-status-in-stock-text",
};

const HINT_TONES = {
  neutral: "text-text-secondary",
  warning: "text-amber-dark",
  error: "text-status-expired-text",
  success: "text-status-in-stock-text",
};

// ============================================================
// Composant KpiCard
// Props :
//   - icon     : nom Material Symbols
//   - label    : libellé affiché en haut
//   - value    : valeur principale (string ou nombre)
//   - hint     : texte secondaire (optionnel)
//   - hintTone : "neutral" | "warning" | "error" | "success"
//   - iconTone : idem
//   - to       : route (optionnelle) pour rendre la carte cliquable
// ============================================================
export default function KpiCard({
  icon,
  label,
  value,
  hint = "",
  hintTone = "neutral",
  iconTone = "neutral",
  to,
}) {
  const card = (
    <article className="bg-surface-card rounded-lg p-5 shadow-sm flex flex-col justify-between gap-3 h-full hover:shadow-md transition-shadow duration-state-change">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "material-symbols-outlined text-[18px]",
              ICON_TONES[iconTone]
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
          <h2 className="font-label text-label-lg text-text-primary">{label}</h2>
        </div>
        {to && (
          <span
            className="material-symbols-outlined text-[18px] text-warm-amber shrink-0"
            aria-hidden="true"
          >
            chevron_right
          </span>
        )}
      </header>

      <p className="font-display text-display-lg text-text-primary tabular-nums">
        {value}
      </p>

      {hint && (
        <p className={cn("font-body text-label-md", HINT_TONES[hintTone])}>
          {hint}
        </p>
      )}
    </article>
  );

  if (!to) return card;
  return (
    <Link to={to} className="block h-full">
      {card}
    </Link>
  );
}
