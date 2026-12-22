// ============================================================
// Bande de 4 KPI affichée sous la barre de filtres
// Chaque KPI : { label, value, tone }
//   tone = "primary" → chiffre en ambre foncé (ex. produits signalés)
// ============================================================
export default function ReportKpiStrip({ kpis = [] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="rounded-md bg-surface-canvas border border-border-subtle px-4 py-3 flex flex-col gap-0.5"
        >
          <span className="font-label text-label-sm uppercase tracking-wider text-text-secondary">
            {kpi.label}
          </span>
          <span
            className={
              kpi.tone === "primary"
                ? "font-headline text-headline-md text-light-primary tabular-nums"
                : "font-headline text-headline-md text-text-primary tabular-nums"
            }
          >
            {kpi.value}
          </span>
        </div>
      ))}
    </div>
  );
}
