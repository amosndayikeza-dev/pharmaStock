// ============================================================
// Modale « Enregistrer une entrée de stock »
// Champs : produit, quantité, prix unitaire, fournisseur, note
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { recordStockIn } from "../../../api/stock";
import Modal from "../../ui/Modal";
import Combobox from "../../ui/Combobox";

function formatApiError(err) {
  const data = err?.response?.data;
  if (!data) return err.message || "Erreur inconnue.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const parts = [];
  for (const [k, v] of Object.entries(data)) {
    parts.push(`${k} : ${Array.isArray(v) ? v[0] : String(v)}`);
  }
  return parts.join(" — ") || "Erreur de validation.";
}

export default function StockInFormModal({
  open,
  products = [],
  suppliers = [],
  onClose,
  onSuccess,
}) {
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Reset à chaque ouverture
  useEffect(() => {
    if (!open) return;
    setProductId("");
    setQuantity("");
    setUnitPrice("");
    setSupplierId("");
    setNote("");
    setError("");
  }, [open]);

  const productOptions = useMemo(
    () =>
      products.map((p) => ({
        value: String(p.id),
        label: `${p.name} (${p.code})`,
      })),
    [products]
  );

  const supplierOptions = useMemo(
    () =>
      suppliers
        .filter((s) => s.is_active)
        .map((s) => ({ value: String(s.id), label: s.name })),
    [suppliers]
  );

  const qtyNumber = parseInt(quantity, 10) || 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!productId) {
      setError("Sélectionnez un produit.");
      return;
    }
    if (qtyNumber <= 0) {
      setError("La quantité doit être strictement positive.");
      return;
    }

    setSubmitting(true);
    try {
      await recordStockIn({
        product: Number(productId),
        quantity: qtyNumber,
        unit_price: unitPrice === "" ? "0" : String(unitPrice),
        supplier: supplierId ? Number(supplierId) : null,
        note: note.trim(),
      });
      onSuccess?.();
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Enregistrer une entrée de stock"
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-full bg-surface-card text-text-primary border border-light-outline px-5 py-2.5 hover:bg-light-surface-container-low disabled:opacity-60 transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Annuler</span>
          </button>
          <button
            type="submit"
            form="stock-in-form"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">
              {submitting ? "Enregistrement…" : "Confirmer l'entrée"}
            </span>
          </button>
        </>
      }
    >
      <form
        id="stock-in-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
        noValidate
      >
        {error && (
          <div className="rounded bg-status-expired-bg text-status-expired-text px-4 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              error
            </span>
            <span className="font-label text-label-md">{error}</span>
          </div>
        )}

        <Combobox
          label="Produit"
          value={productId}
          onChange={setProductId}
          options={productOptions}
          placeholder="Rechercher un produit..."
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="in-quantity"
              className="flex items-center gap-1 font-label text-label-lg text-text-primary"
            >
              Quantité
              <span className="text-light-error" aria-hidden="true">*</span>
            </label>
            <input
              id="in-quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="in-price"
              className="font-label text-label-lg text-text-primary"
            >
              Prix unitaire d'achat
            </label>
            <div className="relative flex items-center">
              <span
                className="font-label text-label-lg text-text-secondary absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              >
                FBU
              </span>
              <input
                id="in-price"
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
        </div>

        <Combobox
          label="Fournisseur (optionnel)"
          value={supplierId}
          onChange={setSupplierId}
          options={supplierOptions}
          placeholder="Rechercher un fournisseur..."
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="in-note"
            className="font-label text-label-lg text-text-primary"
          >
            Note
          </label>
          <textarea
            id="in-note"
            rows="2"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="N° de bon de commande, lot, remarque..."
            className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none resize-y"
          />
        </div>
      </form>
    </Modal>
  );
}
