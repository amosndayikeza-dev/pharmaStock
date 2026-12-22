// ============================================================
// Badge du type de mouvement : IN (vert) ou OUT (rouge)
// ============================================================
export default function MovementTypeBadge({ type }) {
  const isIn = type === "IN";
  return (
    <span
      className={
        isIn
          ? "inline-flex items-center rounded-full bg-status-in-stock-bg text-status-in-stock-text px-2.5 py-0.5"
          : "inline-flex items-center rounded-full bg-status-expired-bg text-status-expired-text px-2.5 py-0.5"
      }
    >
      <span className="font-label text-label-sm whitespace-nowrap">
        {isIn ? "ENTRÉE" : "SORTIE"}
      </span>
    </span>
  );
}
