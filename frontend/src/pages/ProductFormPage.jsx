// ============================================================
// Page Formulaire produit (création / édition)
// Route /products/new         → création
// Route /products/:id/edit    → édition
// ============================================================
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useApi } from "../hooks/useApi";
import { can } from "../utils/permissions";
import {
  createProduct,
  getProduct,
  updateProduct,
  activateProduct,
  deactivateProduct,
} from "../api/products";
import { fetchAllCategories } from "../api/categories";
import { fetchAllSuppliers } from "../api/suppliers";

import ProductForm from "../components/domain/products/ProductForm";

// ============================================================
// Transforme une erreur API en message lisible
// ============================================================
function formatApiError(err) {
  const data = err?.response?.data;
  if (!data) return err.message || "Erreur inconnue.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const messages = [];
  for (const [field, value] of Object.entries(data)) {
    const msg = Array.isArray(value) ? value[0] : String(value);
    messages.push(`${field} : ${msg}`);
  }
  return messages.join(" — ") || "Erreur de validation.";
}

// ============================================================
// Page
// ============================================================
export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = can(user, "products.manage");

  // Listes de référence
  const { data: categories } = useApi(() => fetchAllCategories(), []);
  const { data: suppliers } = useApi(() => fetchAllSuppliers(), []);

  // Produit courant (édition uniquement)
  const {
    data: product,
    loading: loadingProduct,
    error: productError,
  } = useApi(() => (isEdit ? getProduct(id) : Promise.resolve(null)), [id]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Redirige si pas de permission
  useEffect(() => {
    if (user && !canManage) navigate("/products", { replace: true });
  }, [user, canManage, navigate]);

  // ============================================================
  // Soumission du formulaire
  // ============================================================
  async function handleSubmit(payload, requestedActive) {
    setError("");
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateProduct(id, payload);

        // Changement de statut actif/inactif → action dédiée
        const wasActive = product?.is_active !== false;
        if (requestedActive !== wasActive) {
          if (requestedActive) await activateProduct(id);
          else await deactivateProduct(id);
        }
      } else {
        const created = await createProduct(payload);

        // Création + désactivation si l'utilisateur a décoché le toggle
        if (requestedActive === false) {
          try {
            await deactivateProduct(created.id);
          } catch {
            // Best-effort : si la désactivation échoue, le produit reste actif
          }
        }
      }
      navigate("/products");
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setSubmitting(false);
    }
  }

  if (!canManage) return null;

  if (isEdit && loadingProduct) {
    return (
      <div className="flex items-center justify-center py-16 text-text-secondary font-body">
        Chargement du produit…
      </div>
    );
  }

  if (isEdit && productError) {
    return (
      <div className="rounded-md bg-status-expired-bg text-status-expired-text px-4 py-3 font-body text-body-md">
        Impossible de charger le produit : {productError.message}
      </div>
    );
  }

  return (
    <ProductForm
      mode={isEdit ? "edit" : "create"}
      initialData={product}
      categories={categories || []}
      suppliers={suppliers || []}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
    />
  );
}
