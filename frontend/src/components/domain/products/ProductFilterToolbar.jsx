// ============================================================
// Barre de recherche + filtres du tableau des produits
// - Recherche texte (debouncée côté page)
// - Sélecteurs catégorie / fournisseur
// - Chips de statut : Tous / Actifs / Stock bas / ...
// ============================================================
const CHIPS = [
  { id: "all", label: "Tous" },
  { id: "active", label: "Actifs" },
  { id: "low-stock", label: "Stock bas" },
  { id: "expiring-soon", label: "Bientôt périmés" },
  { id: "expired", label: "Périmés" },
  { id: "inactive", label: "Inactifs" },
];

export default function ProductFilterToolbar({
  search,
  onSearchChange,
  categoryId,
  onCategoryChange,
  supplierId,
  onSupplierChange,
  categories,
  suppliers,
  activeChip,
  onChipChange,
}) {
  return (
    <div className="p-5 border-b border-border-subtle flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <span
            className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            placeholder="Rechercher par nom, code, catégorie..."
            aria-label="Rechercher des produits"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-full border border-border-subtle bg-surface-canvas pl-10 pr-4 py-2 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-light-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filtrer par catégorie"
            value={categoryId}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="rounded-full border border-border-subtle bg-surface-card pl-4 pr-9 py-2 font-label text-label-md text-text-primary focus:border-light-primary focus:ring-light-primary"
          >
            <option value="">Catégorie : toutes</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par fournisseur"
            value={supplierId}
            onChange={(e) => onSupplierChange(e.target.value)}
            className="rounded-full border border-border-subtle bg-surface-card pl-4 pr-9 py-2 font-label text-label-md text-text-primary focus:border-light-primary focus:ring-light-primary"
          >
            <option value="">Fournisseur : tous</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filtrer par statut"
      >
        {CHIPS.map((c) => {
          const isActive = activeChip === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onChipChange(c.id)}
              aria-pressed={isActive}
              className={
                isActive
                  ? "inline-flex items-center rounded-full px-3.5 py-1.5 font-label text-label-md bg-amber-soft text-amber-dark border border-warm-amber transition-colors duration-state-change"
                  : "inline-flex items-center rounded-full px-3.5 py-1.5 font-label text-label-md bg-surface-card text-text-secondary border border-border-subtle hover:bg-surface-canvas transition-colors duration-state-change"
              }
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
