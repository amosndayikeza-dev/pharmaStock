// ============================================================
// En-tête de page avec deux boutons d'action (Nouvelle catégorie / Nouveau fournisseur)
// ============================================================
export default function DualCtaHeader({
  title,
  subtitle,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  disabled = false,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-text-primary">{title}</h1>
        {subtitle && (
          <p className="font-body text-body-md text-text-secondary">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        {secondaryLabel && (
          <button
            type="button"
            onClick={onSecondary}
            disabled={disabled}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">{secondaryLabel}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPrimary}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">{primaryLabel}</span>
        </button>
      </div>
    </div>
  );
}
