// ============================================================
// Boutons d'action d'une ligne d'alerte
// - « Enregistrer sortie » (secondary/danger selon contexte)
// - « Réapprovisionner » (primary)
// Les deux redirigent vers /stock-movements pour une action immédiate
// ============================================================
export default function AlertRowActions({ kind, onStockOut, onRestock }) {
  const isExpired = kind === "expired";

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <button
        type="button"
        onClick={onStockOut}
        className={
          isExpired
            ? "inline-flex items-center justify-center rounded-full bg-surface-card text-status-expired-text border border-status-expired-text/30 px-4 py-2 hover:bg-status-expired-bg transition-colors duration-state-change whitespace-nowrap"
            : "inline-flex items-center justify-center rounded-full bg-surface-card text-text-primary border border-light-outline px-4 py-2 hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
        }
      >
        <span className="font-label text-label-lg">
          Enregistrer sortie (Péremption)
        </span>
      </button>

      <button
        type="button"
        onClick={onRestock}
        className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-4 py-2 shadow-sm hover:bg-amber-dark transition-colors duration-state-change whitespace-nowrap"
      >
        <span className="font-label text-label-lg">Réapprovisionner</span>
      </button>
    </div>
  );
}
