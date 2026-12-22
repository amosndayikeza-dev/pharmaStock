// ============================================================
// Matrice des permissions (capacités × rôles)
// Reflète fidèlement la matrice du backend Django
// (voir apps/*/permissions.py)
// ============================================================
const ROWS = [
  {
    capability: "Gérer utilisateurs & rôles",
    roles: { ADMIN: true, GESTIONNAIRE: false, PHARMACIEN: false, CONSULTANT: false },
  },
  {
    capability: "Créer & modifier produits",
    roles: { ADMIN: true, GESTIONNAIRE: true, PHARMACIEN: false, CONSULTANT: false },
  },
  {
    capability: "Enregistrer entrées de stock",
    roles: { ADMIN: true, GESTIONNAIRE: true, PHARMACIEN: false, CONSULTANT: false },
  },
  {
    capability: "Enregistrer sorties de stock",
    roles: { ADMIN: true, GESTIONNAIRE: true, PHARMACIEN: true, CONSULTANT: false },
  },
  {
    capability: "Voir & imprimer rapports",
    roles: { ADMIN: true, GESTIONNAIRE: true, PHARMACIEN: true, CONSULTANT: true },
  },
  {
    capability: "Voir le journal d'audit",
    roles: { ADMIN: true, GESTIONNAIRE: false, PHARMACIEN: false, CONSULTANT: false },
  },
];

const ROLES_ORDER = ["ADMIN", "GESTIONNAIRE", "PHARMACIEN", "CONSULTANT"];
const ROLE_HEADERS = {
  ADMIN: "Admin",
  GESTIONNAIRE: "Gest.",
  PHARMACIEN: "Pharm.",
  CONSULTANT: "Cons.",
};

export default function PermissionMatrix() {
  return (
    <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-6 flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-title-lg text-text-primary">
          Matrice des permissions
        </h2>
        <p className="font-body text-body-md text-text-secondary">
          Actions autorisées par rôle du personnel
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="py-2.5 pr-3 font-label text-label-sm uppercase tracking-wider text-text-secondary">
                Capacité
              </th>
              {ROLES_ORDER.map((r) => (
                <th
                  key={r}
                  className="py-2.5 px-2 font-label text-label-sm uppercase tracking-wider text-text-secondary text-center"
                >
                  {ROLE_HEADERS[r]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {ROWS.map((row) => (
              <tr key={row.capability}>
                <td className="py-3 pr-3 font-body text-body-md text-text-primary">
                  {row.capability}
                </td>
                {ROLES_ORDER.map((role) => (
                  <td key={role} className="py-3 px-2 text-center">
                    {row.roles[role] ? (
                      <span
                        className="material-symbols-outlined text-[18px] text-status-in-stock-text"
                        aria-label="Autorisé"
                      >
                        check_circle
                      </span>
                    ) : (
                      <span
                        className="material-symbols-outlined text-[18px] text-light-outline"
                        aria-label="Non autorisé"
                      >
                        remove
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
