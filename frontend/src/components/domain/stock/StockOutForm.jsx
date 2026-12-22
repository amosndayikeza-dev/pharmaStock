// ============================================================
// Formulaire latéral « Enregistrer une sortie de stock »
// - Sélection du produit via Combobox
// - Indicateur du stock disponible
// - Avertissement si la quantité demandée dépasse le stock
// - Motif (VENTE, DON, CASSE, PEREMPTION, AUTRE)
// - Note libre
// ============================================================
import { useMemo, useState } from "react";
import { recordStockOut } from "../../../api/stock";
import Combobox from "../../ui/Combobox";
import { MOTIFS } from "../../../utils/constants";

// ============================================================
// Traduit une erreur API en message lisible
// ============================================================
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

export default function StockOutForm({ products = [], onSuccess }) {
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("VENTE");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Produit sélectionné (pour récupérer son stock)
  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === String(productId)),
    [products, productId]
  );
  const availableStock = selectedProduct?.stock_qty ?? 0;
  const qtyNumber = parseInt(quantity, 10) || 0;
  const exceeds = qtyNumber > availableStock;
  const invalidQty = quantity !== "" && qtyNumber <= 0;

  // Options du Combobox produits
  const productOptions = useMemo(
    () =>
      products
        .filter((p) => p.is_active)
        .map((p) => ({
          value: String(p.id),
          label: `${p.name} (${p.code})`,
        })),
    [products]
  );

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
    if (exceeds) {
      setError(
        `Stock insuffisant : demandé ${qtyNumber}, disponible ${availableStock}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      await recordStockOut({
        product: Number(productId),
        quantity: qtyNumber,
        reason,
        note: note.trim(),
      });
      // Réinitialise le formulaire après succès
      setProductId("");
      setQuantity("");
      setReason("VENTE");
      setNote("");
      onSuccess?.();
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    !submitting && productId && qtyNumber > 0 && !exceeds && !invalidQty;

  return (
    <aside
      aria-labelledby="stock-out-title"
      className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-subtle">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-amber-soft flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-[18px] text-warm-amber"
              aria-hidden="true"
            >
              north_east
            </span>
          </div>
          <h2
            id="stock-out-title"
            className="font-headline text-title-lg text-text-primary"
          >
            Enregistrer une sortie
          </h2>
        </div>
        <span className="inline-flex items-center rounded-full bg-status-expired-bg text-status-expired-text px-2.5 py-0.5">
          <span className="font-label text-label-sm whitespace-nowrap">SORTIE</span>
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded bg-status-expired-bg text-status-expired-text px-3 py-2 flex items-start gap-2"
        >
          <span
            className="material-symbols-outlined text-[18px] shrink-0 mt-0.5"
            aria-hidden="true"
          >
            error
          </span>
          <p className="font-body text-body-md">{error}</p>
        </div>
      )}

      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <Combobox
          label="Produit"
          value={productId}
          onChange={setProductId}
          options={productOptions}
          placeholder="Rechercher un produit..."
          required
        />

        {/* Indicateur du stock */}
        <div className="rounded bg-surface-canvas border border-border-subtle px-3 py-2 flex items-center justify-between gap-2">
          <span className="font-body text-body-md text-text-secondary">
            Stock disponible
          </span>
          <span className="font-label text-label-lg text-text-primary tabular-nums">
            {selectedProduct ? `${availableStock} unités` : "—"}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="out-quantity"
            className="flex items-center gap-1 font-label text-label-lg text-text-primary"
          >
            Quantité
            <span className="text-light-error" aria-hidden="true">*</span>
          </label>
          <input
            id="out-quantity"
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0"
            className="w-full rounded bg-surface-card border border-light-outline px-3 py-2 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>

        {/* Avertissement de dépassement */}
        {exceeds && (
          <div
            role="alert"
            className="rounded bg-status-low-stock-bg border border-warm-amber px-3 py-2.5 flex items-start gap-2.5"
          >
            <span
              className="material-symbols-outlined text-[18px] text-status-low-stock-text shrink-0 mt-0.5"
              aria-hidden="true"
            >
              warning
            </span>
            <p className="font-body text-body-md text-status-low-stock-text">
              La quantité demandée ({qtyNumber}) dépasse le stock disponible (
              {availableStock} unités).
            </p>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="out-reason"
            className="font-label text-label-lg text-text-primary"
          >
            Motif
          </label>
          <select
            id="out-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded bg-surface-card border border-light-outline px-3 py-2 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            {Object.entries(MOTIFS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="out-note"
            className="font-label text-label-lg text-text-primary"
          >
            Note
          </label>
          <textarea
            id="out-note"
            rows="2"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="N° d'ordonnance, numéro de lot ou remarque..."
            className="w-full rounded bg-surface-card border border-light-outline px-3 py-2 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
        >
          <span className="font-label text-label-lg">
            {submitting ? "Enregistrement…" : "Confirmer la sortie"}
          </span>
        </button>
      </form>
    </aside>
  );
}
