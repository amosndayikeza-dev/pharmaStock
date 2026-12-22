// ============================================================
// Tableau des produits
// Gère les états loading / vide / liste
// ============================================================
import ProductRow from "./ProductRow";

export default function ProductTable({ products, loading, canManage, onDeactivate }) {
  if (loading) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Chargement…
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Aucun produit trouvé.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border-subtle bg-surface-canvas">
            {[
              "Code",
              "Nom du produit",
              "Catégorie",
              "Fournisseur",
              "Stock",
              "Prix unitaire",
              "Date de péremption",
              "Statut",
            ].map((label) => (
              <th
                key={label}
                scope="col"
                className="px-3 py-3.5 whitespace-nowrap"
              >
                <span className="font-label text-label-sm uppercase tracking-wider text-text-secondary">
                  {label}
                </span>
              </th>
            ))}
            <th
              scope="col"
              className="px-3 py-3.5 text-right whitespace-nowrap"
            >
              <span className="font-label text-label-sm uppercase tracking-wider text-text-secondary">
                Actions
              </span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {products.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              canManage={canManage}
              onDeactivate={onDeactivate}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
