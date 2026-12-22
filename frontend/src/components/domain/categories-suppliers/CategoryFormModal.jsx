// ============================================================
// Modale de création / modification d'une catégorie
// Champs : nom (requis), description
// ============================================================
import { useEffect, useState } from "react";
import Modal from "../../ui/Modal";

export default function CategoryFormModal({
  open,
  initialData,
  onClose,
  onSubmit,
  submitting = false,
  error = "",
}) {
  const isEdit = Boolean(initialData?.id);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(initialData?.name || "");
    setDescription(initialData?.description || "");
    setLocalError("");
  }, [open, initialData]);

  function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");
    if (!name.trim()) {
      setLocalError("Le nom de la catégorie est requis.");
      return;
    }
    onSubmit({ name: name.trim(), description: description.trim() });
  }

  const displayError = localError || error;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Modifier la catégorie" : "Nouvelle catégorie"}
      size="md"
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
            form="category-form"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">
              {submitting ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer la catégorie"}
            </span>
          </button>
        </>
      }
    >
      <form id="category-form" onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        {displayError && (
          <div className="rounded bg-status-expired-bg text-status-expired-text px-4 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              error
            </span>
            <span className="font-label text-label-md">{displayError}</span>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="category-name"
            className="flex items-center gap-1 font-label text-label-lg text-text-primary"
          >
            Nom
            <span className="text-light-error" aria-hidden="true">*</span>
          </label>
          <input
            id="category-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ex. Antibiotiques"
            className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="category-description"
            className="font-label text-label-lg text-text-primary"
          >
            Description
          </label>
          <textarea
            id="category-description"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description de la catégorie..."
            className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none resize-y"
          />
        </div>
      </form>
    </Modal>
  );
}
