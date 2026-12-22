// ============================================================
// Formulaire de création / modification d'un produit
// - 2 colonnes selon la maquette Stitch
// - Gère les modes create et edit (champs désactivés en edit)
// - Aperçu des badges de statut
// ============================================================
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Combobox from "../../ui/Combobox";

export default function ProductForm({
  mode,
  initialData,
  categories,
  suppliers,
  onSubmit,
  submitting = false,
  error = "",
}) {
  const isEdit = mode === "edit";

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [stockQty, setStockQty] = useState("0");
  const [reorderLevel, setReorderLevel] = useState("0");
  const [expiryDate, setExpiryDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [localError, setLocalError] = useState("");

  // Préremplit en mode édition
  useEffect(() => {
    if (initialData) {
      setCode(initialData.code || "");
      setName(initialData.name || "");
      setDescription(initialData.description || "");
      setCategoryId(initialData.category ? String(initialData.category) : "");
      setSupplierId(initialData.supplier ? String(initialData.supplier) : "");
      setUnitPrice(
        initialData.unit_price != null ? String(initialData.unit_price) : ""
      );
      setStockQty(
        initialData.stock_qty != null ? String(initialData.stock_qty) : "0"
      );
      setReorderLevel(
        initialData.reorder_level != null ? String(initialData.reorder_level) : "0"
      );
      setExpiryDate(initialData.expiry_date || "");
      setIsActive(initialData.is_active !== false);
    }
  }, [initialData]);

  const categoryOptions = categories.map((c) => ({
    value: String(c.id),
    label: c.name,
  }));
  const supplierOptions = suppliers.map((s) => ({
    value: String(s.id),
    label: s.name,
  }));

  // Validation côté client
  function validate() {
    if (!isEdit && !code.trim()) return "Le code produit est requis.";
    if (!name.trim()) return "Le nom du produit est requis.";
    if (!categoryId) return "La catégorie est requise.";
    if (!supplierId) return "Le fournisseur est requis.";
    if (unitPrice !== "" && Number(unitPrice) < 0) {
      return "Le prix unitaire ne peut pas être négatif.";
    }
    return "";
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");
    const v = validate();
    if (v) {
      setLocalError(v);
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      unit_price: unitPrice === "" ? "0" : String(unitPrice),
      reorder_level: Math.max(0, parseInt(reorderLevel || "0", 10) || 0),
      expiry_date: expiryDate || null,
      category: Number(categoryId),
      supplier: Number(supplierId),
    };

    if (!isEdit) {
      payload.code = code.trim();
      payload.stock_qty = Math.max(0, parseInt(stockQty || "0", 10) || 0);
    }

    onSubmit(payload, isActive);
  }

  const displayError = localError || error;

  return (
    <>
      {/* Fil d'Ariane */}
      <div className="flex items-center gap-2">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">Produits</span>
        </Link>
        <span className="font-body text-body-md text-text-secondary">/</span>
        <span className="font-body text-body-md text-text-primary">
          {isEdit ? "Modifier le produit" : "Ajouter un produit"}
        </span>
      </div>

      {/* Carte formulaire */}
      <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm flex flex-col">
        <div className="px-6 py-5 border-b border-border-subtle flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-text-primary">
              {isEdit ? "Modifier le produit" : "Ajouter un produit"}
            </h1>
            <p className="font-body text-body-md text-text-secondary">
              {isEdit
                ? "Mettez à jour les informations du produit."
                : "Enregistrez un médicament ou un consommable avec son prix, son seuil de réapprovisionnement et sa date de péremption."}
            </p>
          </div>
          <Link
            to="/products"
            aria-label="Fermer"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-card text-text-secondary border border-border-subtle hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6" noValidate>
          {displayError && (
            <div
              role="alert"
              className="rounded bg-status-expired-bg text-status-expired-text px-4 py-3 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                error
              </span>
              <span className="font-label text-label-md">{displayError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Colonne gauche */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="code"
                  className="flex items-center gap-1 font-label text-label-lg text-text-primary"
                >
                  Code produit
                  <span className="text-light-error" aria-hidden="true">*</span>
                </label>
                <input
                  id="code"
                  name="code"
                  type="text"
                  required
                  disabled={isEdit}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="ex. MED-064"
                  className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-mono text-mono-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none disabled:bg-light-surface-container-low disabled:cursor-not-allowed"
                />
                {isEdit && (
                  <span className="font-label text-label-sm text-text-secondary">
                    Le code ne peut pas être modifié.
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="name"
                  className="flex items-center gap-1 font-label text-label-lg text-text-primary"
                >
                  Nom du produit
                  <span className="text-light-error" aria-hidden="true">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom générique ou commercial et dosage"
                  className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>

              <Combobox
                label="Catégorie"
                value={categoryId}
                onChange={setCategoryId}
                options={categoryOptions}
                placeholder="Rechercher une catégorie..."
                required
              />

              <Combobox
                label="Fournisseur"
                value={supplierId}
                onChange={setSupplierId}
                options={supplierOptions}
                placeholder="Rechercher un fournisseur..."
                required
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="description"
                  className="font-label text-label-lg text-text-primary"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Conditions de stockage, taille du conditionnement, notes de dispensation..."
                  className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none resize-y"
                />
              </div>
            </div>

            {/* Colonne droite */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="unitPrice"
                  className="font-label text-label-lg text-text-primary"
                >
                  Prix unitaire
                </label>
                <div className="relative flex items-center">
                  <span
                    className="font-label text-label-lg text-text-secondary absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    FBU
                  </span>
                  <input
                    id="unitPrice"
                    name="unitPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded bg-surface-card border border-light-outline pl-12 pr-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!isEdit && (
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="stockQty"
                      className="font-label text-label-lg text-text-primary"
                    >
                      Stock initial
                    </label>
                    <input
                      id="stockQty"
                      name="stockQty"
                      type="number"
                      min="0"
                      value={stockQty}
                      onChange={(e) => setStockQty(e.target.value)}
                      className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                    <span className="font-label text-label-sm text-text-secondary">
                      Ajustable ensuite via les mouvements de stock.
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reorderLevel"
                    className="font-label text-label-lg text-text-primary"
                  >
                    Seuil d'alerte
                  </label>
                  <input
                    id="reorderLevel"
                    name="reorderLevel"
                    type="number"
                    min="0"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(e.target.value)}
                    className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="expiryDate"
                  className="font-label text-label-lg text-text-primary"
                >
                  Date de péremption
                </label>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    calendar_today
                  </span>
                  <input
                    id="expiryDate"
                    name="expiryDate"
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full rounded bg-surface-card border border-light-outline pl-10 pr-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Toggle actif */}
              <div className="rounded-md bg-surface-canvas border border-border-subtle px-4 py-3.5 flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-lg text-text-primary">
                    Statut du produit
                  </span>
                  <span className="font-body text-body-md text-text-secondary">
                    {isEdit
                      ? "Actif : visible dans les stocks. Inactif : retiré."
                      : "Les produits actifs apparaissent dans les stocks et la dispensation."}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  aria-label="Statut du produit"
                  onClick={() => setIsActive((v) => !v)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-state-change ${
                    isActive ? "bg-warm-amber" : "bg-light-surface-container"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface-card shadow-sm transition-transform duration-state-change ${
                      isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Aperçu des badges */}
              <div className="rounded-md bg-surface-canvas border border-border-subtle p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm uppercase tracking-wider text-text-secondary">
                    Aperçu des badges
                  </span>
                  <span className="font-body text-body-md text-text-secondary">
                    Affichage tableau
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-status-expired-bg text-status-expired-text px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-expired-text" aria-hidden="true" />
                    <span className="font-label text-label-sm">Périmé</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-status-low-stock-bg text-status-low-stock-text px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-warm-amber" aria-hidden="true" />
                    <span className="font-label text-label-sm">Stock bas</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-status-in-stock-bg text-status-in-stock-text px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-in-stock-text" aria-hidden="true" />
                    <span className="font-label text-label-sm">Actif</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Pied du formulaire */}
          <div className="pt-5 border-t border-border-subtle flex flex-wrap items-center justify-end gap-3">
            <Link
              to="/products"
              className="inline-flex items-center justify-center rounded-full bg-surface-card text-text-primary border border-light-outline px-5 py-2.5 hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Annuler</span>
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">
                {submitting
                  ? "Enregistrement…"
                  : isEdit
                  ? "Enregistrer les modifications"
                  : "Enregistrer le produit"}
              </span>
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
