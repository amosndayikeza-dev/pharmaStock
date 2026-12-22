// ============================================================
// Delta de quantité coloré (+120 en vert, -15 en rouge)
// ============================================================
export default function MovementQuantityDelta({ type, quantity }) {
  const isIn = type === "IN";
  const sign = isIn ? "+" : "-";
  const cls = isIn
    ? "font-label text-label-lg text-status-in-stock-text tabular-nums"
    : "font-label text-label-lg text-status-expired-text tabular-nums";
  return (
    <span className={cls}>
      {sign}
      {quantity}
    </span>
  );
}
