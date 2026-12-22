// ============================================================
// Page Utilisateurs & Permissions (Admin uniquement)
// - Tableau avec recherche + filtres de rôle (côté client)
// - Modale de création / édition
// - Confirmation avant désactivation
// - Matrice des permissions (carte informative)
// ============================================================
import { useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useApi } from "../hooks/useApi";
import { useDebounce } from "../hooks/useDebounce";
import { can } from "../utils/permissions";
import {
  activateUser,
  createUser,
  deactivateUser,
  fetchAllUsers,
  updateUser,
} from "../api/users";

import UserTable from "../components/domain/users/UserTable";
import PermissionMatrix from "../components/domain/users/PermissionMatrix";
import AddUserForm from "../components/domain/users/AddUserForm";
import ConfirmDialog from "../components/ui/ConfirmDialog";

const ROLE_CHIPS = [
  { id: "all", label: "Tous" },
  { id: "ADMIN", label: "Admin" },
  { id: "GESTIONNAIRE", label: "Gestionnaire" },
  { id: "PHARMACIEN", label: "Pharmacien" },
  { id: "CONSULTANT", label: "Consultant" },
];

// ============================================================
// Transforme une erreur API en message lisible
// ============================================================
function formatApiError(err) {
  const data = err?.response?.data;
  if (!data) return err.message || "Erreur inconnue.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const parts = [];
  for (const [k, v] of Object.entries(data)) {
    parts.push(`${k} : ${Array.isArray(v) ? v[0] : String(v)}`);
  }
  return parts.join(" — ") || "Erreur de validation.";
}

// ============================================================
// Page
// ============================================================
export default function Users() {
  const { user: currentUser } = useAuth();
  const canManage = can(currentUser, "users.manage");

  // ---- Filtres ----
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [roleChip, setRoleChip] = useState("all");

  // ---- Modale & confirmation ----
  const [modal, setModal] = useState({
    open: false,
    editing: null,
    submitting: false,
    error: "",
  });
  const [confirmDeactivate, setConfirmDeactivate] = useState({
    open: false,
    user: null,
    loading: false,
  });

  // ---- Données ----
  const { data: users, loading, error, refetch } = useApi(
    () => (canManage ? fetchAllUsers() : Promise.resolve([])),
    [canManage]
  );

  // ---- Filtrage client ----
  const filtered = useMemo(() => {
    const list = users || [];
    const q = debouncedSearch.trim().toLowerCase();
    return list.filter((u) => {
      if (roleChip !== "all" && u.role !== roleChip) return false;
      if (q) {
        const hay = `${u.username} ${u.email || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, debouncedSearch, roleChip]);

  // ---- Handlers ----
  function openCreate() {
    setModal({ open: true, editing: null, submitting: false, error: "" });
  }

  function openEdit(u) {
    setModal({ open: true, editing: u, submitting: false, error: "" });
  }

  function closeModal() {
    setModal({ open: false, editing: null, submitting: false, error: "" });
  }

  async function handleSubmit(payload) {
    setModal((m) => ({ ...m, submitting: true, error: "" }));
    try {
      if (modal.editing) {
        await updateUser(modal.editing.id, payload);
      } else {
        await createUser(payload);
      }
      closeModal();
      refetch();
    } catch (e) {
      setModal((m) => ({ ...m, submitting: false, error: formatApiError(e) }));
    }
  }

  function askDeactivate(u) {
    setConfirmDeactivate({ open: true, user: u, loading: false });
  }

  async function confirmDeactivateAction() {
    const target = confirmDeactivate.user;
    if (!target) return;
    setConfirmDeactivate((c) => ({ ...c, loading: true }));
    try {
      await deactivateUser(target.id);
      setConfirmDeactivate({ open: false, user: null, loading: false });
      refetch();
    } catch (e) {
      window.alert(formatApiError(e));
      setConfirmDeactivate((c) => ({ ...c, loading: false }));
    }
  }

  async function handleActivate(u) {
    try {
      await activateUser(u.id);
      refetch();
    } catch (e) {
      window.alert(formatApiError(e));
    }
  }

  // ---- Accès refusé ----
  if (!canManage) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Accès réservé aux administrateurs.
      </div>
    );
  }

  // ---- Erreur de chargement ----
  if (error && !loading) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger les utilisateurs : {error.message}
      </div>
    );
  }

  return (
    <>
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-text-primary">
            Utilisateurs & Permissions
          </h1>
          <p className="font-body text-body-md text-text-secondary">
            Gérez les comptes et les rôles d'accès
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark transition-colors duration-state-change whitespace-nowrap"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            add
          </span>
          <span className="font-label text-label-lg">
            Ajouter un utilisateur
          </span>
        </button>
      </div>

      {/* Carte tableau */}
      <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border-subtle flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              placeholder="Rechercher par nom ou email..."
              aria-label="Rechercher des utilisateurs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-72 rounded-full bg-surface-canvas border border-border-subtle pl-10 pr-4 py-2 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filtrer par rôle"
          >
            {ROLE_CHIPS.map((c) => {
              const active = roleChip === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRoleChip(c.id)}
                  className={
                    active
                      ? "rounded-full px-3.5 py-1.5 border border-warm-amber bg-amber-soft text-amber-dark font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
                      : "rounded-full px-3.5 py-1.5 border border-border-subtle bg-surface-card text-text-secondary hover:bg-surface-canvas font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
                  }
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <UserTable
          users={filtered}
          loading={loading}
          currentUserId={currentUser?.id}
          canManage={canManage}
          onEdit={openEdit}
          onDeactivate={askDeactivate}
          onActivate={handleActivate}
        />
      </section>

      {/* Matrice des permissions */}
      <PermissionMatrix />

      {/* Modale création/édition */}
      <AddUserForm
        open={modal.open}
        initialData={modal.editing}
        onClose={closeModal}
        onSubmit={handleSubmit}
        submitting={modal.submitting}
        error={modal.error}
      />

      {/* Confirmation désactivation */}
      <ConfirmDialog
        open={confirmDeactivate.open}
        title="Désactiver l'utilisateur"
        message={
          confirmDeactivate.user
            ? `Désactiver le compte « ${confirmDeactivate.user.username} » ? Cette personne ne pourra plus se connecter tant que le compte restera inactif.`
            : ""
        }
        confirmLabel="Désactiver"
        danger
        loading={confirmDeactivate.loading}
        onConfirm={confirmDeactivateAction}
        onCancel={() =>
          setConfirmDeactivate({ open: false, user: null, loading: false })
        }
      />
    </>
  );
}
