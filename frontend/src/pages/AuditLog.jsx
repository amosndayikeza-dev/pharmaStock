// ============================================================
// Page Journal d'audit (Admin uniquement)
// - Filtres : recherche, utilisateur, action, entité, période
// - Pagination serveur (20 / page)
// - Lignes dépliables pour voir old_value / new_value
// - Export CSV (tous les résultats filtrés)
// - Impression navigateur
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useApi } from "../hooks/useApi";
import { useDebounce } from "../hooks/useDebounce";
import { useAuth } from "../hooks/useAuth";
import { can } from "../utils/permissions";
import { ACTIONS, ENTITES, ROLES } from "../utils/constants";
import { formatDateTime } from "../utils/format";
import { fetchAllAuditLogs, listAuditLogs } from "../api/audit";
import { fetchAllUsers } from "../api/users";
import { summarizeEntry } from "../components/domain/audit/ChangesSummary";

import AuditRow from "../components/domain/audit/AuditRow";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 20;

// ============================================================
// Formate une date locale en YYYY-MM-DD
// ============================================================
function localDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ============================================================
// Échappe une valeur pour un CSV séparé par ";"
// ============================================================
function csvEscape(v) {
  const s = String(v ?? "");
  if (s.includes(";") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// ============================================================
// Page
// ============================================================
export default function AuditLog() {
  const { user } = useAuth();
  const allowed = can(user, "audit.view");

  // ---- Filtres ----
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [userId, setUserId] = useState("");
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  // ---- Lignes dépliées ----
  const [expandedIds, setExpandedIds] = useState(() => new Set());

  // ---- Export CSV ----
  const [exporting, setExporting] = useState(false);

  // ---- Reset page à chaque changement de filtre ----
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, userId, action, entity, dateFrom, dateTo]);

  // ---- Utilisateurs (pour le dropdown) ----
  const { data: users } = useApi(
    () => (allowed ? fetchAllUsers() : Promise.resolve([])),
    [allowed]
  );

  // ---- Paramètres API ----
  const params = useMemo(() => {
    const p = { page };
    if (debouncedSearch) p.search = debouncedSearch;
    if (userId) p.user = userId;
    if (action) p.action = action;
    if (entity) p.entity = entity;
    if (dateFrom) p.date_from = dateFrom;
    if (dateTo) p.date_to = dateTo;
    return p;
  }, [page, debouncedSearch, userId, action, entity, dateFrom, dateTo]);

  // ---- Requête paginée ----
  const { data, loading, error, refetch } = useApi(
    () => (allowed ? listAuditLogs(params) : Promise.resolve(null)),
    [params, allowed]
  );

  const results = data?.results || [];
  const total = data?.count || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = from + results.length - 1;

  // ---- Toggle ligne dépliée ----
  function toggleExpanded(id) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // ---- Réinitialiser les filtres ----
  function resetFilters() {
    setSearch("");
    setUserId("");
    setAction("");
    setEntity("");
    setDateFrom("");
    setDateTo("");
  }

  // ---- Export CSV ----
  async function handleExportCsv() {
    if (exporting) return;
    setExporting(true);
    try {
      const all = await fetchAllAuditLogs(params);
      const header = [
        "Date",
        "Utilisateur",
        "Rôle",
        "Action",
        "Entité",
        "ID",
        "Résumé",
        "IP",
      ];
      const rows = all.map((e) => [
        formatDateTime(e.timestamp),
        e.user_username || "",
        ROLES[e.user_role] || e.user_role || "",
        ACTIONS[e.action]?.label || e.action || "",
        ENTITES[e.entity] || e.entity || "",
        e.entity_id ?? "",
        summarizeEntry(e),
        e.ip || "",
      ]);
      const csv = [header, ...rows]
        .map((row) => row.map(csvEscape).join(";"))
        .join("\n");

      // BOM pour qu'Excel ouvre le CSV en UTF-8 correctement
      const blob = new Blob(["\ufeff" + csv], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `audit-log-${localDateKey(new Date())}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      window.alert("Échec de l'export : " + (e.message || "erreur inconnue"));
    } finally {
      setExporting(false);
    }
  }

  // ---- Accès refusé ----
  if (!allowed) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Accès réservé aux administrateurs.
      </div>
    );
  }

  // ---- Rendu erreur ----
  if (error && !loading) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger le journal d'audit : {error.message}
      </div>
    );
  }

  return (
    <>
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-text-primary">
            Journal d'audit
          </h1>
          <p className="font-body text-body-md text-text-secondary">
            Historique complet des actions utilisateur
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-card text-text-primary border border-light-outline px-5 py-2.5 hover:bg-light-surface-container-low disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            <span className="font-label text-label-lg">
              {exporting ? "Export…" : "Exporter CSV"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 shadow-sm hover:bg-amber-dark transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              print
            </span>
            <span className="font-label text-label-lg">Imprimer</span>
          </button>
        </div>
      </div>

      {/* Filtres */}
      <section
        aria-label="Filtres du journal d'audit"
        className="bg-surface-card rounded-lg border border-border-subtle shadow-sm p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
      >
        <div className="flex flex-col gap-1 lg:col-span-2">
          <label
            htmlFor="audit-search"
            className="font-label text-label-sm uppercase tracking-wider text-text-secondary"
          >
            Recherche
          </label>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="audit-search"
              type="search"
              placeholder="Entité, utilisateur, action..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded bg-surface-canvas border border-border-subtle pl-10 pr-3 py-2 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-user"
            className="font-label text-label-sm uppercase tracking-wider text-text-secondary"
          >
            Utilisateur
          </label>
          <select
            id="filter-user"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full rounded bg-surface-canvas border border-border-subtle px-3 py-2 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option value="">Tous les utilisateurs</option>
            {(users || []).map((u) => (
              <option key={u.id} value={u.id}>
                {u.username}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-action"
            className="font-label text-label-sm uppercase tracking-wider text-text-secondary"
          >
            Action
          </label>
          <select
            id="filter-action"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="w-full rounded bg-surface-canvas border border-border-subtle px-3 py-2 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option value="">Toutes les actions</option>
            {Object.entries(ACTIONS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-entity"
            className="font-label text-label-sm uppercase tracking-wider text-text-secondary"
          >
            Entité
          </label>
          <select
            id="filter-entity"
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            className="w-full rounded bg-surface-canvas border border-border-subtle px-3 py-2 font-body text-body-md text-text-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option value="">Toutes les entités</option>
            {Object.entries(ENTITES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-date-from"
            className="font-label text-label-sm uppercase tracking-wider text-text-secondary"
          >
            Du
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full rounded bg-surface-canvas border border-border-subtle px-3 py-2 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-date-to"
            className="font-label text-label-sm uppercase tracking-wider text-text-secondary"
          >
            Au
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full rounded bg-surface-canvas border border-border-subtle px-3 py-2 font-body text-body-md text-text-primary tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-6 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface-card text-text-secondary border border-border-subtle px-4 py-1.5 hover:bg-surface-canvas font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              refresh
            </span>
            Réinitialiser
          </button>
        </div>
      </section>

      {/* Tableau */}
      <section
        aria-label="Entrées d'audit"
        className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-canvas">
                {[
                  "Horodatage",
                  "Utilisateur",
                  "Action",
                  "Entité & ID",
                  "Résumé des changements",
                  "Adresse IP",
                ].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="px-3 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary whitespace-nowrap"
                  >
                    {label}
                  </th>
                ))}
                <th
                  scope="col"
                  className="px-3 py-3 font-label text-label-sm uppercase tracking-wider text-text-secondary text-right whitespace-nowrap"
                >
                  Diff
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-8 text-center font-body text-body-md text-text-secondary"
                  >
                    Chargement…
                  </td>
                </tr>
              ) : results.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-8 text-center font-body text-body-md text-text-secondary"
                  >
                    Aucune entrée d'audit trouvée.
                  </td>
                </tr>
              ) : (
                results.map((entry) => (
                  <AuditRow
                    key={entry.id}
                    entry={entry}
                    expanded={expandedIds.has(entry.id)}
                    onToggle={toggleExpanded}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && total > 0 && (
          <div className="px-5 py-3.5 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4 bg-surface-card">
            <p className="font-body text-label-md text-text-secondary">
              Affichage de {from} à {to} sur {total} entrée
              {total > 1 ? "s" : ""}
            </p>
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={setPage}
            />
          </div>
        )}
      </section>
    </>
  );
}
