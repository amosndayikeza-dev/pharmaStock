// ============================================================
// Badge de validité d'un produit selon sa date de péremption
// - Expiré : rouge "Périmé depuis X jours"
// - Bientôt périmé (≤ 90 j) : ambre "Expire dans X jours"
// - Valide : vert "Valide • X jours restants"
// ============================================================
export default function ValidityBadge({ expiryDate }) {
  if (!expiryDate) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-secondary font-label text-label-sm">
        Sans péremption
      </span>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  const days = Math.round((expiry - today) / (24 * 60 * 60 * 1000));

  if (days < 0) {
    const ago = Math.abs(days);
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-expired-bg text-status-expired-text font-label text-label-sm">
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          error
        </span>
        Périmé depuis {ago} jour{ago > 1 ? "s" : ""}
      </span>
    );
  }

  if (days <= 90) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-low-stock-bg text-status-low-stock-text font-label text-label-sm">
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          schedule
        </span>
        Expire dans {days} jour{days > 1 ? "s" : ""}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-in-stock-bg text-status-in-stock-text font-label text-label-sm">
      <span
        className="material-symbols-outlined text-[14px]"
        aria-hidden="true"
      >
        verified
      </span>
      Valide • {days} jours restants
    </span>
  );
}
