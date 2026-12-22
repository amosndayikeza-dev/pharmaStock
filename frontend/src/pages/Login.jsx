// ============================================================
// Écran de connexion (design Stitch — traduit en français)
// ============================================================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Veuillez renseigner tous les champs.");
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        "Identifiant ou mot de passe invalide.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-surface-canvas">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Panneau gauche — carte sombre */}
        <section className="lg:col-span-6 bg-dark-feature text-on-dark-feature rounded-lg p-8 shadow-md flex flex-col justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-light-primary flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-[22px] text-light-on-primary"
                aria-hidden="true"
              >
                local_pharmacy
              </span>
            </div>
            <span className="font-headline text-title-lg text-on-dark-feature">
              PharmaStock
            </span>
          </div>

          <div className="my-auto py-4">
            <div className="rounded-md bg-light-secondary p-6 border border-text-secondary/20">
              <div className="flex items-center justify-between mb-4">
                <span className="font-label text-label-sm uppercase tracking-wider text-warm-amber">
                  Traçabilité des lots en temps réel
                </span>
                <span className="font-mono text-mono-md text-light-outline">
                  99,8 % de disponibilité
                </span>
              </div>

              <svg
                viewBox="0 0 360 140"
                className="w-full h-36"
                fill="none"
                aria-hidden="true"
              >
                <line x1="0" y1="30" x2="360" y2="30" stroke="#4B5563" strokeDasharray="4 4" strokeWidth="1" />
                <line x1="0" y1="70" x2="360" y2="70" stroke="#4B5563" strokeDasharray="4 4" strokeWidth="1" />
                <line x1="0" y1="110" x2="360" y2="110" stroke="#4B5563" strokeDasharray="4 4" strokeWidth="1" />
                <path
                  d="M12 108 C56 104, 72 72, 116 76 C160 80, 184 44, 228 48 C272 52, 296 22, 348 18"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="116" cy="76" r="5" fill="#F59E0B" />
                <circle cx="228" cy="48" r="5" fill="#F59E0B" />
                <circle cx="348" cy="18" r="6" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="3" />
              </svg>

              <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-text-secondary/20">
                <div>
                  <p className="font-label text-label-sm text-light-outline">SKU actifs</p>
                  <p className="font-display text-title-lg text-on-dark-feature tabular-nums">
                    1 284
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-outline">Fournisseurs</p>
                  <p className="font-display text-title-lg text-on-dark-feature tabular-nums">
                    38
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-outline">Prêt audit</p>
                  <p className="font-display text-title-lg text-warm-amber tabular-nums">
                    100 %
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="font-headline text-headline-md text-on-dark-feature text-balance">
              Gérez votre stock pharmaceutique avec clarté et traçabilité.
            </p>
            <p className="font-body text-body-md text-light-outline text-pretty">
              Suivi des lots en temps réel, alertes de péremption et
              réapprovisionnement automatisé en un seul espace.
            </p>
          </div>
        </section>

        {/* Panneau droit — formulaire */}
        <section className="lg:col-span-6 bg-surface-card rounded-lg border border-border-subtle p-8 shadow-sm flex flex-col justify-center gap-6">
          <header className="flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-lg text-text-primary">
              Bon retour
            </h1>
            <p className="font-body text-body-md text-text-secondary">
              Connectez-vous à votre compte PharmaStock
            </p>
          </header>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded bg-status-expired-bg text-status-expired-text px-4 py-3"
            >
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                error
              </span>
              <span className="font-label text-label-md">{error}</span>
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="username"
                className="font-label text-label-lg text-text-primary"
              >
                Nom d'utilisateur
              </label>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  person
                </span>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="ex. admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded border border-border-subtle bg-surface-canvas pl-10 pr-4 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="font-label text-label-lg text-text-primary"
              >
                Mot de passe
              </label>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Entrez votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded border border-border-subtle bg-surface-canvas pl-10 pr-11 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-light-primary"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded text-text-secondary hover:text-text-primary"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded-sm border-border-subtle text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-text-secondary">
                  Se souvenir de moi
                </span>
              </label>
              <a
                href="#forgot"
                onClick={(e) => e.preventDefault()}
                className="font-label text-label-lg text-light-primary hover:text-amber-dark transition-colors duration-state-change"
              >
                Mot de passe oublié ?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">
                {loading ? "Connexion…" : "Se connecter"}
              </span>
            </button>
          </form>

          <footer className="pt-4 border-t border-border-subtle">
            <p className="font-body text-label-md text-text-secondary text-center">
              Rôles disponibles : Administrateur, Gestionnaire de stock,
              Pharmacien, Consultant
            </p>
          </footer>
        </section>
      </div>
    </main>
  );
}
