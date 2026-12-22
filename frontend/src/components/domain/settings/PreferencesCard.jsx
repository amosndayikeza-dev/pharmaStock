// ============================================================
// Carte "Préférences de l'application"
// - Format de date, devise (préférences locales)
// - Seuils d'alerte (péremption, stock bas)
// - Bandeau sombre "Règles d'alerte actives"
// - Boutons Annuler / Enregistrer (internes à la carte)
// ============================================================
export default function PreferencesCard({
  dateFormat,
  onDateFormatChange,
  currency,
  onCurrencyChange,
  expiryThreshold,
  onExpiryThresholdChange,
  lowStockThreshold,
  onLowStockThresholdChange,
  onReset,
  onSave,
  saving = false,
}) {
  return (
    <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col gap-5">
      {/* En-tête */}
      <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
        <div className="w-11 h-11 rounded bg-light-surface-container-low text-light-secondary flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined text-[22px]"
            aria-hidden="true"
          >
            tune
          </span>
        </div>
        <div className="flex flex-col">
          <h2 className="font-headline text-title-lg text-text-primary">
            Préférences de l'application
          </h2>
          <p className="font-body text-body-md text-text-secondary">
            Formatage régional et seuils par défaut
          </p>
        </div>
      </div>

      {/* Champs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="pref-date-format"
            className="font-label text-label-md text-text-primary"
          >
            Format de date
          </label>
          <select
            id="pref-date-format"
            value={dateFormat}
            onChange={(e) => onDateFormatChange(e.target.value)}
            className="w-full rounded border border-light-outline bg-surface-card px-3.5 py-2.5 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="pref-currency"
            className="font-label text-label-md text-text-primary"
          >
            Devise
          </label>
          <select
            id="pref-currency"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            className="w-full rounded border border-light-outline bg-surface-card px-3.5 py-2.5 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option value="USD">USD (FBU) — Dollar américain</option>
            <option value="EUR">EUR (€) — Euro</option>
            <option value="GBP">GBP (£) — Livre sterling</option>
            <option value="CAD">CAD (FBU) — Dollar canadien</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="pref-expiry"
            className="font-label text-label-md text-text-primary"
          >
            Seuil d'alerte péremption (jours)
          </label>
          <input
            id="pref-expiry"
            type="number"
            min="1"
            max="365"
            value={expiryThreshold}
            onChange={(e) => onExpiryThresholdChange(e.target.value)}
            className="w-full rounded border border-light-outline bg-surface-card px-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
          <span className="font-label text-label-sm text-text-secondary">
            Jours avant péremption pour déclencher une alerte
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="pref-low-stock"
            className="font-label text-label-md text-text-primary"
          >
            Seuil de stock bas par défaut
          </label>
          <input
            id="pref-low-stock"
            type="number"
            min="1"
            max="1000"
            value={lowStockThreshold}
            onChange={(e) => onLowStockThresholdChange(e.target.value)}
            className="w-full rounded border border-light-outline bg-surface-card px-3.5 py-2.5 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
          <span className="font-label text-label-sm text-text-secondary">
            Unités minimales par défaut pour les nouveaux produits
          </span>
        </div>
      </div>

      {/* Bandeau sombre récapitulatif */}
      <div className="bg-dark-feature text-on-dark-feature rounded-lg p-4 flex items-center justify-between gap-4 mt-1">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase tracking-wider text-warm-amber">
            Règles d'alerte actives
          </span>
          <p className="font-body text-body-md text-on-dark-feature tabular-nums">
            Déclencher les avertissements de péremption {expiryThreshold} jours
            à l'avance et les alertes de stock bas sous {lowStockThreshold}{" "}
            unités.
          </p>
        </div>
        <div className="w-10 h-10 rounded-full bg-warm-amber/20 text-warm-amber flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            notifications_active
          </span>
        </div>
      </div>

      {/* Pied de carte */}
      <div className="border-t border-border-subtle pt-4 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onReset}
          disabled={saving}
          className="inline-flex items-center justify-center rounded-full bg-surface-card text-text-primary border border-border-subtle px-5 py-2 hover:bg-light-surface-container-low disabled:opacity-60 transition-colors duration-state-change"
        >
          <span className="font-label text-label-md">Annuler</span>
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-5 py-2 shadow-sm hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
        >
          <span className="font-label text-label-md">
            {saving ? "Enregistrement…" : "Enregistrer les préférences"}
          </span>
        </button>
      </div>
    </section>
  );
}
