// ============================================================
// Carte d'informations produit
// Grille d'attributs (catégorie, fournisseur, prix, seuil, péremption)
// + description libre
// ============================================================
import { formatCurrency, formatDate } from "../../../utils/format";
import ValidityBadge from "./ValidityBadge";

// ============================================================
// Sous-composant : item d'information (icône + label + valeur)
// ============================================================
function InfoItem({ icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded bg-light-surface-container-low flex items-center justify-center shrink-0">
        <span
          className="material-symbols-outlined text-[18px] text-light-secondary"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="font-label text-label-sm text-text-secondary">
          {label}
        </span>
        <div className="font-label text-label-lg text-text-primary">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function ProductInfoCard({ product }) {
  return (
    <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col justify-between gap-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-headline text-title-lg text-text-primary">
          Informations du produit
        </h2>
        {product.updated_at && (
          <span className="font-label text-label-sm text-text-secondary">
            Mis à jour le {formatDate(product.updated_at)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        <InfoItem icon="category" label="Catégorie">
          {product.category_name || "—"}
        </InfoItem>

        <InfoItem icon="local_shipping" label="Fournisseur">
          {product.supplier_name || "—"}
        </InfoItem>

        <InfoItem icon="sell" label="Prix unitaire">
          <span className="tabular-nums">
            {formatCurrency(product.unit_price)}
          </span>
        </InfoItem>

        <InfoItem icon="notifications_active" label="Seuil de réapprovisionnement">
          <span className="tabular-nums">{product.reorder_level} unités</span>
        </InfoItem>

        <div className="sm:col-span-2">
          <InfoItem icon="event" label="Date de péremption">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tabular-nums">
                {product.expiry_date ? formatDate(product.expiry_date) : "—"}
              </span>
              <ValidityBadge expiryDate={product.expiry_date} />
            </div>
          </InfoItem>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-4 flex flex-col gap-1.5">
        <span className="font-label text-label-sm text-text-secondary">
          Description
        </span>
        <p className="font-body text-body-md text-text-primary leading-relaxed">
          {product.description || "Aucune description enregistrée."}
        </p>
      </div>
    </section>
  );
}
