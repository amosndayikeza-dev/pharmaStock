// ============================================================
// Modale de création / modification d'un utilisateur
// - Création : username, email, rôle, mot de passe, actif
// - Édition  : email, rôle, actif (username en lecture seule,
//              pas de champ mot de passe)
// ============================================================
import { useEffect, useState } from "react";
import Modal from "../../ui/Modal";

const ROLE_OPTIONS = [
  { value: "ADMIN", label: "Administrateur" },
  { value: "GESTIONNAIRE", label: "Gestionnaire de stock" },
  { value: "PHARMACIEN", label: "Pharmacien / Vendeur" },
  { value: "CONSULTANT", label: "Consultant" },
];

export default function AddUserForm({
  open,
  initialData,
  onClose,
  onSubmit,
  submitting = false,
  error = "",
}) {
  const isEdit = Boolean(initialData?.id);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("PHARMACIEN");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!open) return;
    setUsername(initialData?.username || "");
    setEmail(initialData?.email || "");
    setRole(initialData?.role || "PHARMACIEN");
    setPassword("");
    setShowPassword(false);
    setIsActive(initialData?.is_active !== false);
    setLocalError("");
  }, [open, initialData]);

  function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");

    if (!isEdit && !username.trim()) {
      setLocalError("Le nom d'utilisateur est requis.");
      return;
    }
    if (!email.trim()) {
      setLocalError("L'adresse e-mail est requise.");
      return;
    }
    if (!role) {
      setLocalError("Le rôle est requis.");
      return;
    }
    if (!isEdit && password.length < 8) {
      setLocalError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (isEdit) {
      onSubmit({
        email: email.trim(),
        role,
        is_active: isActive,
      });
    } else {
      onSubmit({
        username: username.trim(),
        email: email.trim(),
        role,
        password,
        is_active: isActive,
      });
    }
  }

  const displayError = localError || error;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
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
            form="user-form"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">
              {submitting
                ? "Enregistrement…"
                : isEdit
                ? "Enregistrer"
                : "Créer l'utilisateur"}
            </span>
          </button>
        </>
      }
    >
      <form
        id="user-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
        noValidate
      >
        {displayError && (
          <div className="rounded bg-status-expired-bg text-status-expired-text px-4 py-3 flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              error
            </span>
            <span className="font-label text-label-md">{displayError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="user-username"
              className="flex items-center gap-1 font-label text-label-lg text-text-primary"
            >
              Nom d'utilisateur
              {!isEdit && (
                <span className="text-light-error" aria-hidden="true">
                  *
                </span>
              )}
            </label>
            <input
              id="user-username"
              type="text"
              required={!isEdit}
              disabled={isEdit}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ex. j.moreau"
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none disabled:bg-light-surface-container-low disabled:cursor-not-allowed"
            />
            {isEdit && (
              <span className="font-label text-label-sm text-text-secondary">
                Le nom d'utilisateur ne peut pas être modifié.
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="user-role"
              className="flex items-center gap-1 font-label text-label-lg text-text-primary"
            >
              Rôle
              <span className="text-light-error" aria-hidden="true">
                *
              </span>
            </label>
            <select
              id="user-role"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              {ROLE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="user-email"
            className="flex items-center gap-1 font-label text-label-lg text-text-primary"
          >
            Adresse e-mail
            <span className="text-light-error" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="user-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="prenom.nom@pharmastock.local"
            className="w-full rounded bg-surface-card border border-light-outline px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>

        {!isEdit && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="user-password"
              className="flex items-center gap-1 font-label text-label-lg text-text-primary"
            >
              Mot de passe temporaire
              <span className="text-light-error" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative flex items-center">
              <input
                id="user-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 caractères"
                className="w-full rounded bg-surface-card border border-light-outline pl-3.5 pr-10 py-2.5 font-mono text-mono-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
                className="absolute right-2.5 text-text-secondary hover:text-text-primary p-1"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
            <span className="font-label text-label-sm text-text-secondary">
              L'utilisateur pourra le modifier après sa première connexion.
            </span>
          </div>
        )}

        <div className="rounded-md bg-surface-canvas border border-border-subtle px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-label text-label-lg text-text-primary">
              Compte actif
            </span>
            <span className="font-body text-body-md text-text-secondary">
              Un compte inactif ne peut pas se connecter.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            aria-label="Statut du compte"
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
