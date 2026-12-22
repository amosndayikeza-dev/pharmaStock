// ============================================================
// Tableau des fournisseurs
// Colonnes : Nom, Contact, Téléphone, Email, Produits actifs, Statut, Actions
// ============================================================
export default function SupplierTable({
  suppliers,
  loading,
  canManage,
  productCounts = {},
  onEdit,
  onDeactivate,
  onActivate,
}) {
  if (loading) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Chargement…
      </div>
    );
  }

  if (!suppliers || suppliers.length === 0) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Aucun fournisseur ne correspond aux filtres.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border-subtle bg-surface-canvas">
            {[
              "Fournisseur",
              "Contact",
              "Téléphone",
              "Email",
              "Produits actifs",
              "Statut",
            ].map((label) => (
              <th
                key={label}
                className="px-3 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap"
              >
                {label}
              </th>
            ))}
            <th className="px-3 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary text-right whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {suppliers.map((s) => (
            <tr
              key={s.id}
              className="hover:bg-surface-canvas transition-colors duration-state-change"
            >
              <td className="px-3 py-3.5 whitespace-nowrap">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      s.is_active ? "text-warm-amber" : "text-text-secondary"
                    }`}
                    aria-hidden="true"
                  >
                    local_shipping
                  </span>
                  <span className="font-label text-label-lg text-text-primary">
                    {s.name}
                  </span>
                </div>
              </td>

              <td className="px-3 py-3.5 whitespace-nowrap">
                <span className="font-body text-body-md text-text-primary">
                  {s.contact_name || "—"}
                </span>
              </td>

              <td className="px-3 py-3.5 whitespace-nowrap">
                <span className="font-body text-body-md text-text-secondary tabular-nums">
                  {s.phone || "—"}
                </span>
              </td>

              <td className="px-3 py-3.5 whitespace-nowrap">
                <span className="font-body text-body-md text-text-secondary">
                  {s.email || "—"}
                </span>
              </td>

              <td className="px-3 py-3.5 whitespace-nowrap">
                <span
                  className={`font-label text-label-lg tabular-nums ${
                    s.is_active ? "text-text-primary" : "text-text-secondary"
                  }`}
                >
                  {productCounts[s.id] || 0}
                </span>
              </td>

              <td className="px-3 py-3.5 whitespace-nowrap">
                {s.is_active ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-status-in-stock-bg text-status-in-stock-text px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-in-stock-text" aria-hidden="true" />
                    <span className="font-label text-label-sm">Actif</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low text-light-secondary px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-light-secondary" aria-hidden="true" />
                    <span className="font-label text-label-sm">Inactif</span>
                  </span>
                )}
              </td>

              <td className="px-3 py-3.5 text-right whitespace-nowrap">
                <div className="inline-flex items-center gap-1">
                  {canManage && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEdit(s)}
                        aria-label={`Modifier ${s.name}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-light-surface-container-low hover:text-text-primary transition-colors duration-state-change"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          edit
                        </span>
                      </button>
                      {s.is_active ? (
                        <button
                          type="button"
                          onClick={() => onDeactivate(s)}
                          aria-label={`Désactiver ${s.name}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-status-expired-bg hover:text-status-expired-text transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            block
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onActivate(s)}
                          aria-label={`Activer ${s.name}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-status-in-stock-bg hover:text-status-in-stock-text transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            check_circle
                          </span>
                        </button>
                      )}
                    </>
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
