// ============================================================
// Tableau des catégories
// Colonnes : Nom, Description, Nombre de produits, Actions
// ============================================================
export default function CategoryTable({
  categories,
  loading,
  canManage,
  onEdit,
}) {
  if (loading) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Chargement…
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Aucune catégorie enregistrée.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border-subtle bg-surface-canvas">
            <th className="px-6 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Nom
            </th>
            <th className="px-6 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Description
            </th>
            <th className="px-6 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Produits
            </th>
            <th className="px-6 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary text-right whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {categories.map((c) => (
            <tr
              key={c.id}
              className="hover:bg-surface-canvas transition-colors duration-state-change"
            >
              <td className="px-6 py-3.5 whitespace-nowrap">
                <div className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-outlined text-[18px] text-warm-amber"
                    aria-hidden="true"
                  >
                    folder_open
                  </span>
                  <span className="font-label text-label-lg text-text-primary">
                    {c.name}
                  </span>
                </div>
              </td>
              <td className="px-6 py-3.5">
                <span className="font-body text-body-md text-text-secondary">
                  {c.description || "—"}
                </span>
              </td>
              <td className="px-6 py-3.5 whitespace-nowrap">
                <span className="font-label text-label-lg text-text-primary tabular-nums">
                  {c.product_count ?? 0}
                </span>
              </td>
              <td className="px-6 py-3.5 text-right whitespace-nowrap">
                <div className="inline-flex items-center gap-1">
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => onEdit(c)}
                      aria-label={`Modifier ${c.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-light-surface-container-low hover:text-text-primary transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
