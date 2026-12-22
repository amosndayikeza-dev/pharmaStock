// ============================================================
// Constantes métier PharmaStock (libellés en français)
// ============================================================

export const ROLES = {
  ADMIN: "Administrateur",
  GESTIONNAIRE: "Gestionnaire de stock",
  PHARMACIEN: "Pharmacien / Vendeur",
  CONSULTANT: "Consultant",
};

export const STOCK_STATUS = {
  IN_STOCK: { label: "En stock", variant: "success" },
  LOW_STOCK: { label: "Stock bas", variant: "warning" },
  EXPIRING: { label: "Bientôt périmé", variant: "warning" },
  EXPIRED: { label: "Périmé", variant: "error" },
  INACTIVE: { label: "Inactif", variant: "neutral" },
};

export const ACTIONS = {
  CREATE: { label: "Création", variant: "success" },
  UPDATE: { label: "Modification", variant: "warning" },
  DELETE: { label: "Suppression", variant: "error" },
  DEACTIVATE: { label: "Désactivation", variant: "error" },
  ACTIVATE: { label: "Activation", variant: "success" },
  LOGIN: { label: "Connexion", variant: "neutral" },
  LOGOUT: { label: "Déconnexion", variant: "neutral" },
};

export const MOTIFS = {
  VENTE: "Vente",
  DON: "Don",
  CASSE: "Casse",
  PEREMPTION: "Péremption",
  AUTRE: "Autre",
};

export const ENTITES = {
  utilisateur: "Utilisateur",
  produit: "Produit",
  categorie: "Catégorie",
  fournisseur: "Fournisseur",
  entree_stock: "Entrée de stock",
  sortie_stock: "Sortie de stock",
};
