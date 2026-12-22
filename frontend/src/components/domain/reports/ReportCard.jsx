// ============================================================
// Carte cliquable de sélection d'un type de rapport
// - Icône + titre + description + chevron
// - État sélectionné : bordure ambre 2px
// ============================================================
export default function ReportCard({
  icon,
  title,
  description,
  selected = false,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={
        selected
          ? "h-full text-left bg-surface-card rounded-lg border-2 border-warm-amber shadow-sm p-5 flex flex-col justify-between gap-4 transition-colors duration-state-change"
          : "h-full text-left bg-surface-card rounded-lg border border-border-subtle shadow-sm p-5 flex flex-col justify-between gap-4 hover:border-warm-amber transition-colors duration-state-change"
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div className="w-9 h-9 rounded bg-amber-soft flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined text-[20px] text-warm-amber"
            aria-hidden="true"
          >
            {icon}
          </span>
        </div>
        <span
          className="material-symbols-outlined text-[18px] text-warm-amber"
          aria-hidden="true"
        >
          chevron_right
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-title-md text-text-primary">{title}</h2>
        <p className="font-body text-body-md text-text-secondary text-balance">
          {description}
        </p>
      </div>
    </button>
  );
}
