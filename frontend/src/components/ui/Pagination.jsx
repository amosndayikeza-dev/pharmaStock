// ============================================================
// Contrôles de pagination (Précédent / numéros / Suivant)
// ============================================================
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  const pages = [];
  for (let i = start; i <= end; i++) pages.push(i);

  const btnBase =
    "rounded-full px-3.5 py-1.5 font-label text-label-md border transition-colors duration-state-change";
  const btnInactive =
    "bg-surface-card text-text-primary border-border-subtle hover:bg-surface-canvas disabled:opacity-50 disabled:cursor-not-allowed";
  const pageBtn =
    "w-8 h-8 rounded-full font-label text-label-md inline-flex items-center justify-center border transition-colors duration-state-change";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${btnBase} ${btnInactive}`}
      >
        Précédent
      </button>

      {start > 1 && (
        <span className="font-body text-label-md text-text-secondary px-1">…</span>
      )}

      {pages.map((n) => (
        <button
          key={n}
          type="button"
          aria-current={n === page ? "page" : undefined}
          onClick={() => onChange(n)}
          className={
            n === page
              ? `${pageBtn} bg-amber-soft text-amber-dark border-warm-amber`
              : `${pageBtn} bg-surface-card text-text-secondary border-border-subtle hover:bg-surface-canvas`
          }
        >
          {n}
        </button>
      ))}

      {end < totalPages && (
        <span className="font-body text-label-md text-text-secondary px-1">…</span>
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={`${btnBase} ${btnInactive}`}
      >
        Suivant
      </button>
    </div>
  );
}
