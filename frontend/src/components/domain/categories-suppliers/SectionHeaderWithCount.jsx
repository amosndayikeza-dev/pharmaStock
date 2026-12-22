// ============================================================
// En-tête de section d'une carte (icône + titre + sous-titre + compteur)
// Utilisé dans les cartes Catégories et Fournisseurs
// ============================================================
export default function SectionHeaderWithCount({
  icon,
  title,
  subtitle,
  count,
  countLabel,
  extra,
}) {
  return (
    <div className="px-6 py-4 border-b border-border-subtle flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded bg-amber-soft flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px] text-warm-amber" aria-hidden="true">
            {icon}
          </span>
        </div>
        <div className="flex flex-col">
          <h2 className="font-headline text-title-lg text-text-primary">{title}</h2>
          {subtitle && (
            <p className="font-body text-body-md text-text-secondary">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {extra}
        {typeof count === "number" && (
          <span className="inline-flex items-center rounded-full bg-light-surface-container-low text-light-secondary px-3 py-1">
            <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
              {count} {countLabel}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
