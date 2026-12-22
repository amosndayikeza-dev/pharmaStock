// ============================================================
// Ligne du tableau des mouvements de stock
// Colonnes : Date & heure, Produit, Type, Quantité, Motif, Opérateur, Note
// ============================================================
import { formatDateShort, formatTime } from "../../../utils/format";
import { MOTIFS } from "../../../utils/constants";
import MovementTypeBadge from "./MovementTypeBadge";
import MovementQuantityDelta from "./MovementQuantityDelta";
import OperatorChip from "./OperatorChip";

// ============================================================
// Retourne le libellé du motif pour un mouvement
// - IN  : "Réapprovisionnement"
// - OUT : libellé français du motif (Vente, Don, Casse, ...)
// ============================================================
function reasonLabel(movement) {
  if (movement.type === "IN") return "Réapprovisionnement";
  return MOTIFS[movement.reason] || movement.reason || "—";
}

export default function StockMovementRow({ movement }) {
  const m = movement;
  const note =
    m.note ||
    (m.type === "IN" && m.supplier_name ? `Fournisseur : ${m.supplier_name}` : "") ||
    "—";

  return (
    <tr className="hover:bg-surface-canvas transition-colors duration-state-change">
      <td className="px-2.5 py-3.5">
        <div className="flex flex-col">
          <span className="font-body text-body-md text-text-primary tabular-nums">
            {formatDateShort(m.date)}
          </span>
          <span className="font-label text-label-sm text-text-secondary tabular-nums">
            {formatTime(m.date)}
          </span>
        </div>
      </td>

      <td className="px-2.5 py-3.5">
        <span className="font-label text-label-lg text-text-primary">
          {m.product_name || "—"}
        </span>
      </td>

      <td className="px-2.5 py-3.5 whitespace-nowrap">
        <MovementTypeBadge type={m.type} />
      </td>

      <td className="px-2.5 py-3.5 whitespace-nowrap">
        <MovementQuantityDelta type={m.type} quantity={m.quantity} />
      </td>

      <td className="px-2.5 py-3.5 whitespace-nowrap">
        <span className="font-body text-body-md text-text-primary">
          {reasonLabel(m)}
        </span>
      </td>

      <td className="px-2.5 py-3.5 whitespace-nowrap">
        <OperatorChip
          username={m.user_username}
          highlight={m.type === "IN"}
        />
      </td>

      <td className="px-2.5 py-3.5">
        <span className="font-body text-body-md text-text-secondary">{note}</span>
      </td>
    </tr>
  );
}
