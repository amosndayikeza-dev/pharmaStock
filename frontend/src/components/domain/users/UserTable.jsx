// ============================================================
// Tableau des utilisateurs
// Gère les états loading / vide / liste
// ============================================================
import UserRow from "./UserRow";

export default function UserTable({
  users,
  loading,
  currentUserId,
  canManage,
  onEdit,
  onDeactivate,
  onActivate,
}) {
  if (loading) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Chargement…
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <div className="p-8 text-center font-body text-body-md text-text-secondary">
        Aucun utilisateur trouvé.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border-subtle bg-surface-canvas">
            <th className="px-4 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Utilisateur
            </th>
            <th className="px-4 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Rôle
            </th>
            <th className="px-4 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Statut
            </th>
            <th className="px-4 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Date de création
            </th>
            <th className="px-4 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary text-right whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {users.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              currentUserId={currentUserId}
              canManage={canManage}
              onEdit={onEdit}
              onDeactivate={onDeactivate}
              onActivate={onActivate}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
