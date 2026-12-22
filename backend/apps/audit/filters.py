# ============================================================
# Filtres de recherche du journal d'audit
# ============================================================
from django_filters import rest_framework as filters

from .models import AuditLog


# ============================================================
# Filtre AuditLog :
#  - ?user=<id>              → auteur
#  - ?action=<valeur>        → CREATE | UPDATE | DELETE | DEACTIVATE | ACTIVATE | LOGIN | LOGOUT
#  - ?entity=<nom>           → utilisateur | produit | categorie | fournisseur | entree_stock | sortie_stock
#  - ?entity_id=<id>         → id de l'objet concerné
#  - ?date_from=YYYY-MM-DD   → timestamp >= date_from (inclus)
#  - ?date_to=YYYY-MM-DD     → timestamp <= date_to (inclus)
#  - ?search=<mot>           → cherche dans entity + user.username (via SearchFilter)
# ============================================================
class AuditLogFilter(filters.FilterSet):
    date_from = filters.DateFilter(field_name="timestamp", lookup_expr="date__gte")
    date_to = filters.DateFilter(field_name="timestamp", lookup_expr="date__lte")

    class Meta:
        model = AuditLog
        fields = ["user", "action", "entity", "entity_id"]