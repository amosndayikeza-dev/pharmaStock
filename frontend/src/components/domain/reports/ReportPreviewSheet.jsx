// ============================================================
// Aperçu du rapport PDF généré (iframe)
// Affiche loading / erreur / PDF
// ============================================================
export default function ReportPreviewSheet({ blobUrl, loading, error }) {
  return (
    <div className="rounded-md bg-surface-canvas border border-border-subtle p-6">
      <div className="bg-surface-card border border-light-outline shadow-sm max-w-4xl mx-auto">
        {loading && (
          <div className="h-[640px] flex flex-col items-center justify-center gap-3 text-text-secondary">
            <span
              className="material-symbols-outlined text-[32px] text-warm-amber animate-pulse"
              aria-hidden="true"
            >
              description
            </span>
            <span className="font-body text-body-md">
              Génération du rapport en cours…
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="h-[640px] flex flex-col items-center justify-center gap-3 text-status-expired-text px-6 text-center">
            <span
              className="material-symbols-outlined text-[32px]"
              aria-hidden="true"
            >
              error
            </span>
            <span className="font-body text-body-md">{error}</span>
          </div>
        )}

        {!loading && !error && blobUrl && (
          <iframe
            title="Aperçu du rapport"
            src={blobUrl}
            className="w-full h-[640px] rounded-lg"
          />
        )}

        {!loading && !error && !blobUrl && (
          <div className="h-[640px] flex items-center justify-center text-text-secondary font-body text-body-md">
            Sélectionnez un rapport pour afficher l'aperçu.
          </div>
        )}
      </div>
    </div>
  );
}
