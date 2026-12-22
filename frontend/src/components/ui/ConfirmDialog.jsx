// ============================================================
// Boîte de confirmation (s'appuie sur Modal)
// Utilisée avant désactivation, suppression, etc.
// ============================================================
import Modal from "./Modal";

export default function ConfirmDialog({
  open,
  title = "Confirmer l'action",
  message,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-full bg-surface-card text-text-primary border border-light-outline px-4 py-2 hover:bg-light-surface-container-low disabled:opacity-60 transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">{cancelLabel}</span>
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={
              danger
                ? "inline-flex items-center justify-center rounded-full bg-status-expired-text text-white px-5 py-2 hover:bg-light-error disabled:opacity-60 transition-colors duration-state-change"
                : "inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2 hover:bg-amber-dark disabled:opacity-60 transition-colors duration-state-change"
            }
          >
            <span className="font-label text-label-lg">
              {loading ? "Traitement…" : confirmLabel}
            </span>
          </button>
        </>
      }
    >
      <p className="font-body text-body-md text-text-primary">{message}</p>
    </Modal>
  );
}
