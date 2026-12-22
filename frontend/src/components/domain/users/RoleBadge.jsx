// ============================================================
// Badge coloré pour un rôle utilisateur
// ADMIN (sombre) · GESTIONNAIRE (ambre) · PHARMACIEN (vert) · CONSULTANT (gris)
// Affiche un libellé court adapté aux tableaux
// ============================================================
const STYLES = {
  ADMIN: "bg-dark-feature text-on-dark-feature",
  GESTIONNAIRE: "bg-amber-soft text-amber-dark",
  PHARMACIEN: "bg-status-in-stock-bg text-status-in-stock-text",
  CONSULTANT: "bg-light-surface-container-low text-light-secondary",
};

const SHORT_LABELS = {
  ADMIN: "Admin",
  GESTIONNAIRE: "Gestionnaire",
  PHARMACIEN: "Pharmacien",
  CONSULTANT: "Consultant",
};

export default function RoleBadge({ role }) {
  const cls = STYLES[role] || STYLES.CONSULTANT;
  const label = SHORT_LABELS[role] || role || "—";
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 ${cls}`}>
      <span className="font-label text-label-sm whitespace-nowrap">{label}</span>
    </span>
  );
}
