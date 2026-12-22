// ============================================================
// Carte "Paramètres du profil"
// - Avatar + nom + badge de rôle
// - Username (readonly), rôle (readonly), email (éditable)
// - Section "Changer le mot de passe"
// ============================================================
import { initials } from "../../../utils/format";
import { ROLES } from "../../../utils/constants";
import RoleBadge from "../users/RoleBadge";
import PasswordInput from "./PasswordInput";

export default function ProfileCard({
  user,
  email,
  onEmailChange,
  oldPassword,
  onOldPasswordChange,
  newPassword,
  onNewPasswordChange,
  confirmPassword,
  onConfirmPasswordChange,
}) {
  if (!user) return null;

  const roleLabel = ROLES[user.role] || user.role || "";

  return (
    <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col gap-5">
      {/* En-tête */}
      <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-amber-soft text-amber-dark font-label text-label-lg flex items-center justify-center shrink-0">
            {initials(user.username)}
          </div>
          <div className="flex flex-col">
            <h2 className="font-headline text-title-lg text-text-primary">
              Paramètres du profil
            </h2>
            <p className="font-body text-body-md text-text-secondary">
              Identité du compte et identifiants de sécurité
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-soft text-amber-dark font-label text-label-sm">
          <span
            className="material-symbols-outlined text-[14px] text-warm-amber"
            aria-hidden="true"
          >
            verified_user
          </span>
          {roleLabel}
        </span>
      </div>

      {/* Champs profil */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-username"
            className="font-label text-label-md text-text-primary"
          >
            Nom d'utilisateur
          </label>
          <input
            id="profile-username"
            type="text"
            value={user.username}
            readOnly
            aria-readonly="true"
            className="w-full rounded border border-border-subtle bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-secondary cursor-not-allowed"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-role"
            className="font-label text-label-md text-text-primary"
          >
            Rôle (lecture seule)
          </label>
          <div className="relative">
            <input
              id="profile-role"
              type="text"
              value={roleLabel}
              readOnly
              aria-readonly="true"
              className="w-full rounded border border-border-subtle bg-light-surface-container-low px-3.5 py-2.5 pr-9 font-body text-body-md text-light-secondary cursor-not-allowed"
            />
            <span
              className="material-symbols-outlined text-[18px] text-light-secondary absolute right-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              lock
            </span>
          </div>
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <label
            htmlFor="profile-email"
            className="font-label text-label-md text-text-primary"
          >
            Adresse e-mail
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="prenom.nom@pharmastock.local"
            className="w-full rounded border border-light-outline bg-surface-card px-3.5 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Section mot de passe */}
      <div className="border-t border-border-subtle pt-5 flex flex-col gap-4">
        <div>
          <h3 className="font-headline text-title-md text-text-primary">
            Changer le mot de passe
          </h3>
          <p className="font-body text-label-md text-text-secondary mt-1">
            Laissez vide si vous ne souhaitez pas modifier le mot de passe.
          </p>
        </div>

        <PasswordInput
          id="profile-old-password"
          label="Mot de passe actuel"
          value={oldPassword}
          onChange={onOldPasswordChange}
          placeholder="Entrez le mot de passe actuel"
          autoComplete="current-password"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <PasswordInput
            id="profile-new-password"
            label="Nouveau mot de passe"
            value={newPassword}
            onChange={onNewPasswordChange}
            placeholder="Min. 8 caractères"
          />
          <PasswordInput
            id="profile-confirm-password"
            label="Confirmer le nouveau mot de passe"
            value={confirmPassword}
            onChange={onConfirmPasswordChange}
            placeholder="Confirmer le mot de passe"
          />
        </div>
      </div>
    </section>
  );
}
