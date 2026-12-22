// ============================================================
// Tableau compact de l'historique des mouvements d'un produit
// Colonnes : Date, Type, Quantité, Motif, Opérateur
// ============================================================
import { Link } from "react-router-dom";
import { formatDate } from "../../../utils/format";
import { MOTIFS } from "../../../utils/constants";
import MovementTypeBadge from "../stock/MovementTypeBadge";
import MovementQuantityDelta from "../stock/MovementQuantityDelta";

// ============================================================
// Retourne le libellé du motif pour un mouvement
// ============================================================
function reasonLabel(m) {
  if (m.type === "IN") return "Réapprovisionnement";
  return MOTIFS[m.reason] || m.reason || "—";
}

export default function MovementHistoryTable({ movements, loading }) {
  return (
    <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden flex flex-col">
      <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between gap-4">
        <h2 className="font-headline text-title-lg text-text-primary">
          Historique des mouvements
        </h2>
        <Link
          to="/stock-movements"
          className="font-label text-label-md text-light-primary hover:text-amber-dark transition-colors duration-state-change"
        >
          Voir tout
        </Link>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-canvas">
              {["Date", "Type", "Quantité", "Motif", "Opérateur"].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {loading ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-8 text-center font-body text-body-md text-text-secondary"
                >
                  Chargement…
                </td>
              </tr>
            ) : !movements || movements.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-8 text-center font-body text-body-md text-text-secondary"
                >
                  Aucun mouvement pour ce produit.
                </td>
              </tr>
            ) : (
              movements.slice(0, 10).map((m) => (
                <tr
                  key={`${m.type}-${m.id}`}
                  className="hover:bg-surface-canvas/60 transition-colors duration-state-change"
                >
                  <td className="px-4 py-3.5 font-body text-body-md text-text-primary tabular-nums whitespace-nowrap">
                    {formatDate(m.date)}
                  </td>
                  <td className="px-4 py-3.5">
                    <MovementTypeBadge type={m.type} />
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <MovementQuantityDelta type={m.type} quantity={m.quantity} />
                  </td>
                  <td className="px-4 py-3.5 font-body text-body-md text-text-secondary whitespace-nowrap">
                    {reasonLabel(m)}
                  </td>
                  <td className="px-4 py-3.5 font-body text-body-md text-text-primary whitespace-nowrap">
                    {m.user_username || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
