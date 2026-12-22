# ============================================================
# Permissions DRF personnalisées pour PharmaStock
# Hiérarchie : CONSULTANT < PHARMACIEN < GESTIONNAIRE < ADMIN
# ============================================================
from rest_framework.permissions import BasePermission


# ============================================================
# Autorise uniquement les administrateurs actifs
# ============================================================
class IsAdmin(BasePermission):
    message = "Accès réservé aux administrateurs."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == "ADMIN"
        )


# ============================================================
# Autorise les gestionnaires et administrateurs actifs
# ============================================================
class IsGestionnaireOrAdmin(BasePermission):
    message = "Accès réservé aux gestionnaires et administrateurs."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role in ("ADMIN", "GESTIONNAIRE")
        )


# ============================================================
# Autorise pharmaciens, gestionnaires et administrateurs actifs
# ============================================================
class IsPharmacienOrHigher(BasePermission):
    message = "Accès réservé aux pharmaciens, gestionnaires et administrateurs."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role in ("ADMIN", "GESTIONNAIRE", "PHARMACIEN")
        )