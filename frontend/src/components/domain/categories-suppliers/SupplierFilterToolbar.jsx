// ============================================================
// Barre de recherche + filtre de statut pour les fournisseurs
// ============================================================
const FILTERS = [
  { id: "all", label: "Tous" },
  { id: "active", label: "Actifs" },
  { id: "inactive", label: "Inactifs" },
];

export default function SupplierFilterToolbar({
  search,
  onSearchChange,
  filter,
  onFilterChange,
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex items-center">
        <span
          className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3.5 pointer-events-none"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="search"
          placeholder="Rechercher un fournisseur..."
          aria-label="Rechercher des fournisseurs"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-64 rounded-full bg-surface-canvas border border-border-subtle pl-10 pr-4 py-2 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
        />
      </div>

      <div
        className="inline-flex items-center gap-1.5"
        role="group"
        aria-label="Filtrer les fournisseurs par statut"
      >
        {FILTERS.map((f) => {
          const isActive = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onFilterChange(f.id)}
              className={
                isActive
                  ? "rounded-full px-3.5 py-1.5 border border-warm-amber bg-amber-soft text-amber-dark font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
                  : "rounded-full px-3.5 py-1.5 border border-border-subtle bg-surface-card text-text-secondary hover:bg-surface-canvas font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
              }
            >
              {f.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
