// ============================================================
// Page Paramètres
// - Carte gauche : profil (username/role en lecture, email éditable,
//                        changement de mot de passe)
// - Carte droite : préférences (format date, devise, seuils)
// - Bouton global "Enregistrer" en haut à droite
// - Préférences stockées dans localStorage (le backend ne les gère pas)
// ============================================================
import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useApi } from "../hooks/useApi";
import { changePassword, getMe } from "../api/auth";
import { updateUser } from "../api/users";

import ProfileCard from "../components/domain/settings/ProfileCard";
import PreferencesCard from "../components/domain/settings/PreferencesCard";

// ============================================================
// Clé localStorage pour les préférences
// ============================================================
const PREFS_KEY = "pharmastock.prefs";

// ============================================================
// Charge les préférences depuis localStorage
// ============================================================
function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    dateFormat: "YYYY-MM-DD",
    currency: "USD",
    expiryThreshold: 30,
    lowStockThreshold: 25,
  };
}

// ============================================================
// Formate une erreur API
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

// ============================================================
// Page
// ============================================================
export default function Settings() {
  const { user: ctxUser } = useAuth();

  // ---- Profil (source de vérité : backend) ----
  const { data: me, refetch: refetchMe } = useApi(() => getMe(), []);
  const currentUser = me || ctxUser;

  // ---- Champs profil ----
  const [email, setEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ---- Champs préférences ----
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [savedPrefs, setSavedPrefs] = useState(() => loadPrefs());

  // ---- États globaux ----
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // ---- Sync email depuis le user ----
  useEffect(() => {
    if (currentUser?.email) setEmail(currentUser.email);
  }, [currentUser]);

  // ---- Affiche un message éphémère ----
  function flash(type, message) {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: "", message: "" }), 3500);
  }

  // ---- Enregistrement global (profil + mot de passe + préférences) ----
  async function handleSave() {
    setSaving(true);

    try {
      // 1) Mise à jour du profil (email)
      if (currentUser && email.trim() !== (currentUser.email || "")) {
        await updateUser(currentUser.id, {
          email: email.trim(),
          role: currentUser.role,
          is_active: currentUser.is_active,
        });
      }

      // 2) Changement de mot de passe (si les champs sont remplis)
      if (oldPassword || newPassword || confirmPassword) {
        if (!oldPassword) {
          throw new Error("Le mot de passe actuel est requis.");
        }
        if (newPassword.length < 8) {
          throw new Error("Le nouveau mot de passe doit contenir au moins 8 caractères.");
        }
        if (newPassword !== confirmPassword) {
          throw new Error("Les deux mots de passe ne correspondent pas.");
        }
        await changePassword(oldPassword, newPassword);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }

      // 3) Préférences (localStorage)
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      setSavedPrefs(prefs);

      // 4) Rafraîchit les données du profil
      refetchMe();

      flash("success", "Modifications enregistrées avec succès.");
    } catch (err) {
      flash("error", formatApiError(err));
    } finally {
      setSaving(false);
    }
  }

  // ---- Annuler (restaure les préférences sauvegardées) ----
  function handleCancel() {
    setPrefs(savedPrefs);
    setEmail(currentUser?.email || "");
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    flash("info", "Modifications annulées.");
  }

  // ---- Annuler (préférences uniquement) ----
  function handleResetPrefs() {
    setPrefs(savedPrefs);
  }

  // ---- Enregistrer (préférences uniquement) ----
  function handleSavePrefs() {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    setSavedPrefs(prefs);
    flash("success", "Préférences enregistrées.");
  }

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center py-16 text-text-secondary font-body">
        Chargement…
      </div>
    );
  }

  return (
    <>
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-text-primary">
            Paramètres
          </h1>
          <p className="font-body text-body-md text-text-secondary">
            Gérez votre profil et les préférences de l'application
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-full bg-surface-card text-text-primary border border-border-subtle px-5 py-2.5 hover:bg-light-surface-container-low disabled:opacity-60 transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Annuler</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              check
            </span>
            <span className="font-label text-label-lg">
              {saving ? "Enregistrement…" : "Enregistrer"}
            </span>
          </button>
        </div>
      </div>

      {/* Bandeau de feedback */}
      {feedback.message && (
        <div
          role="alert"
          className={
            feedback.type === "success"
              ? "rounded-md bg-status-in-stock-bg text-status-in-stock-text px-4 py-3 flex items-center gap-2"
              : feedback.type === "error"
              ? "rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 flex items-center gap-2"
              : "rounded-md bg-light-surface-container-low text-light-secondary px-4 py-3 flex items-center gap-2"
          }
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            {feedback.type === "success"
              ? "check_circle"
              : feedback.type === "error"
              ? "error"
              : "info"}
          </span>
          <span className="font-label text-label-md">{feedback.message}</span>
        </div>
      )}

      {/* Grille 2 colonnes */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <div className="lg:col-span-6">
          <ProfileCard
            user={currentUser}
            email={email}
            onEmailChange={setEmail}
            oldPassword={oldPassword}
            onOldPasswordChange={setOldPassword}
            newPassword={newPassword}
            onNewPasswordChange={setNewPassword}
            confirmPassword={confirmPassword}
            onConfirmPasswordChange={setConfirmPassword}
          />
        </div>

        <div className="lg:col-span-6">
          <PreferencesCard
            dateFormat={prefs.dateFormat}
            onDateFormatChange={(v) => setPrefs((p) => ({ ...p, dateFormat: v }))}
            currency={prefs.currency}
            onCurrencyChange={(v) => setPrefs((p) => ({ ...p, currency: v }))}
            expiryThreshold={prefs.expiryThreshold}
            onExpiryThresholdChange={(v) =>
              setPrefs((p) => ({
                ...p,
                expiryThreshold: Math.max(1, Math.min(365, parseInt(v, 10) || 30)),
              }))
            }
            lowStockThreshold={prefs.lowStockThreshold}
            onLowStockThresholdChange={(v) =>
              setPrefs((p) => ({
                ...p,
                lowStockThreshold: Math.max(1, Math.min(1000, parseInt(v, 10) || 25)),
              }))
            }
            onReset={handleResetPrefs}
            onSave={handleSavePrefs}
            saving={saving}
          />
        </div>
      </form>
    </>
  );
}
