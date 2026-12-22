// ============================================================
// Modale de création / modification d'un fournisseur
// Champs : nom, contact, téléphone, email, adresse, statut actif
// ============================================================
import { useEffect, useState } from "react";
import Modal from "../../ui/Modal";

export default function SupplierFormModal({
  open,
  initialData,
  onClose,
  onSubmit,
  submitting = false,
  error = "",
}) {
  const isEdit = Boolean(initialData?.id);

  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(initialData?.name || "");
    setContactName(initialData?.contact_name || "");
    setPhone(initialData?.phone || "");
    setEmail(initialData?.email || "");
    setAddress(initialData?.address || "");
    setIsActive(initialData?.is_active !== false);
    setLocalError("");
  }, [open, initialData]);

  function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");
    if (!name.trim()) {
      setLocalError("Le nom du fournisseur est requis.");
      return;
    }
    onSubmit({
      name: name.trim(),
      contact_name: contactName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      is_active: isActive,
    });
  }

  const displayError = localError || error;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Modifier le fournisseur" : "Nouveau fournisseur"}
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
            form="supplier-form"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">
              {submitting ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer le fournisseur"}
            </span>
          </button>
        </>
      }
    >
      <form id="supplier-form" onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        {displayError && (
          <div className="rounded bg-status-expired-bg text-status-expired-text px-4 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              error
            </span>
            <span className="font-label text-label-md">{displayError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="supplier-name"
              className="flex items-center gap-1 font-label text-label-lg text-text-primary"
            >
              Nom du fournisseur
              <span className="text-light-error" aria-hidden="true">*</span>
            </label>
            <input
              id="supplier-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex. MedSupply SARL"
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="supplier-contact"
              className="font-label text-label-lg text-text-primary"
            >
              Personne de contact
            </label>
            <input
              id="supplier-contact"
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="ex. Jean Ndayishimiye"
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="supplier-phone"
              className="font-label text-label-lg text-text-primary"
            >
              Téléphone
            </label>
            <input
              id="supplier-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+257 22 00 00 00"
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="supplier-email"
              className="font-label text-label-lg text-text-primary"
            >
              Email
            </label>
            <input
              id="supplier-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@fournisseur.local"
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="supplier-address"
              className="font-label text-label-lg text-text-primary"
            >
              Adresse
            </label>
            <textarea
              id="supplier-address"
              rows="2"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Rue, ville, pays"
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none resize-y"
            />
          </div>
        </div>

        {/* Toggle actif */}
        <div className="rounded-md bg-surface-canvas border border-border-subtle px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-label text-label-lg text-text-primary">
              Fournisseur actif
            </span>
            <span className="font-body text-body-md text-text-secondary">
              Un fournisseur inactif ne peut plus recevoir de nouvelles entrées.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            aria-label="Statut du fournisseur"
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
      </form>
    </Modal>
  );
}
