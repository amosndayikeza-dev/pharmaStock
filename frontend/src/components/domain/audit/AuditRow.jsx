// ============================================================
// Ligne d'audit avec ligne dépliable contenant les JSON diffs
// Affiche : timestamp, user chip, action badge, entité #id,
//           résumé, IP, bouton expand/collapse
// ============================================================
import { Fragment } from "react";
import { formatDate, formatTime } from "../../../utils/format";
import { ENTITES } from "../../../utils/constants";
import AuditActionBadge from "./AuditActionBadge";
import UserChip from "./UserChip";
import ChangesSummary from "./ChangesSummary";
import JsonDiffPanel from "./JsonDiffPanel";

export default function AuditRow({ entry, expanded, onToggle }) {
  const entityLabel = ENTITES[entry.entity] || entry.entity || "—";
  const entityIdDisplay =
    entry.entity_id != null ? ` #${entry.entity_id}` : "";

  return (
    <Fragment>
      {/* Ligne principale */}
      <tr
        className={
          expanded
            ? "bg-amber-soft/30 hover:bg-amber-soft/40 transition-colors duration-state-change"
            : "hover:bg-surface-canvas transition-colors duration-state-change"
        }
      >
        <td className="px-3 py-3.5 whitespace-nowrap">
          <div className="flex flex-col">
            <span className="font-body text-body-md text-text-primary tabular-nums">
              {formatDate(entry.timestamp)}
            </span>
            <span className="font-label text-label-sm text-text-secondary tabular-nums">
              {formatTime(entry.timestamp)}
            </span>
          </div>
        </td>

        <td className="px-3 py-3.5 whitespace-nowrap">
          <UserChip username={entry.user_username} role={entry.user_role} />
        </td>

        <td className="px-3 py-3.5 whitespace-nowrap">
          <AuditActionBadge action={entry.action} />
        </td>

        <td className="px-3 py-3.5 whitespace-nowrap">
          <span className="font-body text-body-md text-text-primary">
            {entityLabel}
            <span className="text-text-secondary">{entityIdDisplay}</span>
          </span>
        </td>

        <td className="px-3 py-3.5 whitespace-nowrap">
          <ChangesSummary entry={entry} />
        </td>

        <td className="px-3 py-3.5 whitespace-nowrap">
          <span className="font-mono text-mono-md text-text-secondary tabular-nums">
            {entry.ip || "—"}
          </span>
        </td>

        <td className="px-3 py-3.5 text-right whitespace-nowrap">
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={expanded ? "Réduire les détails" : "Voir les détails"}
            onClick={() => onToggle(entry.id)}
            className={
              expanded
                ? "inline-flex items-center justify-center w-8 h-8 rounded-full text-amber-dark bg-amber-soft hover:bg-amber-tint transition-colors duration-state-change"
                : "inline-flex items-center justify-center w-8 h-8 rounded-full text-text-secondary hover:bg-light-surface-container-low transition-colors duration-state-change"
            }
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              {expanded ? "expand_less" : "expand_more"}
            </span>
          </button>
        </td>
      </tr>

      {/* Ligne dépliée */}
      {expanded && (
        <tr className="bg-surface-canvas">
          <td colSpan="7" className="px-4 py-4">
            <JsonDiffPanel entry={entry} />
          </td>
        </tr>
      )}
    </Fragment>
  );
}
