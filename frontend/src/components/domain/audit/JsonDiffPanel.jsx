// ============================================================
// Panneau sombre affichant old_value et new_value formatés en JSON
// Utilisé dans la ligne dépliée d'une entrée d'audit
// ============================================================

// ============================================================
// Formatage JSON lisible (2 espaces) ou "—" si vide
// ============================================================
function prettyJson(v) {
  if (v === null || v === undefined) return "—";
  if (typeof v === "object" && Object.keys(v).length === 0) return "{ }";
  return JSON.stringify(v, null, 2);
}

// ============================================================
// Sous-composant : un bloc JSON sombre
// ============================================================
function JsonBlock({ title, value }) {
  return (
    <div className="rounded-md bg-dark-feature text-on-dark-feature p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-sm uppercase tracking-wider text-warm-amber">
          {title}
        </span>
        <span className="font-mono text-mono-md text-light-outline">JSON</span>
      </div>
      <pre className="font-mono text-mono-md text-on-dark-feature overflow-x-auto whitespace-pre">
        {prettyJson(value)}
      </pre>
    </div>
  );
}

// ============================================================
// Composant principal
// ============================================================
export default function JsonDiffPanel({ entry }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <JsonBlock title="old_value" value={entry.old_value} />
      <JsonBlock title="new_value" value={entry.new_value} />
    </div>
  );
}
