// ============================================================
// Matrice de permissions côté frontend (confort UX)
//  Le backend reste la source de vérité.
// ============================================================

const MATRIX = {
  "users.manage": ["ADMIN"],
  "products.manage": ["ADMIN", "GESTIONNAIRE"],
  "products.view": ["ADMIN", "GESTIONNAIRE", "PHARMACIEN", "CONSULTANT"],
  "categories.manage": ["ADMIN", "GESTIONNAIRE"],
  "suppliers.manage": ["ADMIN", "GESTIONNAIRE"],
  "stock.in": ["ADMIN", "GESTIONNAIRE"],
  "stock.out": ["ADMIN", "GESTIONNAIRE", "PHARMACIEN"],
  "stock.view": ["ADMIN", "GESTIONNAIRE", "PHARMACIEN", "CONSULTANT"],
  "audit.view": ["ADMIN"],
  "reports.view": ["ADMIN", "GESTIONNAIRE", "PHARMACIEN", "CONSULTANT"],
  "alerts.view": ["ADMIN", "GESTIONNAIRE", "PHARMACIEN", "CONSULTANT"],
  "settings.view": ["ADMIN", "GESTIONNAIRE", "PHARMACIEN", "CONSULTANT"],
};

export function can(user, action) {
  if (!user || !user.role) return false;
  const allowed = MATRIX[action];
  return Array.isArray(allowed) && allowed.includes(user.role);
}
