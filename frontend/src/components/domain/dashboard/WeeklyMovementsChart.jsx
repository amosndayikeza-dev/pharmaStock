// ============================================================
// Graphique en barres des mouvements hebdomadaires
// Affiche, pour chaque jour, les entrées (vert) et sorties (ambre)
// 100 % SVG — pas de dépendance graphique externe
// ============================================================
import { useMemo } from "react";

// ============================================================
// Composant WeeklyMovementsChart
// Props :
//   - days : [{ label: "Lun", entries: 92, exits: 64 }, ...]
// ============================================================
export default function WeeklyMovementsChart({ days = [] }) {
  // Calcul des bornes Y (multiple de 10 au-dessus du max)
  const maxValue = useMemo(() => {
    if (!days.length) return 10;
    const m = Math.max(...days.map((d) => Math.max(d.entries, d.exits)));
    return Math.max(10, Math.ceil(m / 10) * 10);
  }, [days]);

  // Géométrie du graphique
  const W = 460;
  const H = 190;
  const padL = 36;
  const padR = 12;
  const padT = 20;
  const padB = 30;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const n = Math.max(days.length, 1);
  const groupW = chartW / n;
  const barW = 14;

  // Convertit une valeur en ordonnée SVG
  const y = (v) => padT + chartH - (v / maxValue) * chartH;

  // Lignes de grille horizontales (5 paliers)
  const grid = [0, 0.25, 0.5, 0.75, 1].map((r) => ({
    value: Math.round(maxValue * r),
    y: y(maxValue * r),
  }));

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-48"
        role="img"
        aria-label="Mouvements hebdomadaires : entrées et sorties par jour"
      >
        {grid.map((g, i) => (
          <g key={i}>
            <line
              x1={padL}
              y1={g.y}
              x2={W - padR}
              y2={g.y}
              stroke="#E5E7EB"
              strokeWidth="1"
            />
            <text
              x={padL - 8}
              y={g.y + 4}
              textAnchor="end"
              fill="#6B7280"
              fontSize="11"
              fontFamily="Inter, sans-serif"
            >
              {g.value}
            </text>
          </g>
        ))}

        {days.map((d, i) => {
          const cx = padL + groupW * i + groupW / 2;
          const entryY = y(d.entries);
          const entryH = Math.max(padT + chartH - entryY, 0);
          const exitY = y(d.exits);
          const exitH = Math.max(padT + chartH - exitY, 0);
          return (
            <g key={i}>
              <rect
                x={cx - barW - 2}
                y={entryY}
                width={barW}
                height={entryH}
                rx="4"
                fill="#005236"
              />
              <rect
                x={cx + 2}
                y={exitY}
                width={barW}
                height={exitH}
                rx="4"
                fill="#F59E0B"
              />
              <text
                x={cx}
                y={H - 8}
                textAnchor="middle"
                fill="#6B7280"
                fontSize="11"
                fontFamily="Inter, sans-serif"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
