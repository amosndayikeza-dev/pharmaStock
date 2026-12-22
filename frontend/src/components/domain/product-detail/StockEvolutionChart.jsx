// ============================================================
// Graphique SVG de l'évolution du stock (courbe + aire + seuil)
// - Zone dégradée ambre sous la courbe
// - Ligne pointillée rouge pour le seuil de réapprovisionnement
// ============================================================
import { useMemo } from "react";

// ============================================================
// Calcule les points (date, stock) à partir des mouvements
// Walk forward depuis stock=0 : +IN, -OUT
// ============================================================
export function computeEvolutionPoints(movements) {
  if (!movements || movements.length === 0) return [];
  const sorted = [...movements].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );
  let stock = 0;
  const points = [];
  for (const m of sorted) {
    const q = Number(m.quantity) || 0;
    stock = m.type === "IN" ? stock + q : stock - q;
    points.push({ date: new Date(m.date), stock });
  }
  return points;
}

export default function StockEvolutionChart({
  points = [],
  reorderLevel = 0,
}) {
  // --- Bornes Y et X ---
  const { maxY, minDate, maxDate } = useMemo(() => {
    if (points.length === 0) {
      return { maxY: 10, minDate: null, maxDate: null };
    }
    const maxStock = Math.max(
      ...points.map((p) => p.stock),
      Number(reorderLevel) || 0
    );
    const maxY = Math.max(10, Math.ceil(maxStock / 10) * 10);
    return {
      maxY,
      minDate: points[0].date,
      maxDate: points[points.length - 1].date,
    };
  }, [points, reorderLevel]);

  // --- Pas de données ---
  if (points.length === 0) {
    return (
      <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col gap-4">
        <h2 className="font-headline text-title-lg text-text-primary">
          Évolution du stock
        </h2>
        <div className="h-48 flex items-center justify-center font-body text-body-md text-text-secondary">
          Pas de mouvement enregistré.
        </div>
      </section>
    );
  }

  // --- Géométrie SVG ---
  const W = 380;
  const H = 180;
  const padL = 36;
  const padR = 16;
  const padT = 20;
  const padB = 40;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const totalTime = Math.max(
    maxDate.getTime() - minDate.getTime(),
    24 * 60 * 60 * 1000 // au moins 1 jour
  );

  // Convertit (date, stock) en (x, y) SVG
  const x = (d) =>
    padL + ((d.getTime() - minDate.getTime()) / totalTime) * chartW;
  const y = (v) => padT + chartH - (v / maxY) * chartH;

  // Path de la courbe
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.date)} ${y(p.stock)}`)
    .join(" ");

  // Path de l'aire (ferme vers le bas)
  const areaPath =
    `${linePath} L ${x(points[points.length - 1].date)} ${y(0)} ` +
    `L ${x(points[0].date)} ${y(0)} Z`;

  // Y du seuil
  const reorderY = y(Number(reorderLevel) || 0);

  return (
    <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-headline text-title-lg text-text-primary">
          Évolution du stock
        </h2>
        <span className="font-label text-label-sm text-text-secondary">
          {points.length} mouvement{points.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Graphique d'évolution du stock"
        >
          <defs>
            <linearGradient id="stockEvolutionFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Lignes de grille */}
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <line
              key={r}
              x1={padL}
              y1={y(maxY * r)}
              x2={W - padR}
              y2={y(maxY * r)}
              stroke="#E5E7EB"
              strokeWidth="1"
            />
          ))}

          {/* Seuil de réapprovisionnement */}
          {reorderLevel > 0 && (
            <line
              x1={padL}
              y1={reorderY}
              x2={W - padR}
              y2={reorderY}
              stroke="#B91A24"
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
          )}

          {/* Labels Y */}
          {[0, 0.5, 1].map((r) => (
            <text
              key={r}
              x={padL - 8}
              y={y(maxY * r) + 4}
              textAnchor="end"
              fill="#6B7280"
              fontSize="10"
              fontFamily="Inter, sans-serif"
            >
              {Math.round(maxY * r)}
            </text>
          ))}

          {/* Aire + courbe */}
          <path d={areaPath} fill="url(#stockEvolutionFill)" />
          <path
            d={linePath}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {points.map((p, i) => {
            const isLast = i === points.length - 1;
            return (
              <circle
                key={i}
                cx={x(p.date)}
                cy={y(p.stock)}
                r={isLast ? 4.5 : 3.5}
                fill={isLast ? "#F59E0B" : "#FFFFFF"}
                stroke={isLast ? "#FFFFFF" : "#F59E0B"}
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </div>

      <div className="border-t border-border-subtle pt-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-warm-amber" aria-hidden="true" />
          <span className="font-label text-label-sm text-text-primary tabular-nums">
            Actuel : {points[points.length - 1].stock} unités
          </span>
        </div>
        {reorderLevel > 0 && (
          <div className="flex items-center gap-2">
            <span
              className="w-3 border-t-2 border-dashed border-light-error"
              aria-hidden="true"
            />
            <span className="font-label text-label-sm text-text-secondary tabular-nums">
              Seuil : {reorderLevel}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
