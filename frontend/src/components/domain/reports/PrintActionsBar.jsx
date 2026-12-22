// ============================================================
// Barre d'actions : Actualiser · Imprimer · Télécharger PDF
// ============================================================
export default function PrintActionsBar({
  onRefresh,
  onPrint,
  onDownload,
  refreshing = false,
  downloading = false,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-card text-text-primary border border-light-outline px-4 py-2 hover:bg-light-surface-container-low disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          refresh
        </span>
        <span className="font-label text-label-lg">
          {refreshing ? "Actualisation…" : "Actualiser"}
        </span>
      </button>

      <button
        type="button"
        onClick={onPrint}
        disabled={refreshing || downloading}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          print
        </span>
        <span className="font-label text-label-lg">Imprimer</span>
      </button>

      <button
        type="button"
        onClick={onDownload}
        disabled={refreshing || downloading}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-dark-feature text-on-dark-feature px-5 py-2 shadow-sm hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity duration-state-change whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          picture_as_pdf
        </span>
        <span className="font-label text-label-lg">
          {downloading ? "Téléchargement…" : "Télécharger PDF"}
        </span>
      </button>
    </div>
  );
}
