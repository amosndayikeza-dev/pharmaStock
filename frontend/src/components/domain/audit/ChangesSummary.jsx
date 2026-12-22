// ============================================================
// Résumé compact des changements d'une entrée d'audit
// - CREATE : affiche les principaux champs de new_value
// - UPDATE : affiche les champs modifiés "clé: ancien → nouveau"
// - LOGIN / LOGOUT : message de session
// - DELETE : "enregistrement supprimé"
// ============================================================

// ============================================================
// Formate une valeur scalaire pour l'affichage compact
// ============================================================
function fmt(v) {
  if (v === null || v === undefined) return "—";
  if (typeof v === "boolean") return v ? "oui" : "non";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

// ============================================================
// Champs prioritaires à afficher pour un CREATE (par ordre de pertinence)
// ============================================================
const PRIORITY_KEYS = [
  "name",
  "username",
  "product_code",
  "code",
  "quantity",
  "is_active",
  "role",
];

// ============================================================
// Calcule le résumé textuel d'une entrée
// Exporté pour être réutilisé par l'export CSV
// ============================================================
export function summarizeEntry(entry) {
  const { action, old_value, new_value } = entry;

  if (action === "LOGIN") return "session : démarrée";
  if (action === "LOGOUT") return "session : terminée";
  if (action === "DELETE") return "enregistrement supprimé";

  if (action === "UPDATE" && old_value && new_value) {
    const changed = [];
    for (const key of Object.keys(new_value)) {
      if (JSON.stringify(old_value[key]) !== JSON.stringify(new_value[key])) {
        changed.push({ key, oldV: old_value[key], newV: new_value[key] });
      }
    }
    if (changed.length === 0) return "aucun changement détecté";
    const parts = changed
      .slice(0, 2)
      .map(({ key, oldV, newV }) => `${key}: ${fmt(oldV)} → ${fmt(newV)}`);
    const suffix = changed.length > 2 ? ` (+${changed.length - 2})` : "";
    return parts.join(" | ") + suffix;
  }

  if (new_value) {
    const shown = [];
    for (const k of PRIORITY_KEYS) {
      if (k in new_value && new_value[k] !== null && new_value[k] !== undefined) {
        shown.push(`${k}: ${fmt(new_value[k])}`);
        if (shown.length >= 2) break;
      }
    }
    if (shown.length > 0) return shown.join(" | ");

    const entries = Object.entries(new_value).filter(
      ([, v]) => v !== null && v !== undefined
    );
    return entries
      .slice(0, 2)
      .map(([k, v]) => `${k}: ${fmt(v)}`)
      .join(" | ") || "—";
  }

  return "—";
}

export default function ChangesSummary({ entry }) {
  return (
    <span className="font-mono text-mono-md text-text-primary">
      {summarizeEntry(entry)}
    </span>
  );
}
