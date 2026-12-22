// ============================================================
// Carte KPI d'une catégorie d'alerte
// Variantes de ton : expired (rouge), expiring (ambre),
//                    low (orange), out (sombre)
// ============================================================
const TONES = {
  expired: {
    card: "bg-surface-card border border-border-subtle",
    iconBg: "bg-status-expired-bg",
    iconColor: "text-status-expired-text",
    valueColor: "text-status-expired-text",
  },
  expiring: {
    card: "bg-surface-card border border-border-subtle",
    iconBg: "bg-amber-soft",
    iconColor: "text-warm-amber",
    valueColor: "text-amber-dark",
  },
  low: {
    card: "bg-surface-card border border-border-subtle",
    iconBg: "bg-amber-tint",
    iconColor: "text-light-primary",
    valueColor: "text-light-primary",
  },
  out: {
    card: "bg-dark-feature text-on-dark-feature shadow-md",
    iconBg: "bg-light-secondary",
    iconColor: "text-warm-amber",
    valueColor: "text-on-dark-feature",
  },
};

export default function AlertKpiCard({
  tone = "expired",
  icon,
  value,
  label,
  onClick,
}) {
  const t = TONES[tone] || TONES.expired;
  const cardCls = `h-full ${t.card} rounded-lg shadow-sm p-5 flex flex-col justify-between gap-3 transition-shadow duration-state-change hover:shadow-md`;
  const inner = (
    <>
      <div className="flex items-center justify-between">
        <div
          className={`w-9 h-9 rounded flex items-center justify-center shrink-0 ${t.iconBg}`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${t.iconColor}`}
            aria-hidden="true"
          >
            {icon}
          </span>
        </div>
        <span
          className="material-symbols-outlined text-[18px] text-warm-amber"
          aria-hidden="true"
        >
          chevron_right
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span
          className={`font-display text-display-lg tabular-nums ${t.valueColor}`}
        >
          {value}
        </span>
        <span
          className={
            tone === "out"
              ? "font-label text-label-lg text-light-outline"
              : "font-label text-label-lg text-text-secondary"
          }
        >
          {label}
        </span>
      </div>
    </>
  );

  if (!onClick) return <div className={cardCls}>{inner}</div>;
  return (
    <button type="button" onClick={onClick} className={`text-left ${cardCls}`}>
      {inner}
    </button>
  );
}
