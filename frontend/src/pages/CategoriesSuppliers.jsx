// ============================================================
// Page Catégories & Fournisseurs
// - Deux cartes : catégories (haut) et fournisseurs (bas)
// - Modales de création / édition
// - Filtres côté client pour les fournisseurs
// - Compteur de produits actifs par fournisseur (via fetchAllProducts)
// ============================================================
import { useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useApi } from "../hooks/useApi";
import { can } from "../utils/permissions";
import {
  createCategory,
  fetchAllCategories,
  updateCategory,
} from "../api/categories";
import {
  activateSupplier,
  createSupplier,
  deactivateSupplier,
  fetchAllSuppliers,
  updateSupplier,
} from "../api/suppliers";
import { fetchAllProducts } from "../api/products";

import DualCtaHeader from "../components/domain/categories-suppliers/DualCtaHeader";
import SectionHeaderWithCount from "../components/domain/categories-suppliers/SectionHeaderWithCount";
import CategoryTable from "../components/domain/categories-suppliers/CategoryTable";
import SupplierTable from "../components/domain/categories-suppliers/SupplierTable";
import SupplierFilterToolbar from "../components/domain/categories-suppliers/SupplierFilterToolbar";
import CategoryFormModal from "../components/domain/categories-suppliers/CategoryFormModal";
import SupplierFormModal from "../components/domain/categories-suppliers/SupplierFormModal";
import ConfirmDialog from "../components/ui/ConfirmDialog";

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
export default function CategoriesSuppliers() {
  const { user } = useAuth();
  const canManage = can(user, "categories.manage");

  // ---------- Données ----------
  const {
    data: categories,
    loading: loadingCategories,
    refetch: refetchCategories,
  } = useApi(() => fetchAllCategories(), []);

  const {
    data: suppliers,
    loading: loadingSuppliers,
    refetch: refetchSuppliers,
  } = useApi(() => fetchAllSuppliers(), []);

  const { data: products, refetch: refetchProducts } = useApi(
    () => fetchAllProducts(),
    []
  );

  // ---------- Filtres fournisseurs ----------
  const [supplierSearch, setSupplierSearch] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("all");

  // ---------- Modales ----------
  const [categoryModal, setCategoryModal] = useState({
    open: false,
    editing: null,
    submitting: false,
    error: "",
  });
  const [supplierModal, setSupplierModal] = useState({
    open: false,
    editing: null,
    submitting: false,
    error: "",
  });
  const [confirmDeactivate, setConfirmDeactivate] = useState({
    open: false,
    supplier: null,
    loading: false,
  });

  // ---------- Compteurs de produits actifs par fournisseur ----------
  const activeProductsBySupplier = useMemo(() => {
    const counts = {};
    for (const p of products || []) {
      if (p.is_active) {
        counts[p.supplier] = (counts[p.supplier] || 0) + 1;
      }
    }
    return counts;
  }, [products]);

  // ---------- Fournisseurs filtrés ----------
  const filteredSuppliers = useMemo(() => {
    const list = suppliers || [];
    const q = supplierSearch.trim().toLowerCase();
    return list.filter((s) => {
      if (supplierFilter === "active" && !s.is_active) return false;
      if (supplierFilter === "inactive" && s.is_active) return false;
      if (q) {
        const hay = `${s.name} ${s.contact_name} ${s.email} ${s.phone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [suppliers, supplierSearch, supplierFilter]);

  // ============================================================
  // Handlers — Catégorie
  // ============================================================

  function openCategoryCreate() {
    setCategoryModal({ open: true, editing: null, submitting: false, error: "" });
  }

  function openCategoryEdit(cat) {
    setCategoryModal({ open: true, editing: cat, submitting: false, error: "" });
  }

  async function handleCategorySubmit(payload) {
    setCategoryModal((m) => ({ ...m, submitting: true, error: "" }));
    try {
      if (categoryModal.editing) {
        await updateCategory(categoryModal.editing.id, payload);
      } else {
        await createCategory(payload);
      }
      setCategoryModal({ open: false, editing: null, submitting: false, error: "" });
      refetchCategories();
    } catch (e) {
      setCategoryModal((m) => ({ ...m, submitting: false, error: formatApiError(e) }));
    }
  }

  // ============================================================
  // Handlers — Fournisseur
  // ============================================================

  function openSupplierCreate() {
    setSupplierModal({ open: true, editing: null, submitting: false, error: "" });
  }

  function openSupplierEdit(sup) {
    setSupplierModal({ open: true, editing: sup, submitting: false, error: "" });
  }

  async function handleSupplierSubmit(payload) {
    setSupplierModal((m) => ({ ...m, submitting: true, error: "" }));
    try {
      if (supplierModal.editing) {
        await updateSupplier(supplierModal.editing.id, payload);
      } else {
        await createSupplier(payload);
      }
      setSupplierModal({ open: false, editing: null, submitting: false, error: "" });
      refetchSuppliers();
    } catch (e) {
      setSupplierModal((m) => ({ ...m, submitting: false, error: formatApiError(e) }));
    }
  }

  function askDeactivateSupplier(sup) {
    setConfirmDeactivate({ open: true, supplier: sup, loading: false });
  }

  async function confirmDeactivateSupplier() {
    const sup = confirmDeactivate.supplier;
    if (!sup) return;
    setConfirmDeactivate((c) => ({ ...c, loading: true }));
    try {
      await deactivateSupplier(sup.id);
      setConfirmDeactivate({ open: false, supplier: null, loading: false });
      refetchSuppliers();
      refetchProducts();
    } catch (e) {
      window.alert(formatApiError(e));
      setConfirmDeactivate((c) => ({ ...c, loading: false }));
    }
  }

  async function handleActivateSupplier(sup) {
    try {
      await activateSupplier(sup.id);
      refetchSuppliers();
      refetchProducts();
    } catch (e) {
      window.alert(formatApiError(e));
    }
  }

  // ============================================================
  // Rendu
  // ============================================================
  return (
    <>
      <DualCtaHeader
        title="Catégories & Fournisseurs"
        subtitle="Organisez les classes thérapeutiques et les fournisseurs pharmaceutiques agréés"
        primaryLabel="Nouvelle catégorie"
        onPrimary={openCategoryCreate}
        secondaryLabel="Nouveau fournisseur"
        onSecondary={openSupplierCreate}
        disabled={!canManage}
      />

      {/* Carte Catégories */}
      <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden">
        <SectionHeaderWithCount
          icon="folder"
          title="Catégories de produits"
          subtitle="Groupes thérapeutiques affectés aux articles actifs"
          count={categories?.length || 0}
          countLabel={
            (categories?.length || 0) > 1 ? "catégories" : "catégorie"
          }
        />
        <CategoryTable
          categories={categories || []}
          loading={loadingCategories}
          canManage={canManage}
          onEdit={openCategoryEdit}
        />
      </section>

      {/* Carte Fournisseurs */}
      <section className="bg-surface-card rounded-lg border border-border-subtle shadow-sm overflow-hidden">
        <SectionHeaderWithCount
          icon="local_shipping"
          title="Fournisseurs"
          subtitle="Distributeurs agréés et grossistes partenaires"
          extra={
            <SupplierFilterToolbar
              search={supplierSearch}
              onSearchChange={setSupplierSearch}
              filter={supplierFilter}
              onFilterChange={setSupplierFilter}
            />
          }
        />
        <SupplierTable
          suppliers={filteredSuppliers}
          loading={loadingSuppliers}
          canManage={canManage}
          productCounts={activeProductsBySupplier}
          onEdit={openSupplierEdit}
          onDeactivate={askDeactivateSupplier}
          onActivate={handleActivateSupplier}
        />
      </section>

      {/* Modale Catégorie */}
      <CategoryFormModal
        open={categoryModal.open}
        initialData={categoryModal.editing}
        onClose={() =>
          setCategoryModal({ open: false, editing: null, submitting: false, error: "" })
        }
        onSubmit={handleCategorySubmit}
        submitting={categoryModal.submitting}
        error={categoryModal.error}
      />

      {/* Modale Fournisseur */}
      <SupplierFormModal
        open={supplierModal.open}
        initialData={supplierModal.editing}
        onClose={() =>
          setSupplierModal({ open: false, editing: null, submitting: false, error: "" })
        }
        onSubmit={handleSupplierSubmit}
        submitting={supplierModal.submitting}
        error={supplierModal.error}
      />

      {/* Confirmation désactivation fournisseur */}
      <ConfirmDialog
        open={confirmDeactivate.open}
        title="Désactiver le fournisseur"
        message={
          confirmDeactivate.supplier
            ? `Désactiver « ${confirmDeactivate.supplier.name} » ? Il ne pourra plus recevoir de nouvelles entrées de stock.`
            : ""
        }
        confirmLabel="Désactiver"
        danger
        loading={confirmDeactivate.loading}
        onConfirm={confirmDeactivateSupplier}
        onCancel={() =>
          setConfirmDeactivate({ open: false, supplier: null, loading: false })
        }
      />
    </>
  );
}
